import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { getMyHostedRides, getMyPassengerRides, getRideRequests, getRideParticipants, getRideRequestCounts, acceptRideRequest, acceptMatchingRideRequest, rejectRideRequest, completeRide, cancelRide, getMatchingRideRequests, getMyRideHistory, getMyPassengerRideHistory, getMyRideRequests, cancelRideRequest } from '@/db/api';
import type { Ride, RideWithHost, RideRequestWithDetails, RideParticipationWithDetails } from '@/types';
import { toast } from 'sonner';
import { Car, ArrowLeft, Users, MapPin, Clock, User, CheckCircle, XCircle, Search, History } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { supabase } from '@/db/supabase';

export default function MyRidesPage() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [rides, setRides] = useState<Ride[]>([]);
  const [passengerRides, setPassengerRides] = useState<RideWithHost[]>([]);
  const [historyRides, setHistoryRides] = useState<Ride[]>([]);
  const [passengerHistoryRides, setPassengerHistoryRides] = useState<RideWithHost[]>([]);
  const [myPendingRequests, setMyPendingRequests] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'hosted' | 'passenger' | 'pending' | 'history'>('hosted');
  const [rideRequestCounts, setRideRequestCounts] = useState<Record<string, number>>({});
  const [selectedRide, setSelectedRide] = useState<Ride | null>(null);
  const [requests, setRequests] = useState<RideRequestWithDetails[]>([]);
  const [participants, setParticipants] = useState<RideParticipationWithDetails[]>([]);
  const [matchingRequests, setMatchingRequests] = useState<RideRequestWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [dialogLoading, setDialogLoading] = useState(false);

  const getLocationDisplay = (location: string) => {
    if (location === 'home') return '🏠 Home';
    if (location === 'mbu') return '🎓 MBU';
    return location;
  };

  const formatTime = (time: string) => {
    if (!time) return '';
    // If time is in HH:MM:SS format, extract HH:MM
    if (time.includes(':')) {
      const parts = time.split(':');
      return `${parts[0]}:${parts[1]}`;
    }
    return time;
  };

  useEffect(() => {
    loadRides();
  }, [user]);

  const loadRides = async () => {
    if (!user) return;

    try {
      setLoading(true);
      const [hosted, passenger, history, passengerHistory, pendingRequests] = await Promise.all([
        getMyHostedRides(user.id),
        getMyPassengerRides(user.id),
        getMyRideHistory(user.id),
        getMyPassengerRideHistory(user.id),
        getMyRideRequests(user.id)
      ]);
      
      console.log('🚗 Loaded hosted rides:', hosted);
      console.log('🚗 Loaded passenger rides:', passenger);
      console.log('📜 Loaded ride history:', history);
      console.log('📜 Loaded passenger history:', passengerHistory);
      console.log('⏳ Loaded pending requests:', pendingRequests);
      
      setRides(hosted);
      setPassengerRides(passenger);
      setHistoryRides(history);
      setPassengerHistoryRides(passengerHistory);
      
      // Filter only pending requests
      const pending = pendingRequests.filter((req: any) => req.status === 'pending');
      setMyPendingRequests(pending);
      console.log('⏳ Filtered pending requests:', pending);
      
      // Load request counts for all hosted rides in one query
      const rideIds = hosted.map(ride => ride.id);
      console.log('📊 Loading request counts for ride IDs:', rideIds);
      const counts = await getRideRequestCounts(rideIds);
      console.log('📊 Received counts:', counts);
      setRideRequestCounts(counts);

      // Check for recently confirmed rides and notify the user
      await checkForNewConfirmations();
    } catch (error) {
      console.error('Failed to load rides:', error);
      toast.error('Failed to load rides');
    } finally {
      setLoading(false);
    }
  };

  const checkForNewConfirmations = async () => {
    if (!user) return;

    try {
      // Check for ride requests that were recently accepted (within last 5 minutes)
      const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();
      
      const { data: recentlyAccepted, error } = await supabase
        .from('ride_requests')
        .select(`
          *,
          rides!inner(
            pickup_location,
            drop_location,
            departure_date,
            departure_time,
            vehicle_number,
            host_id,
            profiles!rides_host_id_fkey(full_name, mbu_id)
          )
        `)
        .eq('requester_id', user.id)
        .eq('status', 'accepted')
        .gte('updated_at', fiveMinutesAgo);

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
              description: `${getLocationDisplay(ride.pickup_location)} → ${getLocationDisplay(ride.drop_location)} on ${new Date(ride.departure_date).toLocaleDateString()} at ${formatTime(ride.departure_time)}`,
              duration: 8000,
            }
          );
        });
      }
    } catch (error) {
      console.error('Error checking for confirmations:', error);
    }
  };

  const loadRideDetails = async (ride: Ride) => {
    try {
      console.log('🔍 ===== LOAD RIDE DETAILS START =====');
      console.log('🔍 Ride ID:', ride.id);
      console.log('🔍 Ride vehicle:', ride.vehicle_number);
      console.log('🔍 Current user ID:', user?.id);
      console.log('🔍 Ride host ID:', ride.host_id);
      console.log('🔍 Is user the host?:', user?.id === ride.host_id);
      
      setDialogLoading(true);
      setSelectedRide(ride);
      
      // Test direct query
      console.log('🧪 Testing direct Supabase query...');
      const { data: testData, error: testError } = await supabase
        .from('ride_requests')
        .select('*')
        .eq('ride_id', ride.id)
        .eq('status', 'pending');
      console.log('🧪 Test query result:', testData);
      console.log('🧪 Test query error:', testError);
      
      const [requestsData, participantsData, matchingRequestsData] = await Promise.all([
        getRideRequests(ride.id),
        getRideParticipants(ride.id),
        getMatchingRideRequests(ride.pickup_location, ride.drop_location),
      ]);
      
      console.log('🔍 Load Ride Details for ride:', ride.id);
      console.log('📋 Requests data (pending):', requestsData);
      console.log('📋 Requests count:', requestsData.length);
      console.log('👥 Participants data:', participantsData);
      console.log('👥 Participants count:', participantsData.length);
      console.log('🔎 Matching requests data:', matchingRequestsData);
      console.log('🔎 Matching requests count:', matchingRequestsData.length);
      
      setRequests(requestsData);
      console.log('✅ Set requests state with', requestsData.length, 'items');
      
      setParticipants(participantsData);
      console.log('✅ Set participants state with', participantsData.length, 'items');
      
      // Filter out requests that are already for this specific ride
      const otherMatchingRequests = matchingRequestsData.filter(req => req.ride_id !== ride.id);
      setMatchingRequests(otherMatchingRequests);
      console.log('✅ Set matching requests state with', otherMatchingRequests.length, 'items');
      
      console.log('🔍 ===== LOAD RIDE DETAILS END =====');
    } catch (error) {
      console.error('Failed to load ride details:', error);
      toast.error('Failed to load ride details');
    } finally {
      setDialogLoading(false);
    }
  };

  const handleAcceptRequest = async (requestId: string, rideId: string, requesterId: string) => {
    try {
      setActionLoading(true);
      await acceptRideRequest(requestId, rideId, requesterId);
      toast.success('Request accepted!');
      await loadRides();
      if (selectedRide) {
        await loadRideDetails(selectedRide);
      }
    } catch (error) {
      console.error('Failed to accept request:', error);
      toast.error('Failed to accept request');
    } finally {
      setActionLoading(false);
    }
  };

  const handleAcceptMatchingRequest = async (requestId: string, requesterId: string) => {
    if (!selectedRide) return;
    
    try {
      setActionLoading(true);
      await acceptMatchingRideRequest(requestId, selectedRide.id, requesterId);
      toast.success('Student invited to your ride!');
      await loadRides();
      await loadRideDetails(selectedRide);
    } catch (error) {
      console.error('Failed to accept matching request:', error);
      toast.error('Failed to invite student');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectRequest = async (requestId: string) => {
    try {
      setActionLoading(true);
      await rejectRideRequest(requestId);
      toast.success('Request rejected');
      await loadRides();
      if (selectedRide) {
        await loadRideDetails(selectedRide);
      }
    } catch (error) {
      console.error('Failed to reject request:', error);
      toast.error('Failed to reject request');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCompleteRide = async (rideId: string) => {
    try {
      setActionLoading(true);
      await completeRide(rideId);
      toast.success('Ride completed!');
      await loadRides();
    } catch (error) {
      console.error('Failed to complete ride:', error);
      toast.error('Failed to complete ride');
    } finally {
      setActionLoading(false);
    }
  };

  const completeRideHandler = handleCompleteRide; // Alias for passenger tab

  const handleCancelRide = async (rideId: string) => {
    try {
      setActionLoading(true);
      await cancelRide(rideId);
      toast.success('Ride cancelled');
      await loadRides();
    } catch (error) {
      console.error('Failed to cancel ride:', error);
      toast.error('Failed to cancel ride');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancelRequest = async (requestId: string) => {
    try {
      setActionLoading(true);
      await cancelRideRequest(requestId);
      toast.success('Request cancelled');
      await loadRides();
    } catch (error) {
      console.error('Failed to cancel request:', error);
      toast.error('Failed to cancel request');
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open':
        return 'bg-green-500';
      case 'full':
        return 'bg-orange-500';
      case 'completed':
        return 'bg-blue-500';
      case 'cancelled':
        return 'bg-gray-500';
      default:
        return 'bg-gray-500';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-background to-green-50 dark:from-green-950/20 dark:via-background dark:to-green-950/20 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading your rides...</p>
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

        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold">My Rides</h1>
            <p className="text-muted-foreground">Manage your offered rides and requests</p>
          </div>
          <Button onClick={() => navigate('/student/rides/offer')} className="bg-green-500 hover:bg-green-600">
            <Car className="mr-2 h-4 w-4" />
            Offer New Ride
          </Button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 flex-wrap">
          <Button
            variant={activeTab === 'hosted' ? 'default' : 'outline'}
            onClick={() => setActiveTab('hosted')}
            className={activeTab === 'hosted' ? 'bg-green-500 hover:bg-green-600' : ''}
          >
            <Car className="mr-2 h-4 w-4" />
            My Offered Rides ({rides.length})
          </Button>
          <Button
            variant={activeTab === 'passenger' ? 'default' : 'outline'}
            onClick={() => setActiveTab('passenger')}
            className={activeTab === 'passenger' ? 'bg-green-500 hover:bg-green-600' : ''}
          >
            <Users className="mr-2 h-4 w-4" />
            Rides I Joined ({passengerRides.length})
          </Button>
          <Button
            variant={activeTab === 'pending' ? 'default' : 'outline'}
            onClick={() => setActiveTab('pending')}
            className={activeTab === 'pending' ? 'bg-green-500 hover:bg-green-600' : ''}
          >
            <Clock className="mr-2 h-4 w-4" />
            Pending Requests ({myPendingRequests.length})
          </Button>
          <Button
            variant={activeTab === 'history' ? 'default' : 'outline'}
            onClick={() => setActiveTab('history')}
            className={activeTab === 'history' ? 'bg-green-500 hover:bg-green-600' : ''}
          >
            <History className="mr-2 h-4 w-4" />
            History ({historyRides.length + passengerHistoryRides.length})
          </Button>
        </div>

        {/* Hosted Rides Tab */}
        {activeTab === 'hosted' && (
          <>
            {rides.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Car className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No rides yet</h3>
              <p className="text-muted-foreground mb-4">Start sharing rides with fellow students</p>
              <Button onClick={() => navigate('/student/rides/offer')} className="bg-green-500 hover:bg-green-600">
                Offer Your First Ride
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {rides.map((ride) => (
              <Card key={`hosted-${ride.id}`}>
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
                        <CardDescription>{ride.vehicle_number}</CardDescription>
                      </div>
                    </div>
                    <Badge className={getStatusColor(ride.status)}>
                      {ride.status.toUpperCase()}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{ride.available_seats} / {ride.total_seats} seats</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Car className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm capitalize">{ride.vehicle_type}</span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            console.log('🔘 Button clicked for ride:', ride.id);
                            console.log('🔘 Current count for this ride:', rideRequestCounts[ride.id]);
                            console.log('🔘 All counts:', rideRequestCounts);
                            loadRideDetails(ride);
                          }}
                        >
                          <Users className="mr-2 h-4 w-4" />
                          View Acceptances{rideRequestCounts[ride.id] > 0 ? ` (${rideRequestCounts[ride.id]} pending)` : ''}
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                        <DialogHeader>
                          <DialogTitle>Ride Acceptances & Passengers</DialogTitle>
                          <DialogDescription>
                            Manage acceptances for your ride
                          </DialogDescription>
                        </DialogHeader>

                        {(() => {
                          console.log('🎨 DIALOG RENDER - dialogLoading:', dialogLoading);
                          console.log('🎨 DIALOG RENDER - requests.length:', requests.length);
                          console.log('🎨 DIALOG RENDER - participants.length:', participants.length);
                          console.log('🎨 DIALOG RENDER - matchingRequests.length:', matchingRequests.length);
                          return null;
                        })()}

                        {dialogLoading ? (
                          <div className="flex items-center justify-center py-12">
                            <div className="text-center">
                              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                              <p className="text-muted-foreground">Loading ride details...</p>
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-6">
                          {/* Potential Passengers */}
                          {requests.length > 0 && (
                            <div>
                              <h3 className="font-semibold mb-3">Potential Passengers ({requests.length})</h3>
                              <div className="space-y-3">
                                {requests.map((request) => (
                                  <Card key={request.id}>
                                    <CardContent className="pt-4">
                                      <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                          <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                                            <User className="h-5 w-5 text-primary-foreground" />
                                          </div>
                                          <div>
                                            <p className="font-semibold">{request.requester?.full_name || request.requester?.mbu_id || request.requester?.email || 'Unknown User'}</p>
                                            <p className="text-sm text-muted-foreground">
                                              <MapPin className="inline h-3 w-3 mr-1" />
                                              {getLocationDisplay(request.pickup_location)}
                                            </p>
                                          </div>
                                        </div>
                                        <div className="flex gap-2">
                                          <Button
                                            size="sm"
                                            onClick={() => handleAcceptRequest(request.id, request.ride_id, request.requester_id)}
                                            disabled={actionLoading || (selectedRide?.available_seats || 0) === 0}
                                            className="bg-green-500 hover:bg-green-600 text-white"
                                          >
                                            <CheckCircle className="mr-1 h-4 w-4" />
                                            Accept
                                          </Button>
                                          <Button
                                            size="sm"
                                            variant="destructive"
                                            onClick={() => handleRejectRequest(request.id)}
                                            disabled={actionLoading}
                                          >
                                            <XCircle className="mr-1 h-4 w-4" />
                                            Reject
                                          </Button>
                                        </div>
                                      </div>
                                    </CardContent>
                                  </Card>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Matching Ride Requests (Students looking for same route) */}
                          {matchingRequests.length > 0 && (
                            <div>
                              <div className="flex items-center gap-2 mb-3">
                                <Search className="h-5 w-5 text-blue-500" />
                                <h3 className="font-semibold">Students Looking for This Route</h3>
                              </div>
                              <p className="text-sm text-muted-foreground mb-3">
                                These students are looking for rides matching your route ({getLocationDisplay(selectedRide?.pickup_location || '')} → {getLocationDisplay(selectedRide?.drop_location || '')})
                              </p>
                              <div className="space-y-3">
                                {matchingRequests.map((request) => (
                                  <Card key={request.id} className="border-blue-200 dark:border-blue-800">
                                    <CardContent className="pt-4">
                                      <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                          <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                                            <User className="h-5 w-5 text-white" />
                                          </div>
                                          <div>
                                            <p className="font-semibold">{request.requester?.full_name || request.requester?.mbu_id || request.requester?.email || 'Unknown User'}</p>
                                            <p className="text-sm text-muted-foreground">
                                              <Clock className="inline h-3 w-3 mr-1" />
                                              Requested {new Date(request.created_at).toLocaleString('en-US', {
                                                month: 'short',
                                                day: 'numeric',
                                                hour: '2-digit',
                                                minute: '2-digit'
                                              })}
                                            </p>
                                            <p className="text-xs text-muted-foreground mt-1">
                                              <MapPin className="inline h-3 w-3 mr-1" />
                                              Pickup: {getLocationDisplay(request.pickup_location)}
                                            </p>
                                          </div>
                                        </div>
                                        <div className="flex gap-2">
                                          <Button
                                            size="sm"
                                            onClick={() => handleAcceptMatchingRequest(request.id, request.requester_id)}
                                            disabled={actionLoading || (selectedRide?.available_seats || 0) === 0}
                                            className="bg-blue-500 hover:bg-blue-600 text-white"
                                          >
                                            <CheckCircle className="mr-1 h-4 w-4" />
                                            Invite
                                          </Button>
                                          <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => handleRejectRequest(request.id)}
                                            disabled={actionLoading}
                                          >
                                            <XCircle className="mr-1 h-4 w-4" />
                                            Dismiss
                                          </Button>
                                        </div>
                                      </div>
                                    </CardContent>
                                  </Card>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Confirmed Passengers */}
                          {participants.length > 0 && (
                            <div>
                              <h3 className="font-semibold mb-3">Confirmed Passengers</h3>
                              <div className="space-y-3">
                                {participants.filter(p => p.role === 'passenger').map((participant) => (
                                  <Card key={participant.id}>
                                    <CardContent className="pt-4">
                                      <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                                          <User className="h-5 w-5 text-white" />
                                        </div>
                                        <div>
                                          <p className="font-semibold">
                                            {participant.participant?.full_name || participant.participant?.mbu_id || 'Unknown User'}
                                          </p>
                                          <p className="text-sm text-muted-foreground">
                                            📞 {participant.participant?.phone || 'No phone'}
                                          </p>
                                        </div>
                                      </div>
                                    </CardContent>
                                  </Card>
                                ))}
                              </div>
                            </div>
                          )}

                          {requests.length === 0 && participants.filter(p => p.role === 'passenger').length === 0 && matchingRequests.length === 0 && (
                            <div className="text-center py-8 text-muted-foreground">
                              No acceptances, passengers, or matching requests yet
                            </div>
                          )}
                          </div>
                        )}
                      </DialogContent>
                    </Dialog>

                    {/* Show Complete Ride button when ride has status open or full */}
                    {(ride.status === 'open' || ride.status === 'full') && (
                      <Button
                        size="sm"
                        onClick={() => handleCompleteRide(ride.id)}
                        disabled={actionLoading}
                        className="bg-blue-500 hover:bg-blue-600"
                      >
                        Complete Ride
                      </Button>
                    )}

                    {/* Show Cancel Ride button only when ride is open (can cancel anytime before completion) */}
                    {(ride.status === 'open' || ride.status === 'full') && (
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleCancelRide(ride.id)}
                        disabled={actionLoading}
                      >
                        Cancel Ride
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
          </>
        )}

        {/* Passenger Rides Tab */}
        {activeTab === 'passenger' && (
          <>
            {passengerRides.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No joined rides yet</h3>
                  <p className="text-muted-foreground mb-4">Browse and join rides shared by fellow students</p>
                  <Button onClick={() => navigate('/student/rides/browse')} className="bg-green-500 hover:bg-green-600">
                    Browse Rides
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4">
                {passengerRides.map((ride) => (
                  <Card key={`passenger-${ride.id}`}>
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
                        <Badge className="bg-green-500">
                          Joined
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">{ride.departure_date}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">{formatTime(ride.departure_time)}</span>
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
                      <div className="flex gap-2">
                        <Button
                          onClick={() => completeRideHandler(ride.id)}
                          className="flex-1 bg-green-500 hover:bg-green-600"
                          disabled={actionLoading}
                        >
                          <CheckCircle className="mr-2 h-4 w-4" />
                          Complete Ride
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </>
        )}

        {/* Pending Requests Tab */}
        {activeTab === 'pending' && (
          <>
            {myPendingRequests.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <Clock className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No pending requests</h3>
                  <p className="text-muted-foreground mb-4">Browse available rides and request to join</p>
                  <Button onClick={() => navigate('/student/rides/browse')} className="bg-green-500 hover:bg-green-600">
                    Browse Rides
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4">
                {myPendingRequests.map((request: any) => (
                  <Card key={`pending-request-${request.id}`}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-yellow-500 rounded-full flex items-center justify-center">
                            {request.ride?.vehicle_type === 'car' ? '🚗' : '🏍️'}
                          </div>
                          <div>
                            <CardTitle className="text-xl">
                              {getLocationDisplay(request.ride?.pickup_location || request.pickup_location)} → {getLocationDisplay(request.ride?.drop_location || request.drop_location)}
                            </CardTitle>
                            <CardDescription>
                              Requested on {new Date(request.created_at).toLocaleDateString()}
                            </CardDescription>
                          </div>
                        </div>
                        <Badge className="bg-yellow-500">
                          PENDING
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {request.ride && (
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm">{request.ride.departure_date}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm">{formatTime(request.ride.departure_time)}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Users className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm">{request.ride.available_seats} seats left</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Car className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm">{request.ride.vehicle_number}</span>
                          </div>
                        </div>
                      )}
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleCancelRequest(request.id)}
                          disabled={actionLoading}
                        >
                          <XCircle className="mr-2 h-4 w-4" />
                          Cancel Request
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </>
        )}

        {/* History Tab */}
        {activeTab === 'history' && (
          <>
            {historyRides.length === 0 && passengerHistoryRides.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <History className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No ride history yet</h3>
                  <p className="text-muted-foreground">Completed and cancelled rides will appear here</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-6">
                {/* Hosted Ride History */}
                {historyRides.length > 0 && (
                  <div>
                    <h2 className="text-xl font-semibold mb-4">My Offered Rides</h2>
                    <div className="grid gap-4">
                      {historyRides.map((ride) => (
                        <Card key={`history-hosted-${ride.id}`} className="opacity-75">
                          <CardHeader>
                            <div className="flex items-start justify-between">
                              <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-gray-400 rounded-full flex items-center justify-center">
                                  {ride.vehicle_type === 'car' ? '🚗' : '🏍️'}
                                </div>
                                <div>
                                  <CardTitle className="text-xl">
                                    {getLocationDisplay(ride.pickup_location)} → {getLocationDisplay(ride.drop_location)}
                                  </CardTitle>
                                  <CardDescription>{ride.vehicle_number}</CardDescription>
                                </div>
                              </div>
                              <Badge className={getStatusColor(ride.status)}>
                                {ride.status.toUpperCase()}
                              </Badge>
                            </div>
                          </CardHeader>
                          <CardContent>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                              <div className="flex items-center gap-2">
                                <MapPin className="h-4 w-4 text-muted-foreground" />
                                <span className="text-sm">{ride.departure_date}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Clock className="h-4 w-4 text-muted-foreground" />
                                <span className="text-sm">{formatTime(ride.departure_time)}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Users className="h-4 w-4 text-muted-foreground" />
                                <span className="text-sm">{ride.total_seats - ride.available_seats} passengers</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Car className="h-4 w-4 text-muted-foreground" />
                                <span className="text-sm capitalize">{ride.vehicle_type}</span>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}

                {/* Passenger Ride History */}
                {passengerHistoryRides.length > 0 && (
                  <div>
                    <h2 className="text-xl font-semibold mb-4">Rides I Joined</h2>
                    <div className="grid gap-4">
                      {passengerHistoryRides.map((ride) => (
                        <Card key={`history-passenger-${ride.id}`} className="opacity-75">
                          <CardHeader>
                            <div className="flex items-start justify-between">
                              <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-gray-400 rounded-full flex items-center justify-center">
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
                                {ride.status.toUpperCase()}
                              </Badge>
                            </div>
                          </CardHeader>
                          <CardContent>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                              <div className="flex items-center gap-2">
                                <MapPin className="h-4 w-4 text-muted-foreground" />
                                <span className="text-sm">{ride.departure_date}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Clock className="h-4 w-4 text-muted-foreground" />
                                <span className="text-sm">{formatTime(ride.departure_time)}</span>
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
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
