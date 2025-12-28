import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Upload, Calendar, Settings, Clock, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { getTimetable, saveTimetable, getAutoBookingSettings, saveAutoBookingSettings } from '@/db/api';
import { supabase } from '@/db/supabase';

export default function TimetableManagement() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [timetable, setTimetable] = useState<any>(null);
  const [settings, setSettings] = useState({
    morning_offset_minutes: 30,
    evening_offset_minutes: 15,
    default_payment_method: 'cash',
    auto_booking_enabled: false,
  });

  useEffect(() => {
    if (!user || !profile) return;
    if (profile.role !== 'student') {
      navigate('/driver/dashboard');
      return;
    }

    loadData();
  }, [user, profile]);

  const loadData = async () => {
    if (!user) return;

    try {
      const [timetableData, settingsData] = await Promise.all([
        getTimetable(user.id),
        getAutoBookingSettings(user.id),
      ]);

      if (timetableData) {
        setTimetable(timetableData);
      }

      if (settingsData) {
        setSettings(settingsData);
      }
    } catch (error) {
      console.error('Failed to load data:', error);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;

    try {
      setLoading(true);

      // Convert file to base64
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64Data = reader.result?.toString().split(',')[1];
        if (!base64Data) {
          toast.error('Failed to read file');
          return;
        }

        // Call Edge Function to extract timetable
        const { data, error } = await supabase.functions.invoke('extract-timetable', {
          body: {
            imageData: base64Data,
            mimeType: file.type,
          },
        });

        if (error) {
          console.error('Extraction error:', error);
          toast.error('Failed to extract timetable');
          return;
        }

        if (data?.success && data?.timetable) {
          // Save to database
          await saveTimetable(user.id, data.timetable);
          setTimetable({ timetable_data: data.timetable });
          toast.success('Timetable extracted and saved successfully!');
        } else {
          toast.error('Could not extract timetable data');
        }
      };

      reader.readAsDataURL(file);
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload timetable');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSettings = async () => {
    if (!user) return;

    try {
      setLoading(true);
      await saveAutoBookingSettings(user.id, settings);
      toast.success('Settings saved successfully!');
    } catch (error) {
      console.error('Save error:', error);
      toast.error('Failed to save settings');
    } finally {
      setLoading(false);
    }
  };

  const getDayName = (day: string) => {
    return day.charAt(0).toUpperCase() + day.slice(1);
  };

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold">Timetable & Auto-Booking</h1>
          <p className="text-muted-foreground">
            Upload your timetable and configure automatic booking settings
          </p>
        </div>

        <Tabs defaultValue="timetable" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="timetable">
              <Calendar className="h-4 w-4 mr-2" />
              Timetable
            </TabsTrigger>
            <TabsTrigger value="settings">
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </TabsTrigger>
          </TabsList>

          <TabsContent value="timetable">
            <Card>
              <CardHeader>
                <CardTitle>Upload Timetable</CardTitle>
                <CardDescription>
                  Upload your college timetable image or PDF. AI will extract class timings automatically.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="border-2 border-dashed rounded-lg p-8 text-center">
                  <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <Label htmlFor="timetable-upload" className="cursor-pointer">
                    <div className="text-sm font-medium mb-2">
                      Click to upload or drag and drop
                    </div>
                    <div className="text-xs text-muted-foreground">
                      PNG, JPG or PDF (MAX. 10MB)
                    </div>
                  </Label>
                  <Input
                    id="timetable-upload"
                    type="file"
                    accept="image/*,.pdf"
                    className="hidden"
                    onChange={handleFileUpload}
                    disabled={loading}
                  />
                </div>

                {loading && (
                  <div className="text-center py-4">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                    <p className="text-sm text-muted-foreground mt-2">Extracting timetable...</p>
                  </div>
                )}

                {timetable && timetable.timetable_data && (
                  <div className="space-y-4">
                    <h3 className="font-semibold flex items-center gap-2">
                      <FileText className="h-4 w-4" />
                      Extracted Timetable
                    </h3>
                    <div className="grid gap-3">
                      {timetable.timetable_data.map((day: any, index: number) => (
                        <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                          <div className="font-medium">{getDayName(day.day)}</div>
                          <div className="flex items-center gap-4 text-sm">
                            <div className="flex items-center gap-2">
                              <Clock className="h-4 w-4 text-muted-foreground" />
                              <span>First Class: {day.first_class_time}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Clock className="h-4 w-4 text-muted-foreground" />
                              <span>Last Class: {day.last_class_time}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings">
            <Card>
              <CardHeader>
                <CardTitle>Auto-Booking Settings</CardTitle>
                <CardDescription>
                  Configure when autos should arrive and your payment preferences
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="morning-offset">
                      Morning Ride Offset (minutes before first class)
                    </Label>
                    <Input
                      id="morning-offset"
                      type="number"
                      min="5"
                      max="120"
                      value={settings.morning_offset_minutes}
                      onChange={(e) =>
                        setSettings({ ...settings, morning_offset_minutes: parseInt(e.target.value) || 30 })
                      }
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Auto will arrive this many minutes before your first class
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="evening-offset">
                      Evening Ride Offset (minutes after last class)
                    </Label>
                    <Input
                      id="evening-offset"
                      type="number"
                      min="0"
                      max="120"
                      value={settings.evening_offset_minutes}
                      onChange={(e) =>
                        setSettings({ ...settings, evening_offset_minutes: parseInt(e.target.value) || 15 })
                      }
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Auto will arrive this many minutes after your last class
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="payment-method">Default Payment Method</Label>
                    <select
                      id="payment-method"
                      className="w-full p-2 border rounded-md"
                      value={settings.default_payment_method}
                      onChange={(e) =>
                        setSettings({ ...settings, default_payment_method: e.target.value })
                      }
                    >
                      <option value="subscription">Subscription (if active)</option>
                      <option value="credits">Credits (if available)</option>
                      <option value="cash">Cash/Online</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="auto-enabled"
                      checked={settings.auto_booking_enabled}
                      onChange={(e) =>
                        setSettings({ ...settings, auto_booking_enabled: e.target.checked })
                      }
                    />
                    <Label htmlFor="auto-enabled" className="cursor-pointer">
                      Enable automatic booking
                    </Label>
                  </div>
                </div>

                <Button onClick={handleSaveSettings} disabled={loading} className="w-full">
                  {loading ? 'Saving...' : 'Save Settings'}
                </Button>

                {settings.auto_booking_enabled && timetable && (
                  <div className="p-4 bg-primary/10 rounded-lg">
                    <p className="text-sm font-medium mb-2">✅ Auto-booking is enabled</p>
                    <p className="text-xs text-muted-foreground">
                      Rides will be automatically booked every day at 8:00 PM for the next day based on your timetable.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
