import { supabase } from '@/db/supabase';

// Test function to check booking data structure
export async function testBookingQuery() {
  console.log('=== TESTING BOOKING QUERY ===');
  
  // Test 1: Get bookings with driver info
  const { data: bookings, error } = await supabase
    .from('bookings')
    .select(`
      *,
      driver:driver_id(*)
    `)
    .eq('student_id', '11dee5ae-7505-46a1-a2fc-feeb2646fe8d')
    .eq('status', 'confirmed')
    .limit(1);

  if (error) {
    console.error('Query error:', error);
    return;
  }

  console.log('Query result:', bookings);
  
  if (bookings && bookings.length > 0) {
    const booking = bookings[0];
    console.log('First booking:', booking);
    console.log('Booking ID:', booking.id);
    console.log('Status:', booking.status);
    console.log('Driver:', booking.driver);
    console.log('Driver type:', typeof booking.driver);
    console.log('Is array?:', Array.isArray(booking.driver));
    
    if (booking.driver) {
      console.log('Driver full_name:', booking.driver.full_name);
      console.log('Driver phone:', booking.driver.phone);
    }
  }
  
  console.log('=== TEST COMPLETE ===');
}

// Call this from browser console: testBookingQuery()
(window as any).testBookingQuery = testBookingQuery;
