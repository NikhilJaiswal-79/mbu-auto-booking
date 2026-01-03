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

export const createProfile = async (profile: Omit<Profile, 'created_at' | 'updated_at'>): Promise<Profile | null> => {
  const { data, error } = await supabase
    .from('profiles')
    .insert(profile)
    .select()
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
  const { data: bookings, error: bookingsError } = await supabase
    .from('bookings')
    .select(`
      *,
      driver:profiles!bookings_driver_id_fkey(id, full_name, phone, role, vehicle_number)
    `)
    .eq('student_id', studentId)
    .order('created_at', { ascending: false });

  if (bookingsError) {
    console.error('getStudentBookings error:', bookingsError);
    throw bookingsError;
  }

  console.log('getStudentBookings raw result:', JSON.stringify(bookings, null, 2));
  
  // Normalize the driver field - Supabase might return it as an array or object
  const normalizedBookings = (bookings || []).map(booking => {
    let driver = booking.driver;
    
    // If driver is an array, take the first element
    if (Array.isArray(driver)) {
      driver = driver.length > 0 ? driver[0] : null;
    }
    
    // If driver is an empty object, set to null
    if (driver && typeof driver === 'object' && Object.keys(driver).length === 0) {
      driver = null;
    }
    
    console.log(`Booking ${booking.id}: driver_id=${booking.driver_id}, normalized driver:`, driver);
    
    return {
      ...booking,
      driver
    };
  });
  
  return normalizedBookings as BookingWithDetails[];
};

export const getDriverBookings = async (driverId: string): Promise<BookingWithDetails[]> => {
  const { data: bookings, error: bookingsError } = await supabase
    .from('bookings')
    .select(`
      *,
      student:profiles!bookings_student_id_fkey(id, full_name, phone, role, mbu_id)
    `)
    .eq('driver_id', driverId)
    .order('created_at', { ascending: false });

  if (bookingsError) {
    console.error('getDriverBookings error:', bookingsError);
    throw bookingsError;
  }

  console.log('getDriverBookings raw result:', JSON.stringify(bookings, null, 2));
  
  // Normalize the student field - Supabase might return it as an array or object
  const normalizedBookings = (bookings || []).map(booking => {
    let student = booking.student;
    
    // If student is an array, take the first element
    if (Array.isArray(student)) {
      student = student.length > 0 ? student[0] : null;
    }
    
    // If student is an empty object, set to null
    if (student && typeof student === 'object' && Object.keys(student).length === 0) {
      student = null;
    }
    
    console.log(`Booking ${booking.id}: student_id=${booking.student_id}, normalized student:`, student);
    
    return {
      ...booking,
      student
    };
  });
  
  return normalizedBookings as BookingWithDetails[];
};

export const getPendingBookings = async (): Promise<BookingWithDetails[]> => {
  const { data: bookings, error: bookingsError } = await supabase
    .from('bookings')
    .select(`
      *,
      student:profiles!bookings_student_id_fkey(id, full_name, phone, role, mbu_id)
    `)
    .eq('status', 'pending')
    .is('driver_id', null)
    .order('created_at', { ascending: false});

  if (bookingsError) {
    console.error('getPendingBookings error:', bookingsError);
    throw bookingsError;
  }

  console.log('getPendingBookings raw result:', JSON.stringify(bookings, null, 2));
  
  // Normalize the student field - Supabase might return it as an array or object
  const normalizedBookings = (bookings || []).map(booking => {
    let student = booking.student;
    
    // If student is an array, take the first element
    if (Array.isArray(student)) {
      student = student.length > 0 ? student[0] : null;
    }
    
    // If student is an empty object, set to null
    if (student && typeof student === 'object' && Object.keys(student).length === 0) {
      student = null;
    }
    
    return {
      ...booking,
      student
    };
  });
  
  return normalizedBookings as BookingWithDetails[];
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
  console.log('🔍 deductCredit called for user:', userId);
  
  // Get the most recent credit record
  const { data: creditRecord, error: fetchError } = await supabase
    .from('credits')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  console.log('📊 Credit record fetched:', creditRecord);
  console.log('❌ Fetch error:', fetchError);

  if (fetchError) {
    console.error('❌ Error fetching credit record:', fetchError);
    throw fetchError;
  }
  if (!creditRecord) {
    console.error('❌ No credit record found for user:', userId);
    throw new Error('No credit record found');
  }
  if (creditRecord.credits_remaining <= 0) {
    console.error('❌ Insufficient credits. Remaining:', creditRecord.credits_remaining);
    throw new Error('Insufficient credits');
  }

  console.log('💳 Current credits:', creditRecord.credits_remaining);
  console.log('💳 Deducting 1 credit...');

  // Deduct one credit
  const { error: updateError } = await supabase
    .from('credits')
    .update({ credits_remaining: creditRecord.credits_remaining - 1 })
    .eq('id', creditRecord.id);

  if (updateError) {
    console.error('❌ Error updating credit record:', updateError);
    throw updateError;
  }

  console.log('✅ Credit deducted successfully. New balance:', creditRecord.credits_remaining - 1);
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
  // Get current user ID
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('User not authenticated');

  const { data, error } = await supabase
    .from('holidays')
    .select('*')
    .eq('student_id', user.id)
    .order('holiday_date', { ascending: true });

  if (error) throw error;
  return Array.isArray(data) ? data : [];
};

export const addHolidays = async (holidays: Array<{ date: string; name: string }>) => {
  // Get current user ID
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('User not authenticated');

  // Validate input
  if (!Array.isArray(holidays) || holidays.length === 0) {
    throw new Error('No holidays to add');
  }

  // Validate each holiday has required fields
  for (const holiday of holidays) {
    if (!holiday.date || !holiday.name) {
      console.error('Invalid holiday:', holiday);
      throw new Error(`Invalid holiday data: missing date or name`);
    }
  }

  console.log('Adding holidays for user:', user.id);
  console.log('Holidays to add:', holidays);

  // First, delete existing holidays for this student to avoid conflicts
  const { error: deleteError } = await supabase
    .from('holidays')
    .delete()
    .eq('student_id', user.id);

  if (deleteError) {
    console.error('Error deleting old holidays:', deleteError);
    throw new Error(`Failed to clear old holidays: ${deleteError.message}`);
  }

  // Then insert new holidays
  const { data, error } = await supabase
    .from('holidays')
    .insert(
      holidays.map(h => ({
        student_id: user.id,
        holiday_date: h.date,
        holiday_name: h.name,
      }))
    )
    .select();

  if (error) {
    console.error('Error inserting holidays:', error);
    console.error('Error details:', JSON.stringify(error, null, 2));
    
    // Provide user-friendly error messages
    if (error.message.includes('not-null constraint')) {
      throw new Error('Invalid holiday data: missing required fields');
    } else if (error.message.includes('unique constraint')) {
      throw new Error('Duplicate holiday dates found');
    } else {
      throw new Error(`Database error: ${error.message}`);
    }
  }

  console.log('Holidays added successfully:', data?.length);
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

// ==================== RIDE-SHARING API ====================

// Create a new ride
export const createRide = async (rideData: {
  host_id: string;
  vehicle_type: string;
  vehicle_number: string;
  pickup_location: string;
  drop_location: string;
  departure_date: string;
  departure_time: string;
  total_seats: number;
}) => {
  const { data, error } = await supabase
    .from('rides')
    .insert({
      ...rideData,
      available_seats: rideData.total_seats
    })
    .select()
    .single();

  if (error) {
    console.error('createRide error:', error);
    throw error;
  }

  return data;
};

// Get available rides (TESTING MODE - NO FILTERS AT ALL)
export const getAvailableRides = async (
  startAddress?: string, 
  endAddress?: string
) => {
  console.log('🧪 TESTING MODE: getAvailableRides called with:', { startAddress, endAddress });
  console.log('🧪 TESTING MODE: Fetching ALL rides without any filters');
  
  // Get ALL rides without any filters (for testing)
  const { data: rides, error: ridesError } = await supabase
    .from('rides')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(20); // Limit to 20 for testing

  console.log('🧪 TESTING MODE: Rides query result:', { rides, ridesError });

  if (ridesError) {
    console.error('getAvailableRides error:', ridesError);
    throw ridesError;
  }

  if (!rides || rides.length === 0) {
    console.log('🧪 TESTING MODE: No rides found in database at all');
    return [];
  }

  console.log(`🧪 TESTING MODE: Found ${rides.length} total rides in database`);

  // Get all unique host IDs
  const hostIds = [...new Set(rides.map(r => r.host_id))];
  console.log('🧪 TESTING MODE: Fetching hosts for IDs:', hostIds);

  // Fetch all hosts
  const { data: hosts, error: hostsError } = await supabase
    .from('profiles')
    .select('id, full_name, phone, gender, role, mbu_id, email')
    .in('id', hostIds);

  console.log('🧪 TESTING MODE: Hosts query result:', { hosts, hostsError });

  if (hostsError) {
    console.error('Error fetching hosts:', hostsError);
  }

  // Create a map of host ID to host data
  const hostMap = new Map();
  if (hosts) {
    hosts.forEach(host => {
      console.log(`🧪 TESTING MODE: Host ${host.id}: name="${host.full_name}", mbu_id="${host.mbu_id}"`);
      hostMap.set(host.id, host);
    });
  }

  // Combine rides with host data (NO filtering at all)
  const ridesWithHosts = rides.map(ride => {
    const host = hostMap.get(ride.host_id) || null;
    console.log(`🧪 TESTING MODE: Ride ${ride.id}:`, {
      pickup: ride.pickup_location,
      drop: ride.drop_location,
      status: ride.status,
      date: ride.departure_date,
      host_id: ride.host_id,
      host_name: host?.full_name,
      host_mbu_id: host?.mbu_id,
      has_host: host !== null
    });
    return {
      ...ride,
      host: host
    };
  });

  console.log(`🧪 TESTING MODE: Returning ${ridesWithHosts.length} rides with host data`);
  return ridesWithHosts;
};

// Get my hosted rides (exclude completed and cancelled)
export const getMyHostedRides = async (hostId: string) => {
  const { data: rides, error } = await supabase
    .from('rides')
    .select('*')
    .eq('host_id', hostId)
    .not('status', 'in', '("completed","cancelled")')
    .order('departure_date', { ascending: false })
    .order('departure_time', { ascending: false });

  if (error) {
    console.error('getMyHostedRides error:', error);
    throw error;
  }

  return Array.isArray(rides) ? rides : [];
};

// Get ride history (completed and cancelled rides)
export const getMyRideHistory = async (userId: string) => {
  const { data: rides, error } = await supabase
    .from('rides')
    .select('*')
    .eq('host_id', userId)
    .in('status', ['completed', 'cancelled'])
    .order('updated_at', { ascending: false });

  if (error) {
    console.error('getMyRideHistory error:', error);
    throw error;
  }

  return Array.isArray(rides) ? rides : [];
};

// Get passenger ride history (completed and cancelled rides where user was a passenger)
export const getMyPassengerRideHistory = async (userId: string) => {
  // Get all participations where user is a passenger
  const { data: participations, error: participationsError } = await supabase
    .from('ride_participations')
    .select('ride_id')
    .eq('participant_id', userId)
    .eq('role', 'passenger');

  if (participationsError) {
    console.error('getMyPassengerRideHistory error:', participationsError);
    throw participationsError;
  }

  if (!participations || participations.length === 0) {
    return [];
  }

  // Get all ride IDs
  const rideIds = participations.map(p => p.ride_id);

  // Fetch completed/cancelled rides
  const { data: rides, error: ridesError } = await supabase
    .from('rides')
    .select('*')
    .in('id', rideIds)
    .in('status', ['completed', 'cancelled'])
    .order('updated_at', { ascending: false });

  if (ridesError) {
    console.error('Error fetching passenger ride history:', ridesError);
    throw ridesError;
  }

  if (!rides || rides.length === 0) {
    return [];
  }

  // Get all unique host IDs
  const hostIds = [...new Set(rides.map(r => r.host_id))];

  // Fetch all hosts
  const { data: hosts, error: hostsError } = await supabase
    .from('profiles')
    .select('id, full_name, phone, gender, role, mbu_id, email')
    .in('id', hostIds);

  if (hostsError) {
    console.error('Error fetching hosts:', hostsError);
  }

  // Create a map of host ID to host data
  const hostMap = new Map();
  if (hosts) {
    hosts.forEach(host => hostMap.set(host.id, host));
  }

  // Combine rides with host data
  const ridesWithHosts = rides.map(ride => ({
    ...ride,
    host: hostMap.get(ride.host_id) || null
  }));

  return ridesWithHosts;
};

// Get pending request counts for multiple rides
export const getRideRequestCounts = async (rideIds: string[]): Promise<Record<string, number>> => {
  if (rideIds.length === 0) {
    return {};
  }

  console.log('📊 Getting request counts for rides:', rideIds);

  const { data, error } = await supabase
    .from('ride_requests')
    .select('ride_id')
    .in('ride_id', rideIds)
    .eq('status', 'pending');

  if (error) {
    console.error('getRideRequestCounts error:', error);
    return {};
  }

  console.log('📊 Raw pending requests:', data);

  // Count requests per ride
  const counts: Record<string, number> = {};
  rideIds.forEach(id => counts[id] = 0); // Initialize all to 0
  
  if (data) {
    data.forEach(request => {
      counts[request.ride_id] = (counts[request.ride_id] || 0) + 1;
    });
  }

  console.log('📊 Calculated counts:', counts);
  return counts;
};

// Get rides where I'm a passenger (accepted rides)
export const getMyPassengerRides = async (userId: string) => {
  // Get all participations where user is a passenger
  const { data: participations, error: participationsError } = await supabase
    .from('ride_participations')
    .select('ride_id')
    .eq('participant_id', userId)
    .eq('role', 'passenger');

  if (participationsError) {
    console.error('getMyPassengerRides error:', participationsError);
    throw participationsError;
  }

  if (!participations || participations.length === 0) {
    return [];
  }

  // Get all ride IDs
  const rideIds = participations.map(p => p.ride_id);

  // Fetch all rides (exclude completed and cancelled)
  const { data: rides, error: ridesError } = await supabase
    .from('rides')
    .select('*')
    .in('id', rideIds)
    .not('status', 'in', '("completed","cancelled")')
    .order('departure_date', { ascending: false })
    .order('departure_time', { ascending: false });

  if (ridesError) {
    console.error('Error fetching passenger rides:', ridesError);
    throw ridesError;
  }

  if (!rides || rides.length === 0) {
    return [];
  }

  // Get all unique host IDs
  const hostIds = [...new Set(rides.map(r => r.host_id))];

  // Fetch all hosts
  const { data: hosts, error: hostsError } = await supabase
    .from('profiles')
    .select('id, full_name, phone, gender, role, mbu_id, email')
    .in('id', hostIds);

  if (hostsError) {
    console.error('Error fetching hosts:', hostsError);
  }

  // Create a map of host ID to host data
  const hostMap = new Map();
  if (hosts) {
    hosts.forEach(host => hostMap.set(host.id, host));
  }

  // Combine rides with host data
  const ridesWithHosts = rides.map(ride => ({
    ...ride,
    host: hostMap.get(ride.host_id) || null
  }));

  return ridesWithHosts;
};

// Get ride requests for a specific ride (NO gender filtering)
export const getRideRequests = async (rideId: string) => {
  console.log('📋 Getting ride requests for ride:', rideId);
  
  // First, get all requests for this ride
  const { data: requests, error: requestsError } = await supabase
    .from('ride_requests')
    .select('*')
    .eq('ride_id', rideId)
    .eq('status', 'pending')
    .order('created_at', { ascending: true });

  if (requestsError) {
    console.error('getRideRequests error:', requestsError);
    throw requestsError;
  }

  console.log('📋 Raw requests (pending only):', requests);
  console.log('📋 Number of requests:', requests?.length || 0);

  if (!requests || requests.length === 0) {
    console.log('📋 No pending requests found for ride:', rideId);
    return [];
  }

  // Get all unique requester IDs
  const requesterIds = [...new Set(requests.map(r => r.requester_id))];
  console.log('📋 Requester IDs:', requesterIds);

  // Fetch all requesters
  const { data: requesters, error: requestersError } = await supabase
    .from('profiles')
    .select('id, full_name, phone, gender, role, mbu_id, email')
    .in('id', requesterIds);

  if (requestersError) {
    console.error('Error fetching requesters:', requestersError);
  }

  console.log('📋 Requester profiles:', requesters);
  console.log('📋 Number of profiles:', requesters?.length || 0);

  // Create a map of requester ID to requester data
  const requesterMap = new Map();
  if (requesters) {
    requesters.forEach(requester => requesterMap.set(requester.id, requester));
  }

  // Combine requests with requester data (NO gender filtering)
  const requestsWithDetails = requests.map(request => ({
    ...request,
    requester: requesterMap.get(request.requester_id) || null
  })).filter(request => {
    // Only filter out requests without requester data
    const hasRequester = request.requester !== null;
    if (!hasRequester) {
      console.warn('⚠️ Request without requester data:', request.id);
    }
    return hasRequester;
  });

  console.log('📋 Requests with details (final):', requestsWithDetails);
  console.log('📋 Final count:', requestsWithDetails.length);

  return requestsWithDetails;
};

// Create a ride request
export const createRideRequest = async (requestData: {
  ride_id: string;
  requester_id: string;
  pickup_location: string;
}) => {
  console.log('📝 Creating ride request:', requestData);
  
  const { data, error } = await supabase
    .from('ride_requests')
    .insert(requestData)
    .select()
    .single();

  if (error) {
    console.error('createRideRequest error:', error);
    throw error;
  }

  console.log('📝 Ride request created successfully:', data);
  return data;
};

// Accept a ride request
export const acceptRideRequest = async (requestId: string, rideId: string, requesterId: string) => {
  console.log('✅ Accepting ride request:', { requestId, rideId, requesterId });
  
  // Start a transaction-like operation
  // 1. Update request status to accepted
  const { error: requestError } = await supabase
    .from('ride_requests')
    .update({ status: 'accepted' })
    .eq('id', requestId);

  if (requestError) {
    console.error('acceptRideRequest - request update error:', requestError);
    throw requestError;
  }
  console.log('✅ Request status updated to accepted');

  // 2. Create participation record
  const { data: participationData, error: participationError } = await supabase
    .from('ride_participations')
    .insert({
      ride_id: rideId,
      participant_id: requesterId,
      role: 'passenger'
    })
    .select();

  if (participationError) {
    console.error('acceptRideRequest - participation error:', participationError);
    throw participationError;
  }
  console.log('✅ Participation record created:', participationData);

  // 3. Decrease available seats
  const { data: ride, error: rideError } = await supabase
    .from('rides')
    .select('available_seats, pickup_location, drop_location, departure_date, departure_time, vehicle_number, host_id')
    .eq('id', rideId)
    .single();

  if (rideError) {
    console.error('acceptRideRequest - ride fetch error:', rideError);
    throw rideError;
  }

  const { error: updateError } = await supabase
    .from('rides')
    .update({ available_seats: ride.available_seats - 1 })
    .eq('id', rideId);

  if (updateError) {
    console.error('acceptRideRequest - ride update error:', updateError);
    throw updateError;
  }
  console.log('✅ Available seats decreased to:', ride.available_seats - 1);

  // 4. Get student and host details for email
  const { data: student, error: studentError } = await supabase
    .from('profiles')
    .select('email, full_name, mbu_id')
    .eq('id', requesterId)
    .single();

  const { data: host, error: hostError } = await supabase
    .from('profiles')
    .select('full_name, mbu_id, email')
    .eq('id', ride.host_id)
    .single();

  if (!studentError && student && !hostError && host) {
    // 5. Send confirmation email
    try {
      console.log('📧 Sending confirmation email to:', student.email);
      const { data: emailData, error: emailError } = await supabase.functions.invoke('send-ride-confirmation', {
        body: {
          studentEmail: student.email,
          studentName: student.full_name || student.mbu_id || 'Student',
          rideDetails: {
            pickupLocation: ride.pickup_location,
            dropLocation: ride.drop_location,
            departureDate: ride.departure_date,
            departureTime: ride.departure_time,
            vehicleNumber: ride.vehicle_number,
            hostName: host.full_name || host.mbu_id || 'Host',
          },
        },
      });

      if (emailError) {
        const errorMsg = await emailError?.context?.text();
        console.error('❌ Failed to send confirmation email:', errorMsg || emailError?.message);
        // Don't throw error - email failure shouldn't block the acceptance
      } else {
        console.log('✅ Confirmation email sent successfully');
      }
    } catch (error) {
      console.error('❌ Error sending confirmation email:', error);
      // Don't throw error - email failure shouldn't block the acceptance
    }
  }

  return true;
};

// Accept a matching ride request (from another ride)
export const acceptMatchingRideRequest = async (requestId: string, newRideId: string, requesterId: string) => {
  console.log('✅ Accepting matching ride request:', { requestId, newRideId, requesterId });
  
  // 1. Update request to point to new ride and mark as accepted
  const { error: requestError } = await supabase
    .from('ride_requests')
    .update({ 
      ride_id: newRideId,
      status: 'accepted' 
    })
    .eq('id', requestId);

  if (requestError) {
    console.error('acceptMatchingRideRequest - request update error:', requestError);
    throw requestError;
  }
  console.log('✅ Request updated to new ride and accepted');

  // 2. Create participation record
  const { data: participationData, error: participationError } = await supabase
    .from('ride_participations')
    .insert({
      ride_id: newRideId,
      participant_id: requesterId,
      role: 'passenger'
    })
    .select();

  if (participationError) {
    console.error('acceptMatchingRideRequest - participation error:', participationError);
    throw participationError;
  }
  console.log('✅ Participation record created:', participationData);

  // 3. Decrease available seats
  const { data: ride, error: rideError } = await supabase
    .from('rides')
    .select('available_seats, pickup_location, drop_location, departure_date, departure_time, vehicle_number, host_id')
    .eq('id', newRideId)
    .single();

  if (rideError) {
    console.error('acceptMatchingRideRequest - ride fetch error:', rideError);
    throw rideError;
  }

  const { error: updateError } = await supabase
    .from('rides')
    .update({ available_seats: ride.available_seats - 1 })
    .eq('id', newRideId);

  if (updateError) {
    console.error('acceptMatchingRideRequest - ride update error:', updateError);
    throw updateError;
  }
  console.log('✅ Available seats decreased to:', ride.available_seats - 1);

  // 4. Get student and host details for email
  const { data: student, error: studentError } = await supabase
    .from('profiles')
    .select('email, full_name, mbu_id')
    .eq('id', requesterId)
    .single();

  const { data: host, error: hostError } = await supabase
    .from('profiles')
    .select('full_name, mbu_id, email')
    .eq('id', ride.host_id)
    .single();

  if (!studentError && student && !hostError && host) {
    // 5. Send confirmation email
    try {
      console.log('📧 Sending confirmation email to:', student.email);
      const { data: emailData, error: emailError } = await supabase.functions.invoke('send-ride-confirmation', {
        body: {
          studentEmail: student.email,
          studentName: student.full_name || student.mbu_id || 'Student',
          rideDetails: {
            pickupLocation: ride.pickup_location,
            dropLocation: ride.drop_location,
            departureDate: ride.departure_date,
            departureTime: ride.departure_time,
            vehicleNumber: ride.vehicle_number,
            hostName: host.full_name || host.mbu_id || 'Host',
          },
        },
      });

      if (emailError) {
        const errorMsg = await emailError?.context?.text();
        console.error('❌ Failed to send confirmation email:', errorMsg || emailError?.message);
        // Don't throw error - email failure shouldn't block the acceptance
      } else {
        console.log('✅ Confirmation email sent successfully');
      }
    } catch (error) {
      console.error('❌ Error sending confirmation email:', error);
      // Don't throw error - email failure shouldn't block the acceptance
    }
  }

  return true;
};

// Reject a ride request
export const rejectRideRequest = async (requestId: string) => {
  const { error } = await supabase
    .from('ride_requests')
    .update({ status: 'rejected' })
    .eq('id', requestId);

  if (error) {
    console.error('rejectRideRequest error:', error);
    throw error;
  }

  return true;
};

// Cancel a ride request (by the requester before it's accepted)
export const cancelRideRequest = async (requestId: string) => {
  const { error } = await supabase
    .from('ride_requests')
    .update({ status: 'cancelled' })
    .eq('id', requestId)
    .eq('status', 'pending'); // Only allow cancelling pending requests

  if (error) {
    console.error('cancelRideRequest error:', error);
    throw error;
  }

  return true;
};

// Get all ride requests matching a specific route (for riders to see potential passengers)
export const getMatchingRideRequests = async (
  pickupLocation: string,
  dropLocation: string
) => {
  // Get all pending ride requests
  const { data: allRequests, error: requestsError } = await supabase
    .from('ride_requests')
    .select('*, rides!inner(*)')
    .eq('status', 'pending')
    .order('created_at', { ascending: false });

  if (requestsError) {
    console.error('getMatchingRideRequests error:', requestsError);
    throw requestsError;
  }

  if (!allRequests || allRequests.length === 0) {
    return [];
  }

  // Filter requests where the ride's route matches the specified route
  const matchingRequests = allRequests.filter(request => {
    const ride = request.rides;
    return ride.pickup_location === pickupLocation && 
           ride.drop_location === dropLocation;
  });

  if (matchingRequests.length === 0) {
    return [];
  }

  // Get all unique requester IDs
  const requesterIds = [...new Set(matchingRequests.map(r => r.requester_id))];

  // Fetch all requesters
  const { data: requesters, error: requestersError } = await supabase
    .from('profiles')
    .select('id, full_name, phone, gender, role, mbu_id, email')
    .in('id', requesterIds);

  if (requestersError) {
    console.error('Error fetching requesters:', requestersError);
  }

  // Create a map of requester ID to requester data
  const requesterMap = new Map();
  if (requesters) {
    requesters.forEach(requester => requesterMap.set(requester.id, requester));
  }

  // Combine requests with requester data (NO gender filtering)
  const requestsWithDetails = matchingRequests.map(request => ({
    id: request.id,
    ride_id: request.ride_id,
    requester_id: request.requester_id,
    pickup_location: request.pickup_location,
    status: request.status,
    created_at: request.created_at,
    updated_at: request.updated_at,
    requester: requesterMap.get(request.requester_id) || null
  })).filter(request => {
    // Only filter out requests without requester data
    return request.requester !== null;
  });

  return requestsWithDetails;
};

// Get my ride requests
export const getMyRideRequests = async (requesterId: string) => {
  // First, get all requests
  const { data: requests, error: requestsError } = await supabase
    .from('ride_requests')
    .select('*')
    .eq('requester_id', requesterId)
    .order('created_at', { ascending: false });

  if (requestsError) {
    console.error('getMyRideRequests error:', requestsError);
    throw requestsError;
  }

  if (!requests || requests.length === 0) {
    return [];
  }

  // Get all unique ride IDs
  const rideIds = [...new Set(requests.map(r => r.ride_id))];

  // Fetch all rides
  const { data: rides, error: ridesError } = await supabase
    .from('rides')
    .select('*')
    .in('id', rideIds);

  if (ridesError) {
    console.error('Error fetching rides:', ridesError);
  }

  // Create a map of ride ID to ride data
  const rideMap = new Map();
  if (rides) {
    rides.forEach(ride => rideMap.set(ride.id, ride));
  }

  // Combine requests with ride data
  const requestsWithDetails = requests.map(request => ({
    ...request,
    ride: rideMap.get(request.ride_id) || null
  }));

  return requestsWithDetails;
};

// Get ride participations (passengers for a ride)
export const getRideParticipants = async (rideId: string) => {
  console.log('👥 Getting ride participants for ride:', rideId);
  
  // First, get all participations
  const { data: participations, error: participationsError } = await supabase
    .from('ride_participations')
    .select('*')
    .eq('ride_id', rideId)
    .order('joined_at', { ascending: true });

  if (participationsError) {
    console.error('getRideParticipants error:', participationsError);
    throw participationsError;
  }

  console.log('👥 Raw participations:', participations);

  if (!participations || participations.length === 0) {
    console.log('👥 No participations found');
    return [];
  }

  // Get all unique participant IDs
  const participantIds = [...new Set(participations.map(p => p.participant_id))];
  console.log('👥 Participant IDs:', participantIds);

  // Fetch all participants
  const { data: participants, error: participantsError } = await supabase
    .from('profiles')
    .select('id, full_name, phone, gender, role, mbu_id, email')
    .in('id', participantIds);

  if (participantsError) {
    console.error('Error fetching participants:', participantsError);
  }

  console.log('👥 Participant profiles:', participants);

  // Create a map of participant ID to participant data
  const participantMap = new Map();
  if (participants) {
    participants.forEach(participant => participantMap.set(participant.id, participant));
  }

  // Combine participations with participant data
  const participationsWithDetails = participations.map(participation => ({
    ...participation,
    participant: participantMap.get(participation.participant_id) || null
  }));

  console.log('👥 Participations with details:', participationsWithDetails);

  return participationsWithDetails;
};

// Cancel a ride
export const cancelRide = async (rideId: string) => {
  console.log('🔧 API: cancelRide called with rideId:', rideId);
  
  const { data, error } = await supabase
    .from('rides')
    .update({ status: 'cancelled' })
    .eq('id', rideId)
    .select();

  if (error) {
    console.error('🔧 API: cancelRide error:', error);
    throw error;
  }

  console.log('🔧 API: cancelRide success, updated data:', data);
  return true;
};

// Complete a ride
export const completeRide = async (rideId: string) => {
  console.log('🔧 API: completeRide called with rideId:', rideId);
  
  const { data, error } = await supabase
    .from('rides')
    .update({ status: 'completed' })
    .eq('id', rideId)
    .select();

  if (error) {
    console.error('🔧 API: completeRide error:', error);
    throw error;
  }

  console.log('🔧 API: completeRide success, updated data:', data);
  return true;
};

// Custom Day Times APIs
export const getCustomDayTimes = async (userId: string) => {
  const { data, error } = await supabase
    .from('custom_day_times')
    .select('*')
    .eq('student_id', userId)
    .order('date', { ascending: true });

  if (error) throw error;
  return Array.isArray(data) ? data : [];
};

export const addCustomDayTime = async (userId: string, date: string, startTime: string, endTime: string) => {
  const { data, error } = await supabase
    .from('custom_day_times')
    .upsert({
      student_id: userId,
      date,
      start_time: startTime,
      end_time: endTime,
    }, {
      onConflict: 'student_id,date',
    })
    .select()
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const deleteCustomDayTime = async (id: string) => {
  const { error } = await supabase
    .from('custom_day_times')
    .delete()
    .eq('id', id);

  if (error) throw error;
};
