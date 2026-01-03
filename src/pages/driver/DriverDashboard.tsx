import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { getPendingBookings, getDriverBookings, acceptBooking } from '@/db/api';
import type { BookingWithDetails } from '@/types';
import { toast } from 'sonner';
import { MapPin, Clock, CreditCard, CheckCircle, XCircle, History, RefreshCw, MessageCircle, Phone, User } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import Chat from '@/components/Chat';
import VideoBackground from '@/components/ui/VideoBackground';

export default function DriverDashboard() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [pendingBookings, setPendingBookings] = useState<BookingWithDetails[]>([]);
  const [myBookings, setMyBookings] = useState<BookingWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [accepting, setAccepting] = useState<string | null>(null);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());
  const [chatBookingId, setChatBookingId] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !profile) return;
    if (profile.role !== 'driver') {
      navigate('/student/dashboard');
      return;
    }

    loadDashboardData();
    const interval = setInterval(() => {
      loadDashboardData(true);
    }, 5000);
    return () => clearInterval(interval);
  }, [user, profile]);

  const loadDashboardData = async (isAutoRefresh = false) => {
    if (!user) return;

    try {
      if (isAutoRefresh) {
        setRefreshing(true);
      }

      const [pending, myRides] = await Promise.all([
        getPendingBookings(),
        getDriverBookings(user.id),
      ]);

      // Check for new bookings
      if (isAutoRefresh && pending.length > pendingBookings.length) {
        const newBookingsCount = pending.length - pendingBookings.length;
        toast.success(`${newBookingsCount} new ride request${newBookingsCount > 1 ? 's' : ''} available!`, {
          duration: 5000,
        });
      }

      // Debug: Log driver bookings
      if (myRides.length > 0) {
        console.log('=== DRIVER BOOKING DATA DEBUG ===');
        console.log('Total driver bookings:', myRides.length);
        console.log('First booking:', JSON.stringify(myRides[0], null, 2));
        
        const confirmedBookings = myRides.filter(b => b.status === 'confirmed' || b.status === 'in_progress');
        console.log('Confirmed/In-progress bookings:', confirmedBookings.length);
        if (confirmedBookings.length > 0) {
          console.log('First confirmed booking:', JSON.stringify(confirmedBookings[0], null, 2));
        }
        console.log('=================================');
      }

      setPendingBookings(pending);
      setMyBookings(myRides.slice(0, 5));
      setLastRefresh(new Date());
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
      if (!isAutoRefresh) {
        toast.error('Failed to load dashboard data');
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleAcceptBooking = async (bookingId: string) => {
    if (!user) return;

    try {
      setAccepting(bookingId);
      const result = await acceptBooking(bookingId, user.id);

      if (result) {
        toast.success('Booking accepted! Please arrive within 30 seconds.');
        loadDashboardData();
      } else {
        toast.error('This booking was just accepted by another driver. Refreshing...', {
          description: 'The booking is no longer available. Please check for new requests.',
        });
        // Refresh immediately to remove the accepted booking
        setTimeout(() => loadDashboardData(), 1000);
      }
    } catch (error) {
      console.error('Failed to accept booking:', error);
      toast.error('Failed to accept booking', {
        description: 'Please try again or refresh the page.',
      });
    } finally {
      setAccepting(null);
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
      <VideoBackground theme="driver" overlayOpacity={0.7} />
      <div className="container py-8 space-y-8 relative z-10">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold">Driver Dashboard</h1>
            <p className="text-muted-foreground">Welcome, {profile?.full_name}!</p>
          </div>
          <div className="flex gap-2 items-center">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => loadDashboardData()}
              disabled={refreshing}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
              {refreshing ? 'Refreshing...' : 'Refresh'}
            </Button>
            <Button variant="outline" onClick={() => navigate('/driver/history')}>
              <History className="mr-2 h-4 w-4" />
              Ride History
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <RefreshCw className={`h-3 w-3 ${refreshing ? 'animate-spin' : ''}`} />
          <span>
            {refreshing ? 'Checking for new requests...' : `Last updated: ${lastRefresh.toLocaleTimeString()}`}
          </span>
          <Badge variant="outline" className="ml-2">Auto-refresh: 5s</Badge>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Requests</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{pendingBookings.length}</div>
              <p className="text-xs text-muted-foreground">Available to accept</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Rides</CardTitle>
              <History className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{myBookings.filter(b => b.status === 'completed').length}</div>
              <p className="text-xs text-muted-foreground">Completed rides</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Vehicle</CardTitle>
              <CreditCard className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{profile?.vehicle_number}</div>
              <p className="text-xs text-muted-foreground">Auto-rickshaw</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Incoming Ride Requests</CardTitle>
            <CardDescription>Accept rides to start earning</CardDescription>
          </CardHeader>
          <CardContent>
            {pendingBookings.length === 0 ? (
              <Alert>
                <AlertDescription>
                  No pending ride requests at the moment. New requests will appear here automatically.
                </AlertDescription>
              </Alert>
            ) : (
              <div className="space-y-4">
                {pendingBookings.map((booking) => (
                  <Card key={booking.id} className="border-2 border-accent/50">
                    <CardContent className="pt-6">
                      <div className="space-y-4">
                        <div className="flex items-start justify-between">
                          <div className="space-y-2 flex-1">
                            <div className="flex items-center gap-2">
                              <MapPin className="h-4 w-4 text-primary" />
                              <span className="font-medium">Pickup:</span>
                              <span>{booking.pickup_location}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <MapPin className="h-4 w-4 text-accent" />
                              <span className="font-medium">Drop:</span>
                              <span>{booking.drop_location}</span>
                            </div>
                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {new Date(booking.created_at).toLocaleString()}
                              </span>
                              <span className="flex items-center gap-1">
                                <CreditCard className="h-3 w-3" />
                                {booking.payment_mode}
                              </span>
                            </div>
                            {booking.student && (
                              <div className="text-sm">
                                <span className="font-medium">Student:</span> {booking.student.full_name}
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            onClick={() => handleAcceptBooking(booking.id)}
                            disabled={accepting === booking.id}
                            className="flex-1"
                          >
                            <CheckCircle className="mr-2 h-4 w-4" />
                            {accepting === booking.id ? 'Accepting...' : 'Accept Ride'}
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Rides</CardTitle>
            <CardDescription>Your accepted and completed rides</CardDescription>
          </CardHeader>
          <CardContent>
            {myBookings.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <p>No rides yet. Accept requests above to get started!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {myBookings.map((booking) => (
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

                    {/* Student Info & Contact (Show from confirmed until completed) */}
                    {booking.student && (booking.status === 'confirmed' || booking.status === 'in_progress' || booking.status === 'completed') ? (
                      <div className="p-4 bg-primary/5 border-t border-b">
                        <div className="flex items-center justify-between">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <User className="h-4 w-4 text-primary" />
                              <span className="font-semibold">Student: {booking.student.full_name || 'N/A'}</span>
                            </div>
                            {booking.student.phone ? (
                              <div className="flex items-center gap-2">
                                <Phone className="h-4 w-4 text-primary" />
                                <a
                                  href={`tel:${booking.student.phone}`}
                                  className="text-primary hover:underline font-medium"
                                >
                                  📞 {booking.student.phone}
                                </a>
                              </div>
                            ) : (
                              <div className="text-sm text-muted-foreground">No phone number</div>
                            )}
                          </div>
                          <Button
                            variant="default"
                            size="sm"
                            onClick={() => {
                              console.log(`Opening chat for booking ${booking.id}`);
                              setChatBookingId(booking.id);
                            }}
                            className="gap-2"
                          >
                            <MessageCircle className="h-4 w-4" />
                            Chat with Student
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="p-2 bg-yellow-100 dark:bg-yellow-900/20 text-xs">
                        Debug: student={booking.student ? 'exists' : 'null'}, status={booking.status}, student_id={booking.student_id || 'null'}
                      </div>
                    )}

                    {/* Student Info (Other statuses) */}
                    {booking.student && booking.status !== 'confirmed' && booking.status !== 'in_progress' && (
                      <div className="p-4 bg-muted/30 border-t border-b">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <User className="h-4 w-4" />
                          <span>Student: {booking.student.full_name}</span>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

      {/* Chat Component */}
      {chatBookingId && (() => {
        const booking = myBookings.find(b => b.id === chatBookingId);
        if (!booking || !booking.student || !user) return null;
        
        return (
          <Chat
            bookingId={chatBookingId}
            currentUserId={user.id}
            currentUserRole="driver"
            otherUserName={booking.student.full_name || 'Student'}
            otherUserPhone={booking.student.phone || ''}
            onClose={() => setChatBookingId(null)}
          />
        );
      })()}
      </div>
    </div>
  );
}
