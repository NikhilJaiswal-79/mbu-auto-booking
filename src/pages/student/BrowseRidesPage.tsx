import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { getAvailableRides, createRideRequest } from '@/db/api';
import type { RideWithHost } from '@/types';
import { toast } from 'sonner';
import { Car, ArrowLeft, Users, MapPin, Calendar, User, RefreshCw } from 'lucide-react';
import { supabase } from '@/db/supabase';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';

export default function BrowseRidesPage() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [rides, setRides] = useState<RideWithHost[]>([]);
  const [loading, setLoading] = useState(false);
  const [requestLoading, setRequestLoading] = useState(false);
  const [selectedRide, setSelectedRide] = useState<RideWithHost | null>(null);
  const [lastCheckedTime, setLastCheckedTime] = useState<Date>(new Date());
  const [acceptedRideIds, setAcceptedRideIds] = useState<Set<string>>(new Set());

  const getLocationDisplay = (location: string) => {
    if (location === 'home') return '🏠 Home';
    if (location === 'mbu') return '🎓 MBU';
    return location;
  };

  useEffect(() => {
    loadAllRides();
    checkForNewConfirmations();
    
    // Check for confirmations every 5 seconds
    const interval = setInterval(checkForNewConfirmations, 5000);
    return () => clearInterval(interval);
  }, [user]);

  const checkForNewConfirmations = async () => {
    if (!user) return;
    
    try {
      const { data: recentlyAccepted, error } = await supabase
        .from('ride_requests')
        .select(`
          id,
          status,
          updated_at,
          pickup_location,
          drop_location,
          rides (
            id,
            pickup_location,
            drop_location,
            departure_date,
            profiles:host_id (
              full_name,
              mbu_id
            )
          )
        `)
        .eq('requester_id', user.id)
        .eq('status', 'accepted')
        .gte('updated_at', lastCheckedTime.toISOString())
        .order('updated_at', { ascending: false });

      if (error) {
        console.error('Error checking confirmations:', error);
        return;
      }

      if (recentlyAccepted && recentlyAccepted.length > 0) {
        // Show notification for each recently confirmed ride
        recentlyAccepted.forEach((request: any) => {
          const ride = request.rides;
          const hostName = ride.profiles?.full_name || ride.profiles?.mbu_id || 'Host';
          
          toast.success(
            `🎉 Your ride request has been confirmed by ${hostName}!`,
            {
              description: `${getLocationDisplay(ride.pickup_location)} → ${getLocationDisplay(ride.drop_location)} on ${new Date(ride.departure_date).toLocaleDateString()}`,
              duration: 8000,
            }
          );
        });
        
        // Update last checked time and reload accepted IDs
        setLastCheckedTime(new Date());
        await loadAcceptedRideIds();
      }
    } catch (error) {
      console.error('Error checking for confirmations:', error);
    }
  };

  const loadAllRides = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      // Get all available rides (both home->mbu and mbu->home)
      const homeMbuRides = await getAvailableRides('home', 'mbu');
      const mbuHomeRides = await getAvailableRides('mbu', 'home');
      
      // Combine and filter out user's own rides
      const allRides = [...homeMbuRides, ...mbuHomeRides].filter(
        ride => ride.host_id !== user.id
      );
      
      console.log('📊 Loaded all rides:', allRides);
      setRides(allRides);
      
      // Load accepted ride IDs for this user
      await loadAcceptedRideIds();
      
      if (allRides.length === 0) {
        toast.info('No rides available at the moment');
      }
    } catch (error) {
      console.error('❌ Error loading rides:', error);
      toast.error('Failed to load rides');
    } finally {
      setLoading(false);
    }
  };

  const loadAcceptedRideIds = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('ride_requests')
        .select('ride_id')
        .eq('requester_id', user.id)
        .eq('status', 'accepted');
      
      if (error) {
        console.error('Error loading accepted ride IDs:', error);
        return;
      }
      
      const acceptedIds = new Set(data?.map(req => req.ride_id) || []);
      setAcceptedRideIds(acceptedIds);
      console.log('✅ Loaded accepted ride IDs:', acceptedIds);
    } catch (error) {
      console.error('Error loading accepted ride IDs:', error);
    }
  };

  const handleRequestRide = async () => {
    if (!user || !selectedRide) return;

    try {
      setRequestLoading(true);
      await createRideRequest({
        ride_id: selectedRide.id,
        requester_id: user.id,
        pickup_location: selectedRide.pickup_location, // Use ride's pickup location
      });
      toast.success('Request sent! Waiting for host approval.');
      setSelectedRide(null);
      // Refresh to update the list
      await loadAllRides();
    } catch (error: any) {
      console.error('Failed to request ride:', error);
      if (error.message?.includes('duplicate')) {
        toast.error('You have already requested this ride');
      } else {
        toast.error('Failed to request ride');
      }
    } finally {
      setRequestLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open':
        return 'bg-green-500';
      case 'full':
        return 'bg-orange-500';
      default:
        return 'bg-gray-500';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-background to-green-50 dark:from-green-950/20 dark:via-background dark:to-green-950/20 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading available rides...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-background to-green-50 dark:from-green-950/20 dark:via-background dark:to-green-950/20">
      <div className="container py-8">
        <Button
          variant="ghost"
          onClick={() => navigate('/student/dashboard')}
          className="mb-4"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Button>

        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Browse Rides</h1>
            <p className="text-muted-foreground">Find rides shared by fellow students</p>
          </div>
          <Button onClick={loadAllRides} variant="outline" disabled={loading}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
        </div>

        {rides.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Car className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No rides available</h3>
              <p className="text-muted-foreground mb-4">
                No rides available at the moment. Be the first to offer a ride!
              </p>
              <Button onClick={() => navigate('/student/rides/offer')} className="bg-green-500 hover:bg-green-600">
                Offer a Ride
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {rides.map((ride) => (
              <Card key={ride.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
                        {ride.vehicle_type === 'car' ? '🚗' : '🏍️'}
                      </div>
                      <div>
                        <CardTitle className="text-xl">
                          {getLocationDisplay(ride.pickup_location)} → {getLocationDisplay(ride.drop_location)}
                        </CardTitle>
                        <CardDescription>
                          Hosted by {ride.host?.full_name || ride.host?.mbu_id || ride.host?.email || 'Unknown'}
                        </CardDescription>
                      </div>
                    </div>
                    <Badge className={getStatusColor(ride.status)}>
                      {ride.status === 'open' ? `${ride.available_seats} seats` : 'FULL'}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{new Date(ride.departure_date).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{ride.available_seats} / {ride.total_seats} seats</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Car className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{ride.vehicle_number}</span>
                    </div>
                  </div>

                  {acceptedRideIds.has(ride.id) ? (
                    <Badge className="bg-green-500 hover:bg-green-600 text-white px-4 py-2">
                      ✓ Confirmed
                    </Badge>
                  ) : (
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button
                          onClick={() => setSelectedRide(ride)}
                          disabled={ride.status === 'full'}
                          className="bg-green-500 hover:bg-green-600"
                        >
                          Request to Join
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Request to Join Ride</DialogTitle>
                          <DialogDescription>
                            Confirm you want to request to join this ride
                        </DialogDescription>
                      </DialogHeader>

                      <div className="space-y-4">
                        <div>
                          <h4 className="font-semibold mb-2">Ride Details</h4>
                          <div className="space-y-2 text-sm">
                            <div className="flex items-center gap-2">
                              <MapPin className="h-4 w-4 text-muted-foreground" />
                              <span>{selectedRide && getLocationDisplay(selectedRide.pickup_location)} → {selectedRide && getLocationDisplay(selectedRide.drop_location)}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <User className="h-4 w-4 text-muted-foreground" />
                              <span>Host: {selectedRide?.host?.full_name || selectedRide?.host?.mbu_id || 'Unknown'}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Calendar className="h-4 w-4 text-muted-foreground" />
                              <span>{selectedRide && new Date(selectedRide.departure_date).toLocaleDateString()}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <DialogFooter>
                        <Button
                          onClick={handleRequestRide}
                          disabled={requestLoading}
                          className="bg-green-500 hover:bg-green-600"
                        >
                          {requestLoading ? 'Sending Request...' : 'Confirm Request'}
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
