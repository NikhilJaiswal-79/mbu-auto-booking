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

export interface Profile {
  id: string;
  email: string | null;
  phone: string | null;
  full_name: string | null;
  role: UserRole;
  mbu_id: string | null;
  vehicle_number: string | null;
  emergency_contact: string | null;
  created_at: string;
  updated_at: string;
}

export interface Address {
  id: string;
  user_id: string;
  address_type: AddressType;
  address_line: string;
  landmark: string | null;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

export interface Subscription {
  id: string;
  user_id: string;
  plan_name: string;
  price: number;
  duration_months: number;
  home_address_id: string | null;
  start_date: string;
  end_date: string;
  is_active: boolean;
  created_at: string;
}

export interface Credit {
  id: string;
  user_id: string;
  amount: number;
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
  created_at: string;
  updated_at: string;
}

export interface BookingWithDetails extends Booking {
  student?: Profile;
  driver?: Profile;
}
