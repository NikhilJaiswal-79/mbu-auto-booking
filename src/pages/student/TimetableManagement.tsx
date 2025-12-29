import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Upload, Calendar, Settings, Clock, FileText, Trash2, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { getTimetable, saveTimetable, getAutoBookingSettings, saveAutoBookingSettings, getStudentLeaves, addStudentLeave, deleteStudentLeave, getHolidays, addHolidays } from '@/db/api';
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
  const [leaves, setLeaves] = useState<any[]>([]);
  const [holidays, setHolidays] = useState<any[]>([]);
  const [newLeaveDate, setNewLeaveDate] = useState('');
  const [newLeaveReason, setNewLeaveReason] = useState('');
  const [errorDetails, setErrorDetails] = useState<{
    error: string;
    details?: string;
    rawResponse?: string;
    rawResponsePreview?: string;
  } | null>(null);
  const [testStatus, setTestStatus] = useState<'idle' | 'testing' | 'pass' | 'fail'>('idle');
  const [testError, setTestError] = useState<string>('');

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
      const [timetableData, settingsData, leavesData, holidaysData] = await Promise.all([
        getTimetable(user.id),
        getAutoBookingSettings(user.id),
        getStudentLeaves(user.id),
        getHolidays(),
      ]);

      if (timetableData) {
        setTimetable(timetableData);
      }

      if (settingsData) {
        setSettings(settingsData);
      }

      setLeaves(leavesData);
      setHolidays(holidaysData);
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

        console.log('Calling process-timetable function...');

        // Use fetch directly with anon key to bypass JWT issues
        const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
        const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
        
        const response = await fetch(`${supabaseUrl}/functions/v1/process-timetable`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'apikey': supabaseAnonKey,
          },
          body: JSON.stringify({
            imageData: base64Data,
            mimeType: file.type,
          }),
        });

        const data = await response.json();
        
        if (!response.ok) {
          console.error('Function error:', data);
          setErrorDetails({
            error: data.error || 'Failed to extract timetable',
            details: data.details,
            rawResponse: data.rawResponse,
            rawResponsePreview: data.rawResponsePreview
          });
          toast.error(data.error || 'Failed to extract timetable - Check error details below');
          return;
        }

        if (data?.error) {
          console.error('API error:', data.error);
          setErrorDetails({
            error: data.error,
            details: data.details,
            rawResponse: data.rawResponse,
            rawResponsePreview: data.rawResponsePreview
          });
          toast.error(data.error + ' - Check error details below');
          return;
        }

        if (data?.success && data?.timetable) {
          // Clear any previous errors
          setErrorDetails(null);
          // Save to database
          await saveTimetable(user.id, data.timetable);
          setTimetable({ timetable_data: data.timetable });
          toast.success('Timetable extracted and saved successfully!');
        } else {
          console.error('Unexpected response:', data);
          setErrorDetails({
            error: 'Could not extract timetable data',
            details: 'Unexpected response format',
            rawResponse: JSON.stringify(data, null, 2)
          });
          toast.error('Could not extract timetable data - Check error details below');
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

  const handleHolidayUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setLoading(true);

      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64Data = reader.result?.toString().split(',')[1];
        if (!base64Data) {
          toast.error('Failed to read file');
          return;
        }

        console.log('Calling process-holidays function...');

        // Use fetch directly with anon key to bypass JWT issues
        const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
        const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
        
        const response = await fetch(`${supabaseUrl}/functions/v1/process-holidays`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'apikey': supabaseAnonKey,
          },
          body: JSON.stringify({
            imageData: base64Data,
            mimeType: file.type,
          }),
        });

        const data = await response.json();
        
        if (!response.ok) {
          console.error('Function error:', data);
          setErrorDetails({
            error: data.error || 'Failed to extract holidays',
            details: data.details,
            rawResponse: data.rawResponse,
            rawResponsePreview: data.rawResponsePreview
          });
          toast.error(data.error || 'Failed to extract holidays - Check error details below');
          return;
        }

        if (data?.error) {
          console.error('API error:', data.error);
          setErrorDetails({
            error: data.error,
            details: data.details,
            rawResponse: data.rawResponse,
            rawResponsePreview: data.rawResponsePreview
          });
          toast.error(data.error + ' - Check error details below');
          return;
        }

        if (data?.success && data?.holidays) {
          // Clear any previous errors
          setErrorDetails(null);
          await addHolidays(data.holidays);
          await loadData();
          toast.success(`${data.holidays.length} holidays extracted and saved!`);
        } else {
          console.error('Unexpected response:', data);
          setErrorDetails({
            error: 'Could not extract holiday data',
            details: 'Unexpected response format',
            rawResponse: JSON.stringify(data, null, 2)
          });
          toast.error('Could not extract holiday data - Check error details below');
        }
      };

      reader.readAsDataURL(file);
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload calendar');
    } finally {
      setLoading(false);
    }
  };

  const handleAddLeave = async () => {
    if (!user || !newLeaveDate) {
      toast.error('Please select a date');
      return;
    }

    try {
      setLoading(true);
      await addStudentLeave(user.id, newLeaveDate, newLeaveReason);
      setNewLeaveDate('');
      setNewLeaveReason('');
      await loadData();
      toast.success('Leave added successfully!');
    } catch (error) {
      console.error('Add leave error:', error);
      toast.error('Failed to add leave');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteLeave = async (leaveId: string) => {
    try {
      setLoading(true);
      await deleteStudentLeave(leaveId);
      await loadData();
      toast.success('Leave deleted successfully!');
    } catch (error) {
      console.error('Delete leave error:', error);
      toast.error('Failed to delete leave');
    } finally {
      setLoading(false);
    }
  };

  const handleTestConnection = async () => {
    setTestStatus('testing');
    setTestError('');
    setErrorDetails(null);

    try {
      console.log('🧪 Testing Gemini API connection...');

      // Step 1: Refresh session to get a fresh token
      console.log('Refreshing session...');
      const { data: { session }, error: sessionError } = await supabase.auth.refreshSession();
      
      if (sessionError || !session) {
        console.error('Session refresh failed:', sessionError);
        setTestStatus('fail');
        setTestError('Authentication failed');
        setErrorDetails({
          error: 'Failed to refresh session',
          details: sessionError?.message || 'No active session',
          rawResponse: JSON.stringify(sessionError, null, 2)
        });
        toast.error('❌ Please log out and log in again');
        return;
      }

      console.log('Session refreshed successfully');
      console.log('Access token:', session.access_token.substring(0, 20) + '...');

      // Step 2: Create test image
      const testImageBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==';

      // Step 3: Call edge function with fresh token
      console.log('Calling extract-timetable function...');
      const { data, error } = await supabase.functions.invoke('extract-timetable', {
        body: {
          imageData: testImageBase64,
          mimeType: 'image/png',
        },
      });

      console.log('Function response:', { data, error });

      // Step 4: Handle response
      if (error) {
        const errorMsg = await error?.context?.text().catch(() => null);
        console.error('Edge function error:', errorMsg || error?.message);
        
        // Check if it's still a JWT error
        if (error.message?.includes('JWT') || error.message?.includes('401')) {
          setTestStatus('fail');
          setTestError('Authentication error persists');
          setErrorDetails({
            error: 'JWT verification failed even after refresh',
            details: errorMsg || error?.message,
            rawResponse: errorMsg || JSON.stringify(error, null, 2)
          });
          toast.error('❌ Authentication error - Please contact support');
          return;
        }
        
        setTestStatus('fail');
        setTestError(error.message || 'Unknown error');
        setErrorDetails({
          error: error.message || 'Connection test failed',
          details: errorMsg || error?.message,
          rawResponse: errorMsg || JSON.stringify(error, null, 2)
        });
        toast.error('❌ Connection Test FAILED - Check error details');
        return;
      }

      // Step 5: Check response data
      if (data?.success || data?.error?.includes('Could not extract')) {
        // Connection successful (even if extraction failed due to test image)
        setTestStatus('pass');
        toast.success('✅ Connection Test PASSED - Gemini API is working!');
      } else if (data?.error?.includes('API key')) {
        setTestStatus('fail');
        setTestError('API Key not configured');
        setErrorDetails({
          error: 'Gemini API Key Missing',
          details: data.error,
          rawResponse: JSON.stringify(data, null, 2)
        });
        toast.error('❌ Connection Test FAILED - API Key not configured');
      } else if (data?.error) {
        setTestStatus('fail');
        setTestError(data.error);
        setErrorDetails({
          error: data.error,
          details: data.details,
          rawResponse: data.rawResponse || JSON.stringify(data, null, 2)
        });
        toast.error('❌ Connection Test FAILED - Check error details');
      } else {
        // No error but unexpected response
        setTestStatus('fail');
        setErrorDetails({
          error: 'Unexpected response format',
          rawResponse: JSON.stringify(data, null, 2)
        });
        toast.error('❌ Connection Test FAILED - Unexpected response');
      }
    } catch (error: any) {
      console.error('Test connection error:', error);
      setTestStatus('fail');
      setTestError(error.message);
      setErrorDetails({
        error: 'Network or connection error',
        details: error.message,
        rawResponse: error.stack
      });
      toast.error('❌ Connection Test FAILED - Network error');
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
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="timetable">
              <Calendar className="h-4 w-4 mr-2" />
              Timetable
            </TabsTrigger>
            <TabsTrigger value="holidays">
              <FileText className="h-4 w-4 mr-2" />
              Holidays
            </TabsTrigger>
            <TabsTrigger value="leaves">
              <Clock className="h-4 w-4 mr-2" />
              Leaves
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
                {/* Test Connection Button */}
                <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="text-sm font-medium">Test Gemini API Connection</div>
                    {testStatus === 'pass' && (
                      <span className="px-2 py-1 text-xs font-semibold bg-green-500 text-white rounded">PASS</span>
                    )}
                    {testStatus === 'fail' && (
                      <span className="px-2 py-1 text-xs font-semibold bg-red-500 text-white rounded">FAIL</span>
                    )}
                    {testStatus === 'testing' && (
                      <span className="px-2 py-1 text-xs font-semibold bg-blue-500 text-white rounded animate-pulse">TESTING...</span>
                    )}
                  </div>
                  <Button
                    onClick={handleTestConnection}
                    disabled={testStatus === 'testing'}
                    variant="outline"
                    size="sm"
                  >
                    Test
                  </Button>
                </div>

                {/* Error Details Display */}
                {errorDetails && (
                  <div className="border-2 border-red-500 rounded-lg p-4 bg-red-50 dark:bg-red-950/20 space-y-3">
                    <div className="flex items-start gap-2">
                      <div className="text-red-600 dark:text-red-400 font-semibold">⚠️ Error Details:</div>
                    </div>
                    
                    <div className="space-y-2 text-sm">
                      <div>
                        <span className="font-semibold text-red-700 dark:text-red-300">Error Message:</span>
                        <div className="mt-1 p-2 bg-white dark:bg-gray-900 rounded border border-red-300 dark:border-red-700 font-mono text-xs">
                          {errorDetails.error}
                        </div>
                      </div>

                      {errorDetails.details && (
                        <div>
                          <span className="font-semibold text-red-700 dark:text-red-300">Details:</span>
                          <div className="mt-1 p-2 bg-white dark:bg-gray-900 rounded border border-red-300 dark:border-red-700 font-mono text-xs">
                            {errorDetails.details}
                          </div>
                        </div>
                      )}

                      {errorDetails.rawResponsePreview && (
                        <div>
                          <span className="font-semibold text-red-700 dark:text-red-300">Raw Response Preview (first 500 chars):</span>
                          <div className="mt-1 p-2 bg-white dark:bg-gray-900 rounded border border-red-300 dark:border-red-700 font-mono text-xs whitespace-pre-wrap break-all max-h-40 overflow-y-auto">
                            {errorDetails.rawResponsePreview}
                          </div>
                        </div>
                      )}

                      {errorDetails.rawResponse && (
                        <div>
                          <span className="font-semibold text-red-700 dark:text-red-300">Full Raw Response:</span>
                          <div className="mt-1 p-2 bg-white dark:bg-gray-900 rounded border border-red-300 dark:border-red-700 font-mono text-xs whitespace-pre-wrap break-all max-h-60 overflow-y-auto">
                            {errorDetails.rawResponse}
                          </div>
                        </div>
                      )}
                    </div>

                    <Button
                      onClick={() => setErrorDetails(null)}
                      variant="outline"
                      size="sm"
                      className="w-full"
                    >
                      Clear Error Details
                    </Button>
                  </div>
                )}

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

          <TabsContent value="holidays">
            <Card>
              <CardHeader>
                <CardTitle>Academic Calendar</CardTitle>
                <CardDescription>
                  Upload your academic calendar to automatically extract holidays
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="border-2 border-dashed rounded-lg p-8 text-center">
                  <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <Label htmlFor="calendar-upload" className="cursor-pointer">
                    <div className="text-sm font-medium mb-2">
                      Upload Academic Calendar
                    </div>
                    <div className="text-xs text-muted-foreground">
                      PNG, JPG or PDF (MAX. 10MB)
                    </div>
                  </Label>
                  <Input
                    id="calendar-upload"
                    type="file"
                    accept="image/*,.pdf"
                    className="hidden"
                    onChange={handleHolidayUpload}
                    disabled={loading}
                  />
                </div>

                {loading && (
                  <div className="text-center py-4">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                    <p className="text-sm text-muted-foreground mt-2">Extracting holidays...</p>
                  </div>
                )}

                {holidays.length > 0 && (
                  <div className="space-y-4">
                    <h3 className="font-semibold">Holidays ({holidays.length})</h3>
                    <div className="grid gap-2 max-h-96 overflow-y-auto">
                      {holidays.map((holiday: any) => (
                        <div key={holiday.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <div className="font-medium">
                              {new Date(holiday.holiday_date).toLocaleDateString('en-US', {
                                weekday: 'long',
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                              })}
                            </div>
                            {holiday.holiday_name && (
                              <div className="text-sm text-muted-foreground">{holiday.holiday_name}</div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm font-medium mb-2">ℹ️ Note</p>
                  <p className="text-xs text-muted-foreground">
                    Saturdays and Sundays are automatically considered holidays. No auto-bookings will be created for weekends.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="leaves">
            <Card>
              <CardHeader>
                <CardTitle>Manage Leaves</CardTitle>
                <CardDescription>
                  Add your leave dates to prevent automatic bookings
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <Label htmlFor="leave-date">Leave Date</Label>
                      <Input
                        id="leave-date"
                        type="date"
                        value={newLeaveDate}
                        onChange={(e) => setNewLeaveDate(e.target.value)}
                        min={new Date().toISOString().split('T')[0]}
                      />
                    </div>
                    <div>
                      <Label htmlFor="leave-reason">Reason (Optional)</Label>
                      <Input
                        id="leave-reason"
                        type="text"
                        placeholder="e.g., Sick leave, Personal"
                        value={newLeaveReason}
                        onChange={(e) => setNewLeaveReason(e.target.value)}
                      />
                    </div>
                  </div>
                  <Button onClick={handleAddLeave} disabled={loading || !newLeaveDate} className="w-full">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Leave
                  </Button>
                </div>

                {leaves.length > 0 && (
                  <div className="space-y-4">
                    <h3 className="font-semibold">Your Leaves ({leaves.length})</h3>
                    <div className="grid gap-2 max-h-96 overflow-y-auto">
                      {leaves.map((leave: any) => (
                        <div key={leave.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <div className="font-medium">
                              {new Date(leave.leave_date).toLocaleDateString('en-US', {
                                weekday: 'long',
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                              })}
                            </div>
                            {leave.reason && (
                              <div className="text-sm text-muted-foreground">{leave.reason}</div>
                            )}
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteLeave(leave.id)}
                            disabled={loading}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {leaves.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    <p>No leaves added yet</p>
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
