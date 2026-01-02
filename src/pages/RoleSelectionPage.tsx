import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { updateProfile, createProfile } from '@/db/api';
import { GraduationCap, Car } from 'lucide-react';
import { toast } from 'sonner';

const studentSchema = z.object({
  full_name: z.string().min(2, 'Name must be at least 2 characters'),
  mbu_id: z.string().min(5, 'MBU ID is required'),
  phone: z.string().min(10, 'Valid phone number required'),
  emergency_contact: z.string().min(10, 'Emergency contact required'),
  gender: z.enum(['male', 'female', 'other'], {
    required_error: 'Please select your gender',
  }),
});

const driverSchema = z.object({
  full_name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().min(10, 'Valid phone number required'),
  vehicle_number: z.string().min(5, 'Vehicle number is required'),
});

export default function RoleSelectionPage() {
  const { user, profile, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [selectedRole, setSelectedRole] = useState<'student' | 'driver' | null>(null);

  // Redirect if profile already exists
  useEffect(() => {
    if (profile?.full_name) {
      console.log('Profile already exists, redirecting to dashboard');
      if (profile.role === 'student') {
        navigate('/student/dashboard', { replace: true });
      } else if (profile.role === 'driver') {
        navigate('/driver/dashboard', { replace: true });
      }
    }
  }, [profile, navigate]);

  const studentForm = useForm({
    resolver: zodResolver(studentSchema),
    defaultValues: {
      full_name: '',
      mbu_id: '',
      phone: '',
      emergency_contact: '',
      gender: undefined,
    },
  });

  const driverForm = useForm({
    resolver: zodResolver(driverSchema),
    defaultValues: {
      full_name: '',
      phone: '',
      vehicle_number: '',
    },
  });

  const onStudentSubmit = async (data: z.infer<typeof studentSchema>) => {
    if (!user) return;

    try {
      // Check if profile already exists
      if (profile?.id) {
        console.log('Profile exists, updating instead of creating');
        await updateProfile(user.id, {
          ...data,
          role: 'student',
          vehicle_number: null,
        });
      } else {
        console.log('Creating new profile');
        await createProfile({
          id: user.id,
          email: user.email || null,
          ...data,
          role: 'student',
          vehicle_number: null,
        });
      }
      await refreshProfile();
      toast.success('Profile saved successfully!');
      navigate('/student/dashboard');
    } catch (error) {
      console.error('Failed to save profile:', error);
      toast.error('Failed to save profile. Please try again.');
    }
  };

  const onDriverSubmit = async (data: z.infer<typeof driverSchema>) => {
    if (!user) return;

    try {
      // Check if profile already exists
      if (profile?.id) {
        console.log('Profile exists, updating instead of creating');
        await updateProfile(user.id, {
          ...data,
          role: 'driver',
          mbu_id: null,
          emergency_contact: null,
          gender: null,
        });
      } else {
        console.log('Creating new profile');
        await createProfile({
          id: user.id,
          email: user.email || null,
          ...data,
          role: 'driver',
          mbu_id: null,
          emergency_contact: null,
          gender: null,
        });
      }
      await refreshProfile();
      toast.success('Profile saved successfully!');
      navigate('/driver/dashboard');
    } catch (error) {
      console.error('Failed to save profile:', error);
      toast.error('Failed to save profile. Please try again.');
    }
  };

  if (!selectedRole) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 via-background to-accent/10 p-4">
        <div className="w-full max-w-4xl">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold mb-2">Welcome to MBU Auto Booking</h1>
            <p className="text-muted-foreground text-lg">Choose your role to get started</p>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <Card
              className="cursor-pointer hover:shadow-lg transition-all hover:border-primary"
              onClick={() => setSelectedRole('student')}
            >
              <CardHeader className="text-center space-y-4">
                <div className="mx-auto w-20 h-20 bg-primary rounded-full flex items-center justify-center">
                  <GraduationCap className="w-10 h-10 text-primary-foreground" />
                </div>
                <CardTitle className="text-2xl">I'm a Student</CardTitle>
                <CardDescription className="text-base">
                  Book auto-rickshaws for your daily commute to and from MBU
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>✓ Instant and scheduled bookings</li>
                  <li>✓ Subscription and credit plans</li>
                  <li>✓ Track your ride history</li>
                  <li>✓ Save multiple addresses</li>
                </ul>
              </CardContent>
            </Card>

            <Card
              className="cursor-pointer hover:shadow-lg transition-all hover:border-accent"
              onClick={() => setSelectedRole('driver')}
            >
              <CardHeader className="text-center space-y-4">
                <div className="mx-auto w-20 h-20 bg-accent rounded-full flex items-center justify-center">
                  <Car className="w-10 h-10 text-accent-foreground" />
                </div>
                <CardTitle className="text-2xl">I'm a Driver</CardTitle>
                <CardDescription className="text-base">
                  Accept ride requests and earn by serving MBU students
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>✓ Receive instant ride requests</li>
                  <li>✓ View pickup and drop locations</li>
                  <li>✓ Track your earnings</li>
                  <li>✓ Manage your availability</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  if (selectedRole === 'student') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 via-background to-accent/10 p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Complete Your Student Profile</CardTitle>
            <CardDescription>Fill in your details to start booking rides</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...studentForm}>
              <form onSubmit={studentForm.handleSubmit(onStudentSubmit)} className="space-y-4">
                <FormField
                  control={studentForm.control}
                  name="full_name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter your full name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={studentForm.control}
                  name="mbu_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>MBU ID</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter your MBU ID" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={studentForm.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone Number</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter your phone number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={studentForm.control}
                  name="gender"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Gender</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select your gender" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="male">Male</SelectItem>
                          <SelectItem value="female">Female</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={studentForm.control}
                  name="emergency_contact"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Emergency Contact</FormLabel>
                      <FormControl>
                        <Input placeholder="Parent/Guardian phone number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex gap-2">
                  <Button type="button" variant="outline" onClick={() => setSelectedRole(null)} className="flex-1">
                    Back
                  </Button>
                  <Button type="submit" className="flex-1">
                    Complete Profile
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 via-background to-accent/10 p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Complete Your Driver Profile</CardTitle>
          <CardDescription>Fill in your details to start accepting rides</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...driverForm}>
            <form onSubmit={driverForm.handleSubmit(onDriverSubmit)} className="space-y-4">
              <FormField
                control={driverForm.control}
                name="full_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter your full name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={driverForm.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone Number</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter your phone number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={driverForm.control}
                name="vehicle_number"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Vehicle Number</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter your auto-rickshaw number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={() => setSelectedRole(null)} className="flex-1">
                  Back
                </Button>
                <Button type="submit" className="flex-1">
                  Complete Profile
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
