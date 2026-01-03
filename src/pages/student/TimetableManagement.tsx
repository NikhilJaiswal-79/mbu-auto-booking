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
import { getTimetable, saveTimetable, getAutoBookingSettings, saveAutoBookingSettings, getStudentLeaves, addStudentLeave, deleteStudentLeave, getHolidays, addHolidays, getCustomDayTimes, addCustomDayTime, deleteCustomDayTime } from '@/db/api';
import { supabase } from '@/db/supabase';
import HolidayCalendar from '@/components/HolidayCalendar';
import VideoBackground from '@/components/ui/VideoBackground';

export default function TimetableManagement() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [timetable, setTimetable] = useState<any>(null);
  const [editingTimetable, setEditingTimetable] = useState(false);
  const [editedTimetableData, setEditedTimetableData] = useState<any[]>([]);
  const [editingHolidays, setEditingHolidays] = useState(false);
  const [editedHolidays, setEditedHolidays] = useState<any[]>([]);
  const [settings, setSettings] = useState({
    morning_offset_minutes: 30,
    evening_offset_minutes: 15,
    default_payment_method: 'cash',
    auto_booking_enabled: false,
  });
  const [leaves, setLeaves] = useState<any[]>([]);
  const [holidays, setHolidays] = useState<any[]>([]);
  const [customDayTimes, setCustomDayTimes] = useState<any[]>([]);
  const [showCustomTimeDialog, setShowCustomTimeDialog] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [customStartTime, setCustomStartTime] = useState('');
  const [customEndTime, setCustomEndTime] = useState('');
  const [newLeaveDate, setNewLeaveDate] = useState('');
  const [newLeaveReason, setNewLeaveReason] = useState('');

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
      const [timetableData, settingsData, leavesData, holidaysData, customTimesData] = await Promise.all([
        getTimetable(user.id),
        getAutoBookingSettings(user.id),
        getStudentLeaves(user.id),
        getHolidays(),
        getCustomDayTimes(user.id),
      ]);

      if (timetableData) {
        setTimetable(timetableData);
      }

      if (settingsData) {
        setSettings(settingsData);
      }

      setLeaves(leavesData);
      setHolidays(holidaysData);
      setCustomDayTimes(customTimesData);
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
          setLoading(false);
          return;
        }

        console.log('Calling process-timetable function...');

        // Use supabase.functions.invoke with anon key (same as quiz)
        const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
        
        const { data, error } = await supabase.functions.invoke('process-timetable', {
          body: {
            imageData: base64Data,
            mimeType: file.type,
          },
          headers: {
            Authorization: `Bearer ${anonKey}`
          }
        });

        console.log('Response:', { data, error });

        if (error) {
          const errorMsg = await error?.context?.text();
          console.error('Edge function error:', errorMsg || error?.message);
          console.error('Full error object:', JSON.stringify(error, null, 2));
          
          // Check if it's an API key issue
          if (errorMsg?.includes('API key') || errorMsg?.includes('GEMINI_API_KEY')) {
            toast.error('⚠️ Gemini API key not configured. Please see QUICK_FIX_API_KEY.md for instructions.');
          } else {
            toast.error(`Error: ${errorMsg || error?.message || 'Failed to extract timetable'}`);
          }
          setLoading(false);
          return;
        }

        if (data?.error) {
          console.error('API error:', data.error);
          
          // Check if it's a rate limit error
          if (data.isRateLimitError || data.error.includes('Rate limit') || data.error.includes('quota')) {
            toast.error('⏳ Rate Limit Exceeded', {
              description: 'Please wait a few minutes and try again. The free tier has limited requests per minute.',
              duration: 8000
            });
          }
          // Check if it's an API key issue
          else if (data.error.includes('API key') || data.error.includes('GEMINI_API_KEY')) {
            toast.error('⚠️ Gemini API key not configured. Please see QUICK_FIX_API_KEY.md for instructions.');
          } else {
            toast.error(`Error: ${data.error}`, {
              description: data.hint || data.details || 'Failed to extract timetable',
              duration: 6000
            });
          }
          setLoading(false);
          return;
        }

        if (!data?.classes || !Array.isArray(data.classes)) {
          console.error('Invalid response format:', data);
          toast.error('Invalid timetable format received');
          setLoading(false);
          return;
        }

        console.log('Extracted classes:', data.classes);

        // Save to database - use upsert with onConflict to handle updates
        const { error: dbError } = await supabase
          .from('timetables')
          .upsert(
            {
              student_id: user.id,
              timetable_data: data.classes,
              updated_at: new Date().toISOString(),
            },
            {
              onConflict: 'student_id',
              ignoreDuplicates: false
            }
          );

        if (dbError) {
          console.error('Database error:', dbError);
          toast.error('Failed to save timetable');
          setLoading(false);
          return;
        }

        toast.success('Timetable uploaded successfully!');
        await loadData();
        setLoading(false);
      };

      reader.readAsDataURL(file);
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload timetable');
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
          setLoading(false);
          return;
        }

        console.log('Calling process-holidays function...');

        // Use supabase.functions.invoke with anon key (same as quiz)
        const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
        
        const { data, error } = await supabase.functions.invoke('process-holidays', {
          body: {
            imageData: base64Data,
            mimeType: file.type,
          },
          headers: {
            Authorization: `Bearer ${anonKey}`
          }
        });

        console.log('Response:', { data, error });

        if (error) {
          const errorMsg = await error?.context?.text();
          console.error('Edge function error:', errorMsg || error?.message);
          console.error('Full error object:', JSON.stringify(error, null, 2));
          
          // Check if it's an API key issue
          if (errorMsg?.includes('API key') || errorMsg?.includes('GEMINI_API_KEY')) {
            toast.error('⚠️ Gemini API key not configured. Please see QUICK_FIX_API_KEY.md for instructions.');
          } else {
            toast.error(`Error: ${errorMsg || error?.message || 'Failed to extract holidays'}`);
          }
          setLoading(false);
          return;
        }

        if (data?.error) {
          console.error('API error:', data.error);
          
          // Check if it's a rate limit error
          if (data.isRateLimitError || data.error.includes('Rate limit') || data.error.includes('quota')) {
            toast.error('⏳ Rate Limit Exceeded', {
              description: 'Please wait a few minutes and try again. The free tier has limited requests per minute.',
              duration: 8000
            });
          }
          // Check if it's an API key issue
          else if (data.error.includes('API key') || data.error.includes('GEMINI_API_KEY')) {
            toast.error('⚠️ Gemini API key not configured. Please see QUICK_FIX_API_KEY.md for instructions.');
          } else {
            toast.error(`Error: ${data.error}`, {
              description: data.hint || data.details || 'Failed to extract holidays',
              duration: 6000
            });
          }
          setLoading(false);
          return;
        }

        if (data?.success && data?.holidays) {
          console.log('Raw holidays from API:', data.holidays);
          
          // Transform holidays: expand date ranges into individual dates
          const expandedHolidays: Array<{ date: string; name: string }> = [];
          
          for (const holiday of data.holidays) {
            // Handle both formats: {startDate, endDate} and {date}
            const startDate = holiday.startDate || holiday.date;
            const endDate = holiday.endDate || holiday.date;
            const name = holiday.name;
            
            if (!startDate || !name) {
              console.warn('Skipping invalid holiday:', holiday);
              continue;
            }
            
            // Expand date range into individual dates
            const start = new Date(startDate);
            const end = new Date(endDate);
            
            // Validate dates
            if (isNaN(start.getTime()) || isNaN(end.getTime())) {
              console.warn('Invalid date format:', holiday);
              continue;
            }
            
            // Generate all dates in the range
            const currentDate = new Date(start);
            while (currentDate <= end) {
              expandedHolidays.push({
                date: currentDate.toISOString().split('T')[0], // YYYY-MM-DD format
                name: name
              });
              currentDate.setDate(currentDate.getDate() + 1);
            }
          }
          
          console.log('Expanded holidays (before deduplication):', expandedHolidays);
          
          // Deduplicate holidays by date (keep first occurrence of each date)
          const uniqueHolidays = Array.from(
            new Map(expandedHolidays.map(h => [h.date, h])).values()
          );
          
          console.log('Unique holidays (after deduplication):', uniqueHolidays);
          console.log(`Removed ${expandedHolidays.length - uniqueHolidays.length} duplicate dates`);
          
          if (uniqueHolidays.length === 0) {
            toast.error('No valid holidays found in the calendar');
            setLoading(false);
            return;
          }
          
          try {
            await addHolidays(uniqueHolidays);
            await loadData();
            toast.success(`✅ ${uniqueHolidays.length} holiday dates extracted and saved!`);
          } catch (dbError: any) {
            console.error('Database error:', dbError);
            toast.error(`Database error: ${dbError.message || 'Failed to save holidays'}`);
          }
          setLoading(false);
        } else {
          console.error('Unexpected response:', data);
          toast.error('Could not extract holiday data. Please try again or contact support.');
          setLoading(false);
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

  const handleTestGeminiConnection = async () => {
    try {
      setLoading(true);
      toast.info('Testing Gemini API connection...');

      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
      
      const response = await fetch(`${supabaseUrl}/functions/v1/test-gemini-connection`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': supabaseAnonKey,
        },
      });

      const data = await response.json();
      console.log('Test connection response:', data);

      if (data.success) {
        toast.success('✅ Gemini API is configured and working!');
      } else {
        if (data.error.includes('not configured') || data.error.includes('not found')) {
          toast.error('❌ Gemini API key not configured. Please see GEMINI_API_SETUP.md for instructions.');
        } else {
          toast.error(`❌ API Error: ${data.error}`);
        }
      }
    } catch (error) {
      console.error('Test connection error:', error);
      toast.error('Failed to test connection');
    } finally {
      setLoading(false);
    }
  };

  const getDayName = (day: string) => {
    return day.charAt(0).toUpperCase() + day.slice(1);
  };

  // Process timetable data to get first and last class times for each day
  const processTimetableByDay = () => {
    if (!timetable?.timetable_data || !Array.isArray(timetable.timetable_data)) {
      return [];
    }

    const dayMap = new Map();
    
    // Group classes by day and find first/last times
    timetable.timetable_data.forEach((classItem: any) => {
      // Normalize day name to lowercase for consistent comparison
      const day = classItem.day?.toLowerCase() || '';
      if (!day) return;
      
      if (!dayMap.has(day)) {
        dayMap.set(day, {
          day,
          classes: []
        });
      }
      dayMap.get(day).classes.push(classItem);
    });

    // Calculate first and last class times for each day
    const result: any[] = [];
    const dayOrder = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
    
    dayOrder.forEach(day => {
      if (dayMap.has(day)) {
        const dayData = dayMap.get(day);
        const classes = dayData.classes;
        
        // Sort classes by start time
        classes.sort((a: any, b: any) => {
          const timeA = a.startTime || '00:00';
          const timeB = b.startTime || '00:00';
          return timeA.localeCompare(timeB);
        });

        const firstClass = classes[0];
        const lastClass = classes[classes.length - 1];

        result.push({
          day,
          first_class_time: formatTime(firstClass.startTime),
          last_class_time: formatTime(lastClass.endTime)
        });
      }
    });

    return result;
  };

  // Format time from 24h to 12h format
  const formatTime = (time: string) => {
    if (!time) return '';
    
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    
    return `${hour12.toString().padStart(2, '0')}:${minutes} ${ampm}`;
  };

  // Start editing timetable
  const handleEditTimetable = () => {
    setEditingTimetable(true);
    setEditedTimetableData(processTimetableByDay());
  };

  // Cancel editing
  const handleCancelEdit = () => {
    setEditingTimetable(false);
    setEditedTimetableData([]);
  };

  // Update time in edited data
  const handleTimeChange = (dayIndex: number, field: 'first_class_time' | 'last_class_time', value: string) => {
    const updated = [...editedTimetableData];
    updated[dayIndex][field] = value;
    setEditedTimetableData(updated);
  };

  // Save edited timetable
  const handleSaveTimetable = async () => {
    if (!user) return;

    try {
      setLoading(true);

      // Convert back to class format
      const updatedClasses: any[] = [];
      editedTimetableData.forEach(dayData => {
        // Parse times back to 24h format
        const parseTime = (time12h: string) => {
          const match = time12h.match(/(\d+):(\d+)\s*(AM|PM)/i);
          if (!match) return '00:00';
          
          let hours = parseInt(match[1]);
          const minutes = match[2];
          const ampm = match[3].toUpperCase();
          
          if (ampm === 'PM' && hours !== 12) hours += 12;
          if (ampm === 'AM' && hours === 12) hours = 0;
          
          return `${hours.toString().padStart(2, '0')}:${minutes}`;
        };

        const startTime = parseTime(dayData.first_class_time);
        const endTime = parseTime(dayData.last_class_time);

        updatedClasses.push({
          day: dayData.day,
          startTime,
          endTime,
          subject: 'Classes',
        });
      });

      // Save to database
      const { error } = await supabase
        .from('timetables')
        .update({
          timetable_data: updatedClasses,
          updated_at: new Date().toISOString(),
        })
        .eq('student_id', user.id);

      if (error) throw error;

      toast.success('Timetable updated successfully!');
      await loadData();
      setEditingTimetable(false);
      setEditedTimetableData([]);
    } catch (error) {
      console.error('Failed to save timetable:', error);
      toast.error('Failed to save timetable');
    } finally {
      setLoading(false);
    }
  };

  // Start editing holidays
  const handleEditHolidays = () => {
    setEditingHolidays(true);
    // Create a map of all dates in the current month/year with their holiday status
    const holidayMap = new Map();
    holidays.forEach((h: any) => {
      const date = new Date(h.holiday_date).toISOString().split('T')[0];
      holidayMap.set(date, { ...h, isHoliday: true });
    });
    setEditedHolidays(Array.from(holidayMap.values()));
  };

  // Cancel holiday editing
  const handleCancelHolidayEdit = () => {
    setEditingHolidays(false);
    setEditedHolidays([]);
  };

  // Toggle holiday status for a date
  const handleToggleHolidayStatus = (date: string, isCurrentlyHoliday: boolean) => {
    const updated = [...editedHolidays];
    
    if (isCurrentlyHoliday) {
      // Remove from holidays (mark as working day)
      const index = updated.findIndex(h => new Date(h.holiday_date).toISOString().split('T')[0] === date);
      if (index >= 0) {
        updated.splice(index, 1);
      }
    } else {
      // Add as holiday
      updated.push({
        holiday_date: date,
        holiday_name: 'Custom Holiday',
        isHoliday: true,
      });
    }
    
    setEditedHolidays(updated);
  };

  // Save edited holidays
  const handleSaveHolidays = async () => {
    if (!user) return;

    try {
      setLoading(true);

      // Delete all existing holidays for this student
      const { error: deleteError } = await supabase
        .from('holidays')
        .delete()
        .eq('student_id', user.id);

      if (deleteError) throw deleteError;

      // Insert updated holidays
      if (editedHolidays.length > 0) {
        const holidaysToInsert = editedHolidays.map(h => ({
          student_id: user.id,
          holiday_date: h.holiday_date,
          holiday_name: h.holiday_name || 'Holiday',
        }));

        const { error: insertError } = await supabase
          .from('holidays')
          .insert(holidaysToInsert);

        if (insertError) throw insertError;
      }

      toast.success('Holidays updated successfully!');
      await loadData();
      setEditingHolidays(false);
      setEditedHolidays([]);
    } catch (error) {
      console.error('Failed to save holidays:', error);
      toast.error('Failed to save holidays');
    } finally {
      setLoading(false);
    }
  };

  // Handle custom day time addition
  const handleAddCustomTime = async () => {
    if (!user || !selectedDate || !customStartTime || !customEndTime) {
      toast.error('Please fill in all fields');
      return;
    }

    try {
      setLoading(true);
      await addCustomDayTime(user.id, selectedDate, customStartTime, customEndTime);
      toast.success('Custom time added successfully!');
      await loadData();
      setShowCustomTimeDialog(false);
      setSelectedDate('');
      setCustomStartTime('');
      setCustomEndTime('');
    } catch (error) {
      console.error('Failed to add custom time:', error);
      toast.error('Failed to add custom time');
    } finally {
      setLoading(false);
    }
  };

  // Handle custom day time deletion
  const handleDeleteCustomTime = async (id: string) => {
    try {
      await deleteCustomDayTime(id);
      toast.success('Custom time deleted successfully!');
      await loadData();
    } catch (error) {
      console.error('Failed to delete custom time:', error);
      toast.error('Failed to delete custom time');
    }
  };


  return (
    <div className="min-h-screen relative">
      <VideoBackground theme="dashboard" overlayOpacity={0.7} />
      <div className="container mx-auto py-8 px-4 relative z-10">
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
                {/* Info Message */}
                <div className="flex items-start gap-3 p-4 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                  <div className="text-blue-600 dark:text-blue-400 text-xl">ℹ️</div>
                  <div className="flex-1 text-sm">
                    <div className="font-semibold text-blue-900 dark:text-blue-100 mb-1">
                      AI-Powered Timetable Extraction
                    </div>
                    <div className="text-blue-800 dark:text-blue-200">
                      Upload your timetable image and our AI will automatically extract your class timings. 
                      The system uses Google's Gemini AI to read and understand your schedule.
                    </div>
                  </div>
                </div>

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
                  <div className="flex flex-col items-center justify-center py-8 px-4 bg-primary/5 rounded-lg border border-primary/20">
                    <div className="relative">
                      <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary/20 border-t-primary"></div>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <FileText className="h-6 w-6 text-primary animate-pulse" />
                      </div>
                    </div>
                    <p className="text-base font-semibold text-foreground mt-4">AI is analyzing your timetable...</p>
                    <p className="text-sm text-muted-foreground mt-1">This may take 10-30 seconds</p>
                  </div>
                )}

                {timetable && timetable.timetable_data && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold flex items-center gap-2">
                        <FileText className="h-4 w-4" />
                        Extracted Timetable
                      </h3>
                      {!editingTimetable && (
                        <Button onClick={handleEditTimetable} variant="outline" size="sm">
                          Edit Timings
                        </Button>
                      )}
                      {editingTimetable && (
                        <div className="flex gap-2">
                          <Button onClick={handleSaveTimetable} size="sm" disabled={loading}>
                            Save Changes
                          </Button>
                          <Button onClick={handleCancelEdit} variant="outline" size="sm" disabled={loading}>
                            Cancel
                          </Button>
                        </div>
                      )}
                    </div>
                    <div className="grid gap-4">
                      {(editingTimetable ? editedTimetableData : processTimetableByDay()).map((day: any, index: number) => (
                        <Card key={index}>
                          <CardContent className="pt-6">
                            <div className="flex items-center gap-3 mb-4">
                              <span className="text-lg font-semibold">{getDayName(day.day)}</span>
                            </div>
                            {editingTimetable ? (
                              <div className="flex items-center gap-4">
                                <div className="flex-1">
                                  <Label className="text-xs text-muted-foreground mb-1 block">First Class</Label>
                                  <Input
                                    type="time"
                                    value={day.first_class_time.match(/(\d+):(\d+)\s*(AM|PM)/i) ? 
                                      (() => {
                                        const match = day.first_class_time.match(/(\d+):(\d+)\s*(AM|PM)/i);
                                        if (!match) return '09:00';
                                        let hours = parseInt(match[1]);
                                        const minutes = match[2];
                                        const ampm = match[3].toUpperCase();
                                        if (ampm === 'PM' && hours !== 12) hours += 12;
                                        if (ampm === 'AM' && hours === 12) hours = 0;
                                        return `${hours.toString().padStart(2, '0')}:${minutes}`;
                                      })() : '09:00'
                                    }
                                    onChange={(e) => {
                                      const [hours, minutes] = e.target.value.split(':');
                                      const hour = parseInt(hours);
                                      const ampm = hour >= 12 ? 'PM' : 'AM';
                                      const hour12 = hour % 12 || 12;
                                      const formatted = `${hour12.toString().padStart(2, '0')}:${minutes} ${ampm}`;
                                      handleTimeChange(index, 'first_class_time', formatted);
                                    }}
                                    className="w-full"
                                  />
                                </div>
                                <span className="text-muted-foreground mt-6">-</span>
                                <div className="flex-1">
                                  <Label className="text-xs text-muted-foreground mb-1 block">Last Class</Label>
                                  <Input
                                    type="time"
                                    value={day.last_class_time.match(/(\d+):(\d+)\s*(AM|PM)/i) ? 
                                      (() => {
                                        const match = day.last_class_time.match(/(\d+):(\d+)\s*(AM|PM)/i);
                                        if (!match) return '17:00';
                                        let hours = parseInt(match[1]);
                                        const minutes = match[2];
                                        const ampm = match[3].toUpperCase();
                                        if (ampm === 'PM' && hours !== 12) hours += 12;
                                        if (ampm === 'AM' && hours === 12) hours = 0;
                                        return `${hours.toString().padStart(2, '0')}:${minutes}`;
                                      })() : '17:00'
                                    }
                                    onChange={(e) => {
                                      const [hours, minutes] = e.target.value.split(':');
                                      const hour = parseInt(hours);
                                      const ampm = hour >= 12 ? 'PM' : 'AM';
                                      const hour12 = hour % 12 || 12;
                                      const formatted = `${hour12.toString().padStart(2, '0')}:${minutes} ${ampm}`;
                                      handleTimeChange(index, 'last_class_time', formatted);
                                    }}
                                    className="w-full"
                                  />
                                </div>
                              </div>
                            ) : (
                              <div className="flex items-center gap-4">
                                <div className="flex-1 bg-muted rounded-lg p-4 flex items-center gap-3">
                                  <Clock className="h-5 w-5 text-muted-foreground" />
                                  <span className="text-base font-medium">{day.first_class_time}</span>
                                </div>
                                <span className="text-muted-foreground">-</span>
                                <div className="flex-1 bg-muted rounded-lg p-4 flex items-center gap-3">
                                  <Clock className="h-5 w-5 text-muted-foreground" />
                                  <span className="text-base font-medium">{day.last_class_time}</span>
                                </div>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Custom Day Times Section */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Custom Day Times</CardTitle>
                <CardDescription>
                  Set different times for specific dates when your schedule changes
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-3">
                    <div>
                      <Label htmlFor="custom-date">Date</Label>
                      <Input
                        id="custom-date"
                        type="date"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="custom-start">Start Time</Label>
                      <Input
                        id="custom-start"
                        type="time"
                        value={customStartTime}
                        onChange={(e) => setCustomStartTime(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="custom-end">End Time</Label>
                      <Input
                        id="custom-end"
                        type="time"
                        value={customEndTime}
                        onChange={(e) => setCustomEndTime(e.target.value)}
                      />
                    </div>
                  </div>
                  <Button onClick={handleAddCustomTime} disabled={loading || !selectedDate || !customStartTime || !customEndTime}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Custom Time
                  </Button>
                </div>

                {customDayTimes.length > 0 && (
                  <div className="border-t pt-6">
                    <h3 className="font-semibold mb-3">Custom Times</h3>
                    <div className="grid gap-2">
                      {customDayTimes.map((customTime: any) => (
                        <div key={customTime.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <div className="font-medium">
                              {new Date(customTime.date).toLocaleDateString('en-US', {
                                weekday: 'long',
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric',
                              })}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {customTime.start_time} - {customTime.end_time}
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteCustomTime(customTime.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm font-medium mb-2">ℹ️ Note</p>
                  <p className="text-xs text-muted-foreground">
                    Custom times override your regular timetable for specific dates. Use this when you have different class timings on certain days.
                  </p>
                </div>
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
                      className="w-full p-2 border rounded-md bg-background text-foreground border-border"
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
                  <div className="flex flex-col items-center justify-center py-8 px-4 bg-primary/5 rounded-lg border border-primary/20">
                    <div className="relative">
                      <div className="animate-spin rounded-full h-16 w-16 border-4 border-primary/20 border-t-primary"></div>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Calendar className="h-6 w-6 text-primary animate-pulse" />
                      </div>
                    </div>
                    <p className="text-base font-semibold text-foreground mt-4">AI is analyzing your calendar...</p>
                    <p className="text-sm text-muted-foreground mt-1">This may take 10-30 seconds</p>
                  </div>
                )}

                {holidays.length > 0 && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold flex items-center gap-2">
                        <Calendar className="h-5 w-5" />
                        Holiday Calendar ({holidays.length} holidays)
                      </h3>
                      {!editingHolidays && (
                        <Button onClick={handleEditHolidays} variant="outline" size="sm">
                          Edit Holidays
                        </Button>
                      )}
                      {editingHolidays && (
                        <div className="flex gap-2">
                          <Button onClick={handleSaveHolidays} size="sm" disabled={loading}>
                            Save Changes
                          </Button>
                          <Button onClick={handleCancelHolidayEdit} variant="outline" size="sm" disabled={loading}>
                            Cancel
                          </Button>
                        </div>
                      )}
                    </div>
                    
                    {editingHolidays && (
                      <div className="p-4 bg-accent/50 rounded-lg border border-accent">
                        <p className="text-sm font-medium mb-2">📝 Edit Mode</p>
                        <p className="text-xs text-muted-foreground">
                          Click on any date in the calendar above or in the holiday list below to toggle between holiday and working day. Weekends cannot be changed.
                        </p>
                      </div>
                    )}
                    
                    <div>
                      <HolidayCalendar 
                        holidays={editingHolidays ? editedHolidays : holidays} 
                        editMode={editingHolidays}
                        onDateClick={handleToggleHolidayStatus}
                      />
                    </div>

                    <div className="border-t pt-6">
                      <h3 className="font-semibold mb-3">Holiday List</h3>
                      <div className="grid gap-2 max-h-64 overflow-y-auto">
                        {(editingHolidays ? editedHolidays : holidays).map((holiday: any, index: number) => {
                          const dateStr = new Date(holiday.holiday_date).toISOString().split('T')[0];
                          return (
                            <div 
                              key={holiday.id || index} 
                              className={`flex items-center justify-between p-3 border rounded-lg ${
                                editingHolidays ? 'cursor-pointer hover:bg-accent/50 transition-colors' : ''
                              }`}
                              onClick={() => editingHolidays && handleToggleHolidayStatus(dateStr, true)}
                            >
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
                              {editingHolidays && (
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleToggleHolidayStatus(dateStr, true);
                                  }}
                                >
                                  Mark as Working Day
                                </Button>
                              )}
                            </div>
                          );
                        })}
                      </div>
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
    </div>
  );
}
