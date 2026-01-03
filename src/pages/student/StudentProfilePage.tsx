import { useState, useEffect } from 'react';
import VideoBackground from '@/components/ui/VideoBackground';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { updateProfile } from '@/db/api';
import { toast } from 'sonner';
import { User } from 'lucide-react';

const studentProfileSchema = z.object({
  full_name: z.string().min(2, 'Name must be at least 2 characters'),
  mbu_id: z.string().min(5, 'MBU ID is required'),
  phone: z.string().min(10, 'Valid phone number required'),
  emergency_contact: z.string().min(10, 'Emergency contact required'),
});

export default function StudentProfilePage() {
  const { user, profile, refreshProfile } = useAuth();
  const [loading, setLoading] = useState(false);

  const form = useForm({
    resolver: zodResolver(studentProfileSchema),
    defaultValues: {
      full_name: profile?.full_name || '',
      mbu_id: profile?.mbu_id || '',
      phone: profile?.phone || '',
      emergency_contact: profile?.emergency_contact || '',
    },
  });

  useEffect(() => {
    if (profile) {
      form.reset({
        full_name: profile.full_name || '',
        mbu_id: profile.mbu_id || '',
        phone: profile.phone || '',
        emergency_contact: profile.emergency_contact || '',
      });
    }
  }, [profile]);

  const onSubmit = async (data: z.infer<typeof studentProfileSchema>) => {
    if (!user) return;

    try {
      setLoading(true);
      await updateProfile(user.id, data);
      await refreshProfile();
      toast.success('Profile updated successfully');
    } catch (error) {
      console.error('Failed to update profile:', error);
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative">
      <VideoBackground theme="profile" overlayOpacity={0.7} />
      <div className="container mx-auto py-8 px-4 relative z-10">
      <div className="container py-8 max-w-2xl">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center">
                <User className="w-8 h-8 text-primary-foreground" />
              </div>
              <div>
                <CardTitle className="text-2xl">Student Profile</CardTitle>
                <CardDescription>Manage your personal information</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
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
                  control={form.control}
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
                  control={form.control}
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
                  control={form.control}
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
                <div className="pt-4">
                  <Button type="submit" disabled={loading} className="w-full">
                    {loading ? 'Saving...' : 'Save Changes'}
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
