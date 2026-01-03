export interface Option {
  label: string;
  value: string;
  icon?: React.ComponentType<{ className?: string }>;
  withCount?: boolean;
}

export type UserRole = 'student' | 'driver';
export type BookingStatus = 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';
export type PaymentMode = 'subscription' | 'credits' | 'cash';
export type AddressType = 'home' | 'hostel' | 'relative' | 'other';
export type Gender = 'male' | 'female' | 'other';
export type VehicleType = 'bike' | 'car';
export type RideStatus = 'open' | 'full' | 'completed' | 'cancelled';
export type RideRequestStatus = 'pending' | 'accepted' | 'rejected';
export type ParticipantRole = 'host' | 'passenger';

export interface Profile {
  id: string;
  email: string | null;
  phone: string | null;
  full_name: string | null;
  role: UserRole;
  mbu_id: string | null;
  vehicle_number: string | null;
  emergency_contact: string | null;
  gender?: Gender | null;
  created_at: string;
  updated_at: string;
}

export interface Address {
  id: string;
  user_id: string;
  address_type: AddressType;
  custom_address_type: string | null;
  address_line: string;
  landmark: string | null;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

export interface Subscription {
  id: string;
  user_id: string;
  plan_type: string;
  plan_name: string;
  price: number;
  duration_months: number;
  home_address_id: string | null;
  start_date: string;
  end_date: string;
  amount_paid: number;
  status: string;
  is_active: boolean;
  created_at: string;
}

export interface Credit {
  id: string;
  user_id: string;
  amount: number;
  amount_paid: number;
  credits_purchased: number;
  credits_remaining: number;
  created_at: string;
}

export interface Booking {
  id: string;
  student_id: string;
  driver_id: string | null;
  pickup_location: string;
  drop_location: string;
  payment_mode: PaymentMode;
  status: BookingStatus;
  estimated_fare: number | null;
  distance_km: number | null;
  scheduled_time: string | null;
  accepted_at: string | null;
  completed_at: string | null;
  is_auto_generated: boolean;
  created_at: string;
  updated_at: string;
}

export interface BookingWithDetails extends Booking {
  student?: Profile;
  driver?: Profile;
}

// Timetable types
export interface ClassTiming {
  day: string; // 'monday', 'tuesday', etc.
  first_class_time: string; // HH:MM format
  last_class_time: string; // HH:MM format
}

export interface Timetable {
  id: string;
  student_id: string;
  timetable_data: ClassTiming[]; // Array of day-wise timings
  file_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface StudentLeave {
  id: string;
  student_id: string;
  leave_date: string; // ISO date string
  reason: string | null;
  created_at: string;
}

export interface Holiday {
  id: string;
  student_id: string;
  holiday_date: string; // ISO date string
  holiday_name: string | null;
  created_at: string;
}

export interface AutoBookingSettings {
  id: string;
  student_id: string;
  morning_offset_minutes: number;
  evening_offset_minutes: number;
  default_payment_method: PaymentMode;
  auto_booking_enabled: boolean;
  created_at: string;
  updated_at: string;
}

// Ride-sharing types
export interface Ride {
  id: string;
  host_id: string;
  vehicle_type: VehicleType;
  vehicle_number: string;
  pickup_location: string;
  drop_location: string;
  departure_date: string; // ISO date string
  departure_time: string; // HH:MM format
  available_seats: number;
  total_seats: number;
  status: RideStatus;
  created_at: string;
  updated_at: string;
}

export interface RideWithHost extends Ride {
  host?: Profile;
}

export interface RideRequest {
  id: string;
  ride_id: string;
  requester_id: string;
  pickup_location: string;
  status: RideRequestStatus;
  created_at: string;
  updated_at: string;
}

export interface RideRequestWithDetails extends RideRequest {
  requester?: Profile;
  ride?: Ride;
}

export interface RideParticipation {
  id: string;
  ride_id: string;
  participant_id: string;
  role: ParticipantRole;
  joined_at: string;
}

export interface RideParticipationWithDetails extends RideParticipation {
  participant?: Profile;
  ride?: Ride;
}
