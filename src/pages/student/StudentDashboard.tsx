import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar, Clock, CreditCard, MapPin, History, User, Home, XCircle, CheckCircle, MessageCircle, Phone, Car, Brain } from 'lucide-react';
import { getStudentBookings, getActiveSubscription, getUserCredits, cancelBooking, completeBooking } from '@/db/api';
import type { BookingWithDetails, Subscription } from '@/types';
import { toast } from 'sonner';
import Chat from '@/components/Chat';
import { supabase } from '@/db/supabase';
import WeatherCard from '@/components/WeatherCard';
import VideoBackground from '@/components/ui/VideoBackground';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

export default function StudentDashboard() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState<BookingWithDetails[]>([]);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [credits, setCredits] = useState(0);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState<string | null>(null);
  const [completing, setCompleting] = useState<string | null>(null);
  const [chatBookingId, setChatBookingId] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !profile) return;
    if (profile.role !== 'student') {
      navigate('/driver/dashboard');
      return;
    }

    loadDashboardData();
    const interval = setInterval(loadDashboardData, 5000);
    return () => clearInterval(interval);
  }, [user, profile]);

  const loadDashboardData = async () => {
    if (!user) return;

    try {
      setLoading(false);
      const [bookingsData, subscriptionData, creditsData] = await Promise.all([
        getStudentBookings(user.id),
        getActiveSubscription(user.id),
        getUserCredits(user.id),
      ]);

      // Debug: Log the first booking to see structure
      if (bookingsData.length > 0) {
        console.log('=== BOOKING DATA DEBUG ===');
        console.log('Total bookings:', bookingsData.length);
        console.log('First booking:', JSON.stringify(bookingsData[0], null, 2));
        console.log('Booking status:', bookingsData[0].status);
        console.log('Driver object:', bookingsData[0].driver);
        console.log('Driver exists?:', !!bookingsData[0].driver);
        console.log('Driver type:', typeof bookingsData[0].driver);
        console.log('Is driver array?:', Array.isArray(bookingsData[0].driver));
        if (bookingsData[0].driver) {
          console.log('Driver phone:', bookingsData[0].driver.phone);
          console.log('Driver full_name:', bookingsData[0].driver.full_name);
        }
        
        // Check confirmed bookings
        const confirmedBookings = bookingsData.filter(b => b.status === 'confirmed' || b.status === 'in_progress');
        console.log('Confirmed/In-progress bookings:', confirmedBookings.length);
        if (confirmedBookings.length > 0) {
          console.log('First confirmed booking:', JSON.stringify(confirmedBookings[0], null, 2));
        }
        console.log('=========================');
      }

      setBookings(bookingsData.slice(0, 5));
      setSubscription(subscriptionData);
      setCredits(creditsData);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
      if (loading) {
        toast.error('Failed to load dashboard data');
      }
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    if (!user) return;

    try {
      setCancelling(bookingId);
      const result = await cancelBooking(bookingId, user.id);

      if (result) {
        toast.success('Booking cancelled successfully');
        loadDashboardData();
      } else {
        toast.error('Cannot cancel this booking. It may already be in progress or completed.');
      }
    } catch (error) {
      console.error('Failed to cancel booking:', error);
      toast.error('Failed to cancel booking');
    } finally {
      setCancelling(null);
    }
  };

  const handleCompleteBooking = async (bookingId: string) => {
    if (!user) return;

    try {
      setCompleting(bookingId);
      const result = await completeBooking(bookingId, user.id);

      if (result) {
        toast.success('Ride completed successfully!');
        loadDashboardData();
      } else {
        toast.error('Cannot complete this booking. Please check the status.');
      }
    } catch (error) {
      console.error('Failed to complete booking:', error);
      toast.error('Failed to complete booking');
    } finally {
      setCompleting(null);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-500';
      case 'confirmed':
        return 'bg-blue-500';
      case 'in_progress':
        return 'bg-green-500';
      case 'completed':
        return 'bg-gray-500';
      case 'cancelled':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative">
      <VideoBackground theme="dashboard" overlayOpacity={0.7} />
      <div className="container py-8 space-y-8 relative z-10">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold">Welcome, {profile?.full_name}!</h1>
            <p className="text-muted-foreground">Manage your bookings and account</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
            <Button size="lg" onClick={() => navigate('/student/book')} className="w-full sm:w-auto">
              <MapPin className="mr-2 h-5 w-5" />
              Book a Ride
            </Button>
            <Button size="lg" variant="outline" onClick={() => navigate('/student/timetable')} className="w-full sm:w-auto">
              <Calendar className="mr-2 h-5 w-5" />
              Timetable
            </Button>
          </div>
        </div>

        {/* Weather Card */}
        <WeatherCard />

        <div className="grid gap-6 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Subscription</CardTitle>
              <CreditCard className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {subscription ? (
                <div>
                  <div className="text-2xl font-bold">{subscription.plan_name}</div>
                  <p className="text-xs text-muted-foreground">
                    Valid until {new Date(subscription.end_date).toLocaleDateString()}
                  </p>
                </div>
              ) : (
                <div>
                  <div className="text-2xl font-bold">No Plan</div>
                  <Button variant="link" className="p-0 h-auto" onClick={() => navigate('/student/subscription')}>
                    Subscribe now
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Available Credits</CardTitle>
              <CreditCard className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{credits} Credits</div>
              <Button variant="link" className="p-0 h-auto" onClick={() => navigate('/student/credits')}>
                Purchase more
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Rides</CardTitle>
              <History className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{bookings.length}</div>
              <Button variant="link" className="p-0 h-auto" onClick={() => navigate('/student/history')}>
                View history
              </Button>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Manage your account and bookings</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Button variant="outline" className="h-24 flex-col" onClick={() => navigate('/student/book')}>
                <Calendar className="h-6 w-6 mb-2" />
                <span>Book Now</span>
              </Button>
              <Button variant="outline" className="h-24 flex-col" onClick={() => navigate('/student/addresses')}>
                <Home className="h-6 w-6 mb-2" />
                <span>Manage Addresses</span>
              </Button>
              <Button variant="outline" className="h-24 flex-col" onClick={() => navigate('/student/history')}>
                <History className="h-6 w-6 mb-2" />
                <span>Ride History</span>
              </Button>
              <Button variant="outline" className="h-24 flex-col" onClick={() => navigate('/student/profile')}>
                <User className="h-6 w-6 mb-2" />
                <span>My Profile</span>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Ride Sharing Section */}
        <Card className="border-green-200 dark:border-green-800">
          <CardHeader className="bg-green-50 dark:bg-green-950/20">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
                <Car className="h-6 w-6 text-white" />
              </div>
              <div>
                <CardTitle className="text-green-700 dark:text-green-400">Ride Sharing</CardTitle>
                <CardDescription>Share rides with fellow students and save money</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid gap-4 md:grid-cols-3">
              <Button
                variant="outline"
                className="h-32 flex-col border-green-200 hover:bg-green-50 dark:border-green-800 dark:hover:bg-green-950/20"
                onClick={() => navigate('/student/rides/offer')}
              >
                <Car className="h-8 w-8 mb-2 text-green-600 dark:text-green-400" />
                <span className="font-semibold">Offer a Ride</span>
                <span className="text-xs text-muted-foreground">Share your vehicle</span>
              </Button>
              <Button
                variant="outline"
                className="h-32 flex-col border-green-200 hover:bg-green-50 dark:border-green-800 dark:hover:bg-green-950/20"
                onClick={() => navigate('/student/rides/browse')}
              >
                <MapPin className="h-8 w-8 mb-2 text-green-600 dark:text-green-400" />
                <span className="font-semibold">Find a Ride</span>
                <span className="text-xs text-muted-foreground">Browse available rides</span>
              </Button>
              <Button
                variant="outline"
                className="h-32 flex-col border-green-200 hover:bg-green-50 dark:border-green-800 dark:hover:bg-green-950/20"
                onClick={() => navigate('/student/rides/my-rides')}
              >
                <History className="h-8 w-8 mb-2 text-green-600 dark:text-green-400" />
                <span className="font-semibold">My Rides</span>
                <span className="text-xs text-muted-foreground">Manage your rides</span>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* In-Journey Quiz Section */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Brain className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              <div>
                <CardTitle className="text-purple-700 dark:text-purple-400">In-Journey Quiz</CardTitle>
                <CardDescription>Test your coding knowledge during rides</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Button
              variant="outline"
              className="w-full h-32 flex-col border-purple-200 hover:bg-purple-50 dark:border-purple-800 dark:hover:bg-purple-950/20"
              onClick={() => navigate('/student/quiz')}
            >
              <Brain className="h-8 w-8 mb-2 text-purple-600 dark:text-purple-400" />
              <span className="font-semibold">Start Quiz</span>
              <span className="text-xs text-muted-foreground">Learn while you travel</span>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Bookings</CardTitle>
            <CardDescription>Your latest ride requests</CardDescription>
          </CardHeader>
          <CardContent>
            {bookings.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <p>No bookings yet</p>
                <Button variant="link" onClick={() => navigate('/student/book')}>
                  Book your first ride
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {bookings.map((booking) => (
                  <div key={booking.id} className="border rounded-lg overflow-hidden">
                    {/* Booking Header */}
                    <div className="flex items-center justify-between p-4 bg-muted/50">
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">{booking.pickup_location}</span>
                          <span className="text-muted-foreground">→</span>
                          <span className="font-medium">{booking.drop_location}</span>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {new Date(booking.created_at).toLocaleString()}
                          </span>
                        </div>
                      </div>
                      <Badge className={getStatusColor(booking.status)}>
                        {booking.status.replace('_', ' ')}
                      </Badge>
                    </div>

                    {/* Debug Info */}
                    {!booking.driver && booking.driver_id && (
                      <div className="p-2 bg-yellow-100 dark:bg-yellow-900/20 text-xs">
                        Debug: driver=null, status={booking.status}, driver_id={booking.driver_id}
                      </div>
                    )}

                    {/* Driver Info (Pending - No Contact) */}
                    {booking.status === 'pending' && (
                      <div className="p-4 bg-muted/30 border-t border-b">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <User className="h-4 w-4" />
                          <span>Waiting for driver to accept...</span>
                        </div>
                      </div>
                    )}

                    {/* Driver Info for Confirmed/In Progress/Completed */}
                    {booking.driver && (booking.status === 'confirmed' || booking.status === 'in_progress' || booking.status === 'completed') && (
                      <div className="p-4 bg-primary/5 border-t border-b">
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-primary" />
                          <span className="font-semibold">Driver: {booking.driver.full_name || 'N/A'}</span>
                          {booking.driver.vehicle_number && (
                            <span className="text-sm text-muted-foreground">• Vehicle: {booking.driver.vehicle_number}</span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Action Buttons with Phone and Chat */}
                    <div className="p-4 flex items-center justify-between gap-2">
                      {/* Left side: Phone and Chat buttons (only for confirmed/in_progress) */}
                      {booking.driver && (booking.status === 'confirmed' || booking.status === 'in_progress') && (
                        <div className="flex items-center gap-2">
                          {booking.driver.phone && (
                            <Button
                              variant="outline"
                              size="sm"
                              asChild
                            >
                              <a href={`tel:${booking.driver.phone}`} className="gap-2">
                                <Phone className="h-4 w-4" />
                                {booking.driver.phone}
                              </a>
                            </Button>
                          )}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              console.log(`Opening chat for booking ${booking.id}`);
                              setChatBookingId(booking.id);
                            }}
                            className="gap-2"
                          >
                            <MessageCircle className="h-4 w-4" />
                            Chat
                          </Button>
                        </div>
                      )}

                      {/* Right side: Complete Ride and Cancel buttons */}
                      <div className="flex items-center gap-2 ml-auto">
                        {(booking.status === 'confirmed' || booking.status === 'in_progress') && (
                          <>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  variant="default"
                                  size="sm"
                                  disabled={completing === booking.id}
                                >
                                  <CheckCircle className="h-4 w-4 mr-1" />
                                  {completing === booking.id ? 'Completing...' : 'Complete Ride'}
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Complete Ride?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Have you reached your destination? Click confirm to mark this ride as completed.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Not yet</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleCompleteBooking(booking.id)}>
                                    Yes, complete ride
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </>
                        )}
                        {(booking.status === 'pending' || booking.status === 'confirmed') && (
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="outline"
                                size="sm"
                                disabled={cancelling === booking.id}
                              >
                                <XCircle className="h-4 w-4 mr-1" />
                                {cancelling === booking.id ? 'Cancelling...' : 'Cancel'}
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Cancel Booking?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to cancel this booking? This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>No, keep it</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleCancelBooking(booking.id)}>
                                  Yes, cancel booking
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Chat Component */}
      {chatBookingId && (() => {
        const booking = bookings.find(b => b.id === chatBookingId);
        if (!booking || !booking.driver || !user) return null;
        
        return (
          <Chat
            bookingId={chatBookingId}
            currentUserId={user.id}
            currentUserRole="student"
            otherUserName={booking.driver.full_name || 'Driver'}
            otherUserPhone={booking.driver.phone || ''}
            onClose={() => setChatBookingId(null)}
          />
        );
      })()}
    </div>
  );
}
