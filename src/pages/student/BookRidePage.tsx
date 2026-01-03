import { useState, useEffect } from 'react';
import VideoBackground from '@/components/ui/VideoBackground';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { createBooking, getAddresses, getActiveSubscription, getUserCredits, deductCredit } from '@/db/api';
import type { Address, PaymentMode } from '@/types';
import { toast } from 'sonner';
import { Calendar, MapPin, CreditCard, Clock } from 'lucide-react';

const bookingSchema = z.object({
  pickup_location: z.string().min(3, 'Pickup location is required'),
  drop_location: z.string().min(3, 'Drop location is required'),
  payment_mode: z.enum(['subscription', 'credits', 'cash']),
  booking_type: z.enum(['instant', 'scheduled']),
  scheduled_time: z.string().optional(),
});

// Helper function to display address type
const getAddressTypeDisplay = (address: Address): string => {
  if (address.address_type === 'other' && address.custom_address_type) {
    return address.custom_address_type.toUpperCase();
  }
  return address.address_type.toUpperCase();
};

export default function BookRidePage() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [hasSubscription, setHasSubscription] = useState(false);
  const [credits, setCredits] = useState(0);
  const [loading, setLoading] = useState(false);

  const form = useForm({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      pickup_location: '',
      drop_location: '',
      payment_mode: 'cash' as PaymentMode,
      booking_type: 'instant' as 'instant' | 'scheduled',
      scheduled_time: '',
    },
  });

  const bookingType = form.watch('booking_type');
  const paymentMode = form.watch('payment_mode');

  useEffect(() => {
    if (!user) return;
    loadData();
  }, [user]);

  const loadData = async () => {
    if (!user) return;

    try {
      const [addressesData, subscriptionData, creditsData] = await Promise.all([
        getAddresses(user.id),
        getActiveSubscription(user.id),
        getUserCredits(user.id),
      ]);

      setAddresses(addressesData);
      setHasSubscription(!!subscriptionData);
      setCredits(creditsData);
    } catch (error) {
      console.error('Failed to load data:', error);
    }
  };

  const onSubmit = async (data: z.infer<typeof bookingSchema>) => {
    if (!user) return;

    const pickup = data.pickup_location;
    const drop = data.drop_location;

    if (!pickup.toLowerCase().includes('mbu') && !drop.toLowerCase().includes('mbu')) {
      toast.error('Either pickup or drop location must be MBU');
      return;
    }

    if (data.payment_mode === 'subscription' && !hasSubscription) {
      toast.error('You do not have an active subscription');
      return;
    }

    if (data.payment_mode === 'credits' && credits <= 0) {
      toast.error('Insufficient credits');
      return;
    }

    if (data.booking_type === 'scheduled' && !data.scheduled_time) {
      toast.error('Please select a scheduled time');
      return;
    }

    try {
      setLoading(true);

      if (data.payment_mode === 'credits') {
        console.log('💳 Deducting credit for user:', user.id);
        try {
          await deductCredit(user.id);
          console.log('✅ Credit deducted successfully');
        } catch (creditError) {
          console.error('❌ Failed to deduct credit:', creditError);
          toast.error('Failed to deduct credit. Please try again.');
          return;
        }
      }

      console.log('📝 Creating booking...');
      await createBooking({
        student_id: user.id,
        pickup_location: data.pickup_location,
        drop_location: data.drop_location,
        payment_mode: data.payment_mode,
        scheduled_time: data.booking_type === 'scheduled' ? data.scheduled_time || null : null,
        estimated_fare: null,
        distance_km: null,
        is_auto_generated: false,
      });

      console.log('✅ Booking created successfully');
      toast.success('Booking created successfully! Waiting for driver acceptance...');
      navigate('/student/dashboard');
    } catch (error) {
      console.error('Failed to create booking:', error);
      toast.error('Failed to create booking. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const MBU_LOCATION = 'Mohan Babu University (MBU), Tirupati';

  // Check if route is home-to-MBU or MBU-to-home
  const isHomeMBURoute = (pickup: string, drop: string): boolean => {
    const isMBUPickup = pickup.toLowerCase().includes('mohan babu university') || pickup.toLowerCase().includes('mbu');
    const isMBUDrop = drop.toLowerCase().includes('mohan babu university') || drop.toLowerCase().includes('mbu');
    
    // Check if either pickup or drop is home address
    const homeAddress = addresses.find(addr => addr.address_type === 'home');
    if (!homeAddress) return false;
    
    const isHomePickup = pickup === homeAddress.address_line;
    const isHomeDrop = drop === homeAddress.address_line;
    
    // Valid if: (Home → MBU) or (MBU → Home)
    return (isHomePickup && isMBUDrop) || (isMBUPickup && isHomeDrop);
  };

  // Watch pickup and drop locations to determine available payment modes
  const pickupLocation = form.watch('pickup_location');
  const dropLocation = form.watch('drop_location');
  const isHomeToMBU = pickupLocation && dropLocation ? isHomeMBURoute(pickupLocation, dropLocation) : false;

  return (
    <div className="min-h-screen relative">
      <VideoBackground theme="booking" overlayOpacity={0.7} />
      <div className="container mx-auto py-8 px-4 relative z-10">
      <div className="container py-8 max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">Book a Ride</CardTitle>
            <CardDescription>Fill in the details to book your auto-rickshaw</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="booking_type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Booking Type</FormLabel>
                      <FormControl>
                        <RadioGroup
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          className="grid grid-cols-2 gap-4"
                        >
                          <div>
                            <RadioGroupItem value="instant" id="instant" className="peer sr-only" />
                            <Label
                              htmlFor="instant"
                              className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
                            >
                              <Clock className="mb-3 h-6 w-6" />
                              <span className="font-medium">Instant</span>
                            </Label>
                          </div>
                          <div>
                            <RadioGroupItem value="scheduled" id="scheduled" className="peer sr-only" />
                            <Label
                              htmlFor="scheduled"
                              className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
                            >
                              <Calendar className="mb-3 h-6 w-6" />
                              <span className="font-medium">Scheduled</span>
                            </Label>
                          </div>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {bookingType === 'scheduled' && (
                  <FormField
                    control={form.control}
                    name="scheduled_time"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Scheduled Time</FormLabel>
                        <FormControl>
                          <Input type="datetime-local" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                <FormField
                  control={form.control}
                  name="pickup_location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Pickup Location</FormLabel>
                      <FormControl>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select pickup location" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value={MBU_LOCATION}>MBU Campus</SelectItem>
                            {addresses.map((addr) => (
                              <SelectItem key={addr.id} value={addr.address_line}>
                                {getAddressTypeDisplay(addr)} - {addr.address_line}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="drop_location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Drop Location</FormLabel>
                      <FormControl>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select drop location" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value={MBU_LOCATION}>MBU Campus</SelectItem>
                            {addresses.map((addr) => (
                              <SelectItem key={addr.id} value={addr.address_line}>
                                {getAddressTypeDisplay(addr)} - {addr.address_line}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="payment_mode"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Payment Mode</FormLabel>
                      {!isHomeToMBU && (pickupLocation && dropLocation) && (
                        <div className="text-sm text-amber-600 bg-amber-50 border border-amber-200 rounded-md p-2 mb-2">
                          ⚠️ Subscription and Credits are only available for Home ↔ MBU routes. Please use Cash for other routes.
                        </div>
                      )}
                      <FormControl>
                        <RadioGroup
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          className="grid grid-cols-3 gap-4"
                        >
                          <div>
                            <RadioGroupItem 
                              value="subscription" 
                              id="subscription" 
                              className="peer sr-only" 
                              disabled={!hasSubscription || !isHomeToMBU} 
                            />
                            <Label
                              htmlFor="subscription"
                              className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-card text-card-foreground p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer peer-disabled:cursor-not-allowed peer-disabled:opacity-50"
                            >
                              <CreditCard className="mb-3 h-6 w-6" />
                              <span className="font-medium text-sm">Subscription</span>
                              {!isHomeToMBU && <span className="text-xs text-muted-foreground mt-1">Home↔MBU only</span>}
                            </Label>
                          </div>
                          <div>
                            <RadioGroupItem 
                              value="credits" 
                              id="credits" 
                              className="peer sr-only" 
                              disabled={credits <= 0 || !isHomeToMBU} 
                            />
                            <Label
                              htmlFor="credits"
                              className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-card text-card-foreground p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer peer-disabled:cursor-not-allowed peer-disabled:opacity-50"
                            >
                              <CreditCard className="mb-3 h-6 w-6" />
                              <span className="font-medium text-sm">Credits ({credits})</span>
                              {!isHomeToMBU && <span className="text-xs text-muted-foreground mt-1">Home↔MBU only</span>}
                            </Label>
                          </div>
                          <div>
                            <RadioGroupItem value="cash" id="cash" className="peer sr-only" />
                            <Label
                              htmlFor="cash"
                              className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-card text-card-foreground p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
                            >
                              <CreditCard className="mb-3 h-6 w-6" />
                              <span className="font-medium text-sm">Cash</span>
                            </Label>
                          </div>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex gap-4">
                  <Button type="button" variant="outline" onClick={() => navigate('/student/dashboard')} className="flex-1">
                    Cancel
                  </Button>
                  <Button type="submit" disabled={loading} className="flex-1">
                    {loading ? 'Booking...' : 'Book Auto'}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
    </div>
  );
}
