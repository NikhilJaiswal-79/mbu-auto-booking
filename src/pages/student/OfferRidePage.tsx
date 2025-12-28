import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { createRide } from '@/db/api';
import { toast } from 'sonner';
import { Car, ArrowLeft } from 'lucide-react';

const offerRideSchema = z.object({
  vehicle_type: z.enum(['bike', 'car'], {
    required_error: 'Please select vehicle type',
  }),
  vehicle_number: z.string().min(3, 'Vehicle number is required'),
  pickup_location: z.enum(['home', 'mbu'], {
    required_error: 'Please select pickup location',
  }),
  drop_location: z.enum(['home', 'mbu'], {
    required_error: 'Please select drop location',
  }),
  departure_date: z.string().min(1, 'Departure date is required'),
  departure_time: z.string().min(1, 'Departure time is required'),
  total_seats: z.string().min(1, 'Number of seats is required'),
});

export default function OfferRidePage() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const form = useForm({
    resolver: zodResolver(offerRideSchema),
    defaultValues: {
      vehicle_type: undefined,
      vehicle_number: '',
      pickup_location: undefined,
      drop_location: undefined,
      departure_date: '',
      departure_time: '',
      total_seats: '',
    },
  });

  const onSubmit = async (data: z.infer<typeof offerRideSchema>) => {
    if (!user || !profile) {
      toast.error('Please complete your profile first');
      return;
    }

    if (!profile.gender) {
      toast.error('Please update your profile with gender information');
      navigate('/student/profile');
      return;
    }

    try {
      setLoading(true);
      await createRide({
        host_id: user.id,
        vehicle_type: data.vehicle_type,
        vehicle_number: data.vehicle_number,
        pickup_location: data.pickup_location,
        drop_location: data.drop_location,
        departure_date: data.departure_date,
        departure_time: data.departure_time,
        total_seats: parseInt(data.total_seats),
      });
      toast.success('Ride offered successfully!');
      navigate('/student/rides/my-rides');
    } catch (error) {
      console.error('Failed to create ride:', error);
      toast.error('Failed to offer ride');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-background to-green-50 dark:from-green-950/20 dark:via-background dark:to-green-950/20">
      <div className="container py-8 max-w-2xl">
        <Button
          variant="ghost"
          onClick={() => navigate('/student/dashboard')}
          className="mb-4"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Button>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center">
                <Car className="w-8 h-8 text-white" />
              </div>
              <div>
                <CardTitle className="text-2xl">Offer a Ride</CardTitle>
                <CardDescription>Share your ride with fellow students</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="vehicle_type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Vehicle Type</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select vehicle type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="bike">🏍️ Bike</SelectItem>
                          <SelectItem value="car">🚗 Car</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="vehicle_number"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Vehicle Number</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., AP 39 AB 1234" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="pickup_location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Pickup Location</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select pickup location" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="home">🏠 Home</SelectItem>
                          <SelectItem value="mbu">🎓 MBU</SelectItem>
                        </SelectContent>
                      </Select>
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
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select drop location" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="home">🏠 Home</SelectItem>
                          <SelectItem value="mbu">🎓 MBU</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="departure_date"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Departure Date</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="departure_time"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Departure Time</FormLabel>
                        <FormControl>
                          <Input type="time" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="total_seats"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Available Seats</FormLabel>
                      <FormControl>
                        <Input type="number" min="1" max="6" placeholder="Number of seats" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="pt-4">
                  <Button type="submit" disabled={loading} className="w-full bg-green-500 hover:bg-green-600">
                    {loading ? 'Creating...' : 'Offer Ride'}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
