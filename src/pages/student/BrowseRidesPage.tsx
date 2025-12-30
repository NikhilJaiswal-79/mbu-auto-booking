import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getAvailableRides, createRideRequest, getAddresses } from '@/db/api';
import type { RideWithHost, Address } from '@/types';
import { toast } from 'sonner';
import { Car, ArrowLeft, Users, MapPin, Calendar, Clock, Search, User, RefreshCw } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';

export default function BrowseRidesPage() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [rides, setRides] = useState<RideWithHost[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [startAddress, setStartAddress] = useState('');
  const [endAddress, setEndAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [requestLoading, setRequestLoading] = useState(false);
  const [selectedRide, setSelectedRide] = useState<RideWithHost | null>(null);
  const [pickupLocation, setPickupLocation] = useState('');

  const getLocationDisplay = (location: string) => {
    if (location === 'home') return '🏠 Home';
    if (location === 'mbu') return '🎓 MBU';
    // Check if it's a saved address
    const address = addresses.find(addr => addr.id === location || addr.address_line === location);
    if (address) {
      return `📍 ${address.address_type}: ${address.address_line}`;
    }
    return location;
  };

  useEffect(() => {
    loadAddresses();
  }, [user]);

  const loadAddresses = async () => {
    if (!user) return;
    try {
      const data = await getAddresses(user.id);
      setAddresses(data || []);
    } catch (error) {
      console.error('Error loading addresses:', error);
      toast.error('Failed to load addresses');
    }
  };

  const handleSearch = async () => {
    console.log('🔍 Starting search with profile:', profile);
    
    if (!profile) {
      toast.error('Please log in to search for rides');
      return;
    }

    if (!profile.gender) {
      toast.error('Please set your gender in profile first to search for rides');
      navigate('/student/profile');
      return;
    }

    if (!startAddress || !endAddress) {
      toast.error('Please select both pickup and drop locations');
      return;
    }

    setLoading(true);
    try {
      // Normalize addresses - if it's a saved address ID, convert to 'home' or 'mbu'
      let normalizedStart = startAddress;
      let normalizedEnd = endAddress;
      
      // Check if startAddress is a saved address ID
      const startAddr = addresses.find(addr => addr.id === startAddress);
      if (startAddr) {
        // If it's a home-type address, use 'home'
        if (startAddr.address_type.toLowerCase() === 'home') {
          normalizedStart = 'home';
        }
        // You can add more logic here if needed for other address types
      }
      
      // Check if endAddress is a saved address ID
      const endAddr = addresses.find(addr => addr.id === endAddress);
      if (endAddr) {
        // If it's a home-type address, use 'home'
        if (endAddr.address_type.toLowerCase() === 'home') {
          normalizedEnd = 'home';
        }
        // You can add more logic here if needed for other address types
      }
      
      console.log('🔍 Searching with:', { 
        original: { startAddress, endAddress }, 
        normalized: { normalizedStart, normalizedEnd },
        userGender: profile.gender,
        userId: user?.id
      });
      
      const data = await getAvailableRides(profile.gender, normalizedStart, normalizedEnd);
      
      console.log('📊 Received rides from API:', data);
      
      // Filter out rides hosted by current user
      const filteredData = data.filter(ride => ride.host_id !== user?.id);
      
      console.log('📊 After filtering out own rides:', filteredData);
      
      setRides(filteredData);
      if (filteredData.length === 0) {
        toast.info('No matching rides found. Try different locations or offer your own ride!');
      } else {
        toast.success(`Found ${filteredData.length} matching ride(s)`);
      }
    } catch (error) {
      console.error('❌ Error searching rides:', error);
      toast.error('Failed to search rides');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    if (startAddress && endAddress) {
      handleSearch();
    } else {
      toast.info('Please select pickup and drop locations and click Search');
    }
  };

  const handleRequestRide = async () => {
    if (!user || !selectedRide) return;

    if (!pickupLocation.trim()) {
      toast.error('Please select your pickup location');
      return;
    }

    try {
      setRequestLoading(true);
      await createRideRequest({
        ride_id: selectedRide.id,
        requester_id: user.id,
        pickup_location: pickupLocation,
      });
      toast.success('Ride accepted! Waiting for rider approval.');
      setSelectedRide(null);
      setPickupLocation('');
      // Refresh to update the list
      if (startAddress && endAddress) {
        await handleSearch();
      }
    } catch (error: any) {
      console.error('Failed to accept ride:', error);
      if (error.message?.includes('duplicate')) {
        toast.error('You have already accepted this ride');
      } else {
        toast.error('Failed to accept ride');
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

        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2">Browse Rides</h1>
          <p className="text-muted-foreground">Find rides shared by fellow students</p>
        </div>

        {/* Gender Warning Banner */}
        {!profile?.gender && (
          <Card className="mb-6 border-orange-500 bg-orange-50 dark:bg-orange-950/20">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <div className="text-orange-500 text-2xl">⚠️</div>
                <div className="flex-1">
                  <h3 className="font-semibold text-orange-900 dark:text-orange-100 mb-1">
                    Profile Setup Required
                  </h3>
                  <p className="text-sm text-orange-800 dark:text-orange-200 mb-3">
                    Please set your gender in your profile to search for rides. This helps us match you with appropriate ride-sharing partners.
                  </p>
                  <Button 
                    onClick={() => navigate('/student/profile')}
                    className="bg-orange-500 hover:bg-orange-600"
                    size="sm"
                  >
                    Complete Profile
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Search Section */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Search for Rides</CardTitle>
            <CardDescription>Select your pickup and drop locations to find matching rides</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 mb-4">
              <div>
                <Label className="mb-2 block">Pickup Location</Label>
                <Select value={startAddress} onValueChange={setStartAddress}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select pickup location" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="home">🏠 Home</SelectItem>
                    <SelectItem value="mbu">🎓 MBU</SelectItem>
                    {addresses.map((addr) => (
                      <SelectItem key={addr.id} value={addr.id}>
                        📍 {addr.address_type + ": " + addr.address_line}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="mb-2 block">Drop Location</Label>
                <Select value={endAddress} onValueChange={setEndAddress}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select drop location" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="home">🏠 Home</SelectItem>
                    <SelectItem value="mbu">🎓 MBU</SelectItem>
                    {addresses.map((addr) => (
                      <SelectItem key={addr.id} value={addr.id}>
                        📍 {addr.address_type + ": " + addr.address_line}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            {/* Gender warning in search card */}
            {!profile?.gender && (
              <div className="mb-4 p-3 bg-orange-100 dark:bg-orange-900/20 border border-orange-300 dark:border-orange-700 rounded-md">
                <p className="text-sm text-orange-800 dark:text-orange-200 font-medium">
                  ⚠️ Please set your gender in your profile to search for rides
                </p>
              </div>
            )}
            
            <div className="flex gap-2">
              <Button 
                onClick={handleSearch} 
                className="flex-1 bg-green-500 hover:bg-green-600"
                disabled={loading || !startAddress || !endAddress || !profile?.gender}
              >
                <Search className="mr-2 h-4 w-4" />
                {!profile?.gender ? 'Set Gender First' : 'Search Rides'}
              </Button>
              <Button onClick={handleRefresh} variant="outline" disabled={loading || !profile?.gender}>
                <RefreshCw className="mr-2 h-4 w-4" />
                Refresh
              </Button>
            </div>
          </CardContent>
        </Card>

        {rides.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Car className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No rides available</h3>
              <p className="text-muted-foreground mb-4">
                {startAddress && endAddress
                  ? 'No rides found matching your locations. Try different locations or offer your own ride!'
                  : 'Select your pickup and drop locations, then click Search to find matching rides.'}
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
                          Hosted by {ride.host?.full_name || ride.host?.mbu_id || 'Unknown'}
                        </CardDescription>
                      </div>
                    </div>
                    <Badge className={getStatusColor(ride.status)}>
                      {ride.status === 'open' ? `${ride.available_seats} seats` : 'FULL'}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{new Date(ride.departure_date).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{ride.departure_time}</span>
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

                  <Dialog>
                    <DialogTrigger asChild>
                      <Button
                        onClick={() => {
                          setSelectedRide(ride);
                          setPickupLocation(ride.pickup_location);
                        }}
                        disabled={ride.status === 'full'}
                        className="bg-green-500 hover:bg-green-600"
                      >
                        Accept Ride
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Accept Ride</DialogTitle>
                        <DialogDescription>
                          Confirm you want to join this ride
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
                            <div className="flex items-center gap-2">
                              <Clock className="h-4 w-4 text-muted-foreground" />
                              <span>{selectedRide?.departure_time}</span>
                            </div>
                          </div>
                        </div>

                        <div>
                          <Label htmlFor="pickup">Your Pickup Location</Label>
                          <Select value={pickupLocation} onValueChange={setPickupLocation}>
                            <SelectTrigger className="mt-2">
                              <SelectValue placeholder="Select your pickup location" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="home">🏠 Home</SelectItem>
                              <SelectItem value="mbu">🎓 MBU</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <DialogFooter>
                        <Button
                          onClick={handleRequestRide}
                          disabled={requestLoading}
                          className="bg-green-500 hover:bg-green-600"
                        >
                          {requestLoading ? 'Accepting...' : 'Confirm & Accept'}
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
