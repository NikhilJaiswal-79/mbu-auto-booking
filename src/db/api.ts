import { supabase } from './supabase';
import type { Profile, Address, Booking, BookingWithDetails, Subscription, Credit, AddressType, PaymentMode } from '@/types';

// Profile APIs
export const getProfile = async (userId: string): Promise<Profile | null> => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const updateProfile = async (userId: string, updates: Partial<Profile>): Promise<Profile | null> => {
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select()
    .maybeSingle();

  if (error) throw error;
  return data;
};

// Address APIs
export const getAddresses = async (userId: string): Promise<Address[]> => {
  const { data, error } = await supabase
    .from('addresses')
    .select('*')
    .eq('user_id', userId)
    .order('is_default', { ascending: false });

  if (error) throw error;
  return Array.isArray(data) ? data : [];
};

export const createAddress = async (address: Omit<Address, 'id' | 'created_at' | 'updated_at'>): Promise<Address | null> => {
  const { data, error } = await supabase
    .from('addresses')
    .insert(address)
    .select()
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const updateAddress = async (addressId: string, updates: Partial<Address>): Promise<Address | null> => {
  const { data, error } = await supabase
    .from('addresses')
    .update(updates)
    .eq('id', addressId)
    .select()
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const deleteAddress = async (addressId: string): Promise<void> => {
  const { error } = await supabase
    .from('addresses')
    .delete()
    .eq('id', addressId);

  if (error) throw error;
};

// Booking APIs
export const createBooking = async (booking: Omit<Booking, 'id' | 'created_at' | 'updated_at' | 'status' | 'driver_id' | 'accepted_at' | 'completed_at'>): Promise<Booking | null> => {
  const { data, error } = await supabase
    .from('bookings')
    .insert({ ...booking, status: 'pending' })
    .select()
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const getStudentBookings = async (studentId: string): Promise<BookingWithDetails[]> => {
  // First, get all bookings
  const { data: bookings, error: bookingsError } = await supabase
    .from('bookings')
    .select('*')
    .eq('student_id', studentId)
    .order('created_at', { ascending: false });

  if (bookingsError) {
    console.error('getStudentBookings error:', bookingsError);
    throw bookingsError;
  }

  if (!bookings || bookings.length === 0) {
    return [];
  }

  // Get all unique driver IDs
  const driverIds = [...new Set(bookings.map(b => b.driver_id).filter(Boolean))];

  // Fetch all drivers at once
  const { data: drivers, error: driversError } = await supabase
    .from('profiles')
    .select('id, full_name, phone, role, vehicle_number')
    .in('id', driverIds);

  if (driversError) {
    console.error('Error fetching drivers:', driversError);
  }

  // Create a map of driver ID to driver data
  const driverMap = new Map();
  if (drivers) {
    drivers.forEach(driver => driverMap.set(driver.id, driver));
  }

  // Combine bookings with driver data
  const bookingsWithDetails = bookings.map(booking => ({
    ...booking,
    driver: booking.driver_id ? driverMap.get(booking.driver_id) || null : null
  }));

  console.log('getStudentBookings result:', bookingsWithDetails);
  return bookingsWithDetails;
};

export const getDriverBookings = async (driverId: string): Promise<BookingWithDetails[]> => {
  // First, get all bookings
  const { data: bookings, error: bookingsError } = await supabase
    .from('bookings')
    .select('*')
    .eq('driver_id', driverId)
    .order('created_at', { ascending: false });

  if (bookingsError) {
    console.error('getDriverBookings error:', bookingsError);
    throw bookingsError;
  }

  if (!bookings || bookings.length === 0) {
    return [];
  }

  // Get all unique student IDs
  const studentIds = [...new Set(bookings.map(b => b.student_id).filter(Boolean))];

  // Fetch all students at once
  const { data: students, error: studentsError } = await supabase
    .from('profiles')
    .select('id, full_name, phone, role, mbu_id')
    .in('id', studentIds);

  if (studentsError) {
    console.error('Error fetching students:', studentsError);
  }

  // Create a map of student ID to student data
  const studentMap = new Map();
  if (students) {
    students.forEach(student => studentMap.set(student.id, student));
  }

  // Combine bookings with student data
  const bookingsWithDetails = bookings.map(booking => ({
    ...booking,
    student: booking.student_id ? studentMap.get(booking.student_id) || null : null
  }));

  console.log('getDriverBookings result:', bookingsWithDetails);
  return bookingsWithDetails;
};

export const getPendingBookings = async (): Promise<BookingWithDetails[]> => {
  // First, get all pending bookings
  const { data: bookings, error: bookingsError } = await supabase
    .from('bookings')
    .select('*')
    .eq('status', 'pending')
    .is('driver_id', null)
    .order('created_at', { ascending: false});

  if (bookingsError) {
    console.error('getPendingBookings error:', bookingsError);
    throw bookingsError;
  }

  if (!bookings || bookings.length === 0) {
    return [];
  }

  // Get all unique student IDs
  const studentIds = [...new Set(bookings.map(b => b.student_id).filter(Boolean))];

  // Fetch all students at once
  const { data: students, error: studentsError } = await supabase
    .from('profiles')
    .select('id, full_name, phone, role, mbu_id')
    .in('id', studentIds);

  if (studentsError) {
    console.error('Error fetching students:', studentsError);
  }

  // Create a map of student ID to student data
  const studentMap = new Map();
  if (students) {
    students.forEach(student => studentMap.set(student.id, student));
  }

  // Combine bookings with student data
  const bookingsWithDetails = bookings.map(booking => ({
    ...booking,
    student: booking.student_id ? studentMap.get(booking.student_id) || null : null
  }));

  console.log('getPendingBookings result:', bookingsWithDetails);
  return bookingsWithDetails;
};

export const acceptBooking = async (bookingId: string, driverId: string): Promise<Booking | null> => {
  const { data, error } = await supabase
    .from('bookings')
    .update({
      driver_id: driverId,
      status: 'confirmed',
      accepted_at: new Date().toISOString()
    })
    .eq('id', bookingId)
    .eq('status', 'pending')
    .is('driver_id', null)
    .select()
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const updateBookingStatus = async (bookingId: string, status: string): Promise<Booking | null> => {
  const updates: { status: string; completed_at?: string } = { status };
  if (status === 'completed') {
    updates.completed_at = new Date().toISOString();
  }

  const { data, error } = await supabase
    .from('bookings')
    .update(updates)
    .eq('id', bookingId)
    .select()
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const cancelBooking = async (bookingId: string, userId: string): Promise<Booking | null> => {
  const { data, error } = await supabase
    .from('bookings')
    .update({ status: 'cancelled' })
    .eq('id', bookingId)
    .eq('student_id', userId)
    .in('status', ['pending', 'confirmed'])
    .select()
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const completeBooking = async (bookingId: string, userId: string): Promise<Booking | null> => {
  const { data, error } = await supabase
    .from('bookings')
    .update({ 
      status: 'completed',
      completed_at: new Date().toISOString()
    })
    .eq('id', bookingId)
    .eq('student_id', userId)
    .in('status', ['confirmed', 'in_progress'])
    .select()
    .maybeSingle();

  if (error) throw error;
  return data;
};

// Subscription APIs
export const getActiveSubscription = async (userId: string): Promise<Subscription | null> => {
  const { data, error } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('user_id', userId)
    .eq('is_active', true)
    .gte('end_date', new Date().toISOString())
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const createSubscription = async (subscription: Omit<Subscription, 'id' | 'created_at'>): Promise<Subscription | null> => {
  const { data, error } = await supabase
    .from('subscriptions')
    .insert(subscription)
    .select()
    .maybeSingle();

  if (error) throw error;
  return data;
};

// Credits APIs
export const getUserCredits = async (userId: string): Promise<number> => {
  const { data, error } = await supabase
    .from('credits')
    .select('credits_remaining')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return data?.credits_remaining || 0;
};

export const purchaseCredits = async (credit: Omit<Credit, 'id' | 'created_at'>): Promise<Credit | null> => {
  const { data, error } = await supabase
    .from('credits')
    .insert(credit)
    .select()
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const deductCredit = async (userId: string): Promise<void> => {
  const currentCredits = await getUserCredits(userId);
  if (currentCredits <= 0) {
    throw new Error('Insufficient credits');
  }

  const { error } = await supabase
    .from('credits')
    .update({ credits_remaining: currentCredits - 1 })
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(1);

  if (error) throw error;
};

// Timetable APIs
export const getTimetable = async (userId: string) => {
  const { data, error } = await supabase
    .from('timetables')
    .select('*')
    .eq('student_id', userId)
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const saveTimetable = async (userId: string, timetableData: any, fileUrl?: string) => {
  const { data, error } = await supabase
    .from('timetables')
    .upsert({
      student_id: userId,
      timetable_data: timetableData,
      file_url: fileUrl || null,
      updated_at: new Date().toISOString(),
    })
    .select()
    .maybeSingle();

  if (error) throw error;
  return data;
};

// Auto-booking settings APIs
export const getAutoBookingSettings = async (userId: string) => {
  const { data, error } = await supabase
    .from('auto_booking_settings')
    .select('*')
    .eq('student_id', userId)
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const saveAutoBookingSettings = async (userId: string, settings: any) => {
  const { data, error} = await supabase
    .from('auto_booking_settings')
    .upsert({
      student_id: userId,
      ...settings,
      updated_at: new Date().toISOString(),
    })
    .select()
    .maybeSingle();

  if (error) throw error;
  return data;
};

// Leave management APIs
export const getStudentLeaves = async (userId: string) => {
  const { data, error } = await supabase
    .from('student_leaves')
    .select('*')
    .eq('student_id', userId)
    .order('leave_date', { ascending: true });

  if (error) throw error;
  return Array.isArray(data) ? data : [];
};

export const addStudentLeave = async (userId: string, leaveDate: string, reason?: string) => {
  const { data, error } = await supabase
    .from('student_leaves')
    .insert({
      student_id: userId,
      leave_date: leaveDate,
      reason: reason || null,
    })
    .select()
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const deleteStudentLeave = async (leaveId: string) => {
  const { error } = await supabase
    .from('student_leaves')
    .delete()
    .eq('id', leaveId);

  if (error) throw error;
};

// Holiday APIs
export const getHolidays = async () => {
  const { data, error } = await supabase
    .from('holidays')
    .select('*')
    .order('holiday_date', { ascending: true });

  if (error) throw error;
  return Array.isArray(data) ? data : [];
};

export const addHolidays = async (holidays: Array<{ date: string; name: string }>) => {
  const { data, error } = await supabase
    .from('holidays')
    .upsert(
      holidays.map(h => ({
        holiday_date: h.date,
        holiday_name: h.name,
      })),
      { onConflict: 'holiday_date' }
    )
    .select();

  if (error) throw error;
  return data;
};

// Chat/Messages APIs
export const getMessages = async (bookingId: string) => {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .eq('booking_id', bookingId)
    .order('created_at', { ascending: true });

  if (error) throw error;
  return Array.isArray(data) ? data : [];
};

export const sendMessage = async (bookingId: string, senderId: string, senderRole: 'student' | 'driver', message: string) => {
  const { data, error } = await supabase
    .from('messages')
    .insert({
      booking_id: bookingId,
      sender_id: senderId,
      sender_role: senderRole,
      message,
    })
    .select()
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const subscribeToMessages = (bookingId: string, callback: (message: any) => void) => {
  const channel = supabase
    .channel(`messages:${bookingId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `booking_id=eq.${bookingId}`,
      },
      (payload) => {
        callback(payload.new);
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
};
