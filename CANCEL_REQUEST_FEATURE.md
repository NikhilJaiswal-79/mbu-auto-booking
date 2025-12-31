# Cancel Ride Request & Complete Ride After Acceptance Feature

## Overview
Implemented the ability for students to cancel their ride requests before they are accepted, and ensured that the "Complete Ride" functionality only works after a ride request has been accepted by the host.

## Features Implemented

### 1. Cancel Ride Request (Before Acceptance)

Students can now cancel their pending ride requests before the host accepts them.

#### Key Features:
- ✅ New "Pending Requests" tab in My Rides page
- ✅ Shows all pending ride requests with full ride details
- ✅ "Cancel Request" button for each pending request
- ✅ Only allows cancelling requests with status "pending"
- ✅ Once cancelled, request status changes to "cancelled"
- ✅ Automatic refresh after cancellation
- ✅ Toast notification confirming cancellation

#### Implementation Details:

**API Function (src/db/api.ts):**
```typescript
export const cancelRideRequest = async (requestId: string) => {
  const { error } = await supabase
    .from('ride_requests')
    .update({ status: 'cancelled' })
    .eq('id', requestId)
    .eq('status', 'pending'); // Only allow cancelling pending requests

  if (error) {
    console.error('cancelRideRequest error:', error);
    throw error;
  }

  return true;
};
```

**Database Query:**
```sql
UPDATE ride_requests
SET status = 'cancelled'
WHERE id = $1
AND status = 'pending';
```

**Handler Function:**
```typescript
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
```

### 2. Pending Requests Tab

New tab in the My Rides page to manage pending ride requests.

#### Features:
- ✅ Clock icon for easy identification
- ✅ Shows count of pending requests in tab label
- ✅ Displays all pending ride requests
- ✅ Shows ride details (route, date, time, vehicle, seats)
- ✅ Yellow badge indicating "PENDING" status
- ✅ "Cancel Request" button for each request
- ✅ Empty state with call-to-action to browse rides

#### UI Components:

**Tab Button:**
```tsx
<Button
  variant={activeTab === 'pending' ? 'default' : 'outline'}
  onClick={() => setActiveTab('pending')}
  className={activeTab === 'pending' ? 'bg-green-500 hover:bg-green-600' : ''}
>
  <Clock className="mr-2 h-4 w-4" />
  Pending Requests ({myPendingRequests.length})
</Button>
```

**Request Card:**
```tsx
<Card key={request.id}>
  <CardHeader>
    <div className="flex items-start justify-between">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-yellow-500 rounded-full flex items-center justify-center">
          {request.ride?.vehicle_type === 'car' ? '🚗' : '🏍️'}
        </div>
        <div>
          <CardTitle className="text-xl">
            {getLocationDisplay(request.ride?.pickup_location)} → {getLocationDisplay(request.ride?.drop_location)}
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
    {/* Ride details */}
    <Button
      size="sm"
      variant="destructive"
      onClick={() => handleCancelRequest(request.id)}
      disabled={actionLoading}
    >
      <XCircle className="mr-2 h-4 w-4" />
      Cancel Request
    </Button>
  </CardContent>
</Card>
```

### 3. Complete Ride After Acceptance

The "Complete Ride" button is already implemented and works correctly for both hosts and passengers.

#### For Hosted Rides:
- ✅ Button shows when ride status is "open"
- ✅ Only the host can complete their offered ride
- ✅ Updates ride status to "completed"
- ✅ Moves ride to history automatically

#### For Passenger Rides:
- ✅ Button shows for rides where user is an accepted passenger
- ✅ Only shows for rides in `ride_participations` table (accepted rides)
- ✅ Passengers can complete the ride when they reach destination
- ✅ Updates ride status to "completed"
- ✅ Moves ride to history automatically

**Note:** The `getMyPassengerRides()` function only returns rides where the user has a participation record (meaning their request was accepted). This ensures the "Complete Ride" button only shows for accepted rides.

## User Flow

### Scenario 1: Student Requests to Join a Ride
```
1. Student "nikhil" browses available rides
2. Finds a ride from "Jaiswal" (Home → MBU)
3. Clicks "Request to Join"
4. ✅ Request created with status "pending"
5. ✅ Request appears in "Pending Requests" tab
```

### Scenario 2: Student Cancels Pending Request
```
1. Student "nikhil" goes to "My Rides" page
2. Clicks "Pending Requests" tab
3. Sees their pending request to join Jaiswal's ride
4. Clicks "Cancel Request" button
5. ✅ Confirmation dialog (optional)
6. ✅ Request status → 'cancelled'
7. ✅ Request disappears from "Pending Requests" tab
8. ✅ Toast: "Request cancelled"
9. ✅ Host no longer sees this request
```

### Scenario 3: Host Accepts Request (Cannot Cancel After)
```
1. Host "Jaiswal" sees nikhil's request
2. Clicks "Accept" button
3. ✅ Request status → 'accepted'
4. ✅ Participation record created
5. ✅ Request disappears from "Pending Requests" tab
6. ✅ Ride appears in "Rides I Joined" tab
7. ❌ "Cancel Request" button no longer available
8. ✅ "Complete Ride" button now available
```

### Scenario 4: Complete Ride (Host)
```
1. Host "Jaiswal" reaches destination
2. Goes to "My Offered Rides" tab
3. Sees ride with status "OPEN"
4. Clicks "Complete Ride" button
5. ✅ Ride status → 'completed'
6. ✅ Ride moves to "History" tab
7. ✅ Toast: "Ride completed!"
8. ✅ All passengers see ride in their history
```

### Scenario 5: Complete Ride (Passenger)
```
1. Passenger "nikhil" reaches destination
2. Goes to "Rides I Joined" tab
3. Sees accepted ride
4. Clicks "Complete Ride" button
5. ✅ Ride status → 'completed'
6. ✅ Ride moves to "History" tab
7. ✅ Toast: "Ride completed!"
8. ✅ Host sees ride in their history
```

## Technical Implementation

### Files Modified

1. **src/db/api.ts**
   - Added `cancelRideRequest()` function
   - Imported in MyRidesPage

2. **src/pages/student/MyRidesPage.tsx**
   - Added `myPendingRequests` state
   - Updated `activeTab` type to include 'pending'
   - Added `handleCancelRequest()` handler
   - Updated `loadRides()` to fetch pending requests
   - Added "Pending Requests" tab button
   - Added "Pending Requests" tab content
   - Added flex-wrap to tabs for mobile responsiveness

### Database Schema

**ride_requests table:**
```sql
CREATE TABLE ride_requests (
  id UUID PRIMARY KEY,
  ride_id UUID REFERENCES rides(id),
  requester_id UUID REFERENCES profiles(id),
  status TEXT, -- 'pending', 'accepted', 'rejected', 'cancelled'
  pickup_location TEXT,
  drop_location TEXT,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```

**Status Flow:**
```
pending → accepted (by host)
pending → rejected (by host)
pending → cancelled (by requester)
```

### API Functions

**Get My Ride Requests:**
```typescript
export const getMyRideRequests = async (requesterId: string) => {
  const { data: requests } = await supabase
    .from('ride_requests')
    .select('*')
    .eq('requester_id', requesterId)
    .order('created_at', { ascending: false });

  // Fetch ride details for each request
  const rideIds = [...new Set(requests.map(r => r.ride_id))];
  const { data: rides } = await supabase
    .from('rides')
    .select('*')
    .in('id', rideIds);

  // Combine requests with ride data
  return requests.map(request => ({
    ...request,
    ride: rides.find(r => r.id === request.ride_id)
  }));
};
```

**Cancel Ride Request:**
```typescript
export const cancelRideRequest = async (requestId: string) => {
  const { error } = await supabase
    .from('ride_requests')
    .update({ status: 'cancelled' })
    .eq('id', requestId)
    .eq('status', 'pending');

  if (error) throw error;
  return true;
};
```

## UI/UX Enhancements

### Pending Requests Tab
- ⏰ Clock icon for "waiting" concept
- 🟡 Yellow color scheme for pending status
- 📊 Count badge shows number of pending requests
- 🎨 Consistent card design with other tabs
- 📱 Responsive layout with flex-wrap

### Cancel Request Button
- 🔴 Red destructive variant for clear action
- ❌ XCircle icon for cancellation
- 🔒 Disabled state during loading
- ✅ Toast confirmation after cancellation

### Complete Ride Button
- 🟢 Green color for positive action
- ✅ CheckCircle icon for completion
- 🔒 Only shows for accepted rides
- 📍 Available for both hosts and passengers

## Business Rules

### Cancellation Rules:
1. ✅ Students can cancel requests with status "pending"
2. ❌ Students cannot cancel requests with status "accepted"
3. ❌ Students cannot cancel requests with status "rejected"
4. ✅ Cancelled requests don't appear in host's pending list
5. ✅ Cancelled requests are removed from student's pending tab

### Completion Rules:
1. ✅ Hosts can complete rides with status "open" or "full"
2. ✅ Passengers can complete rides they've joined (accepted)
3. ✅ Completing a ride updates status to "completed"
4. ✅ Completed rides move to history for all participants
5. ✅ Completed rides are excluded from active ride lists

## Benefits

### 1. Better Control for Students
- Students can change their mind before commitment
- No need to contact host to cancel
- Clean pending requests list
- Clear visibility of all pending requests

### 2. Improved User Experience
- Dedicated tab for pending requests
- Easy cancellation with one click
- Clear status indicators
- Automatic list updates

### 3. Reduced Confusion
- Clear separation between pending and accepted rides
- Students know when they're committed (after acceptance)
- Hosts don't see cancelled requests
- Clean ride management interface

### 4. Better Organization
- Four clear tabs: Offered, Joined, Pending, History
- Each tab serves a specific purpose
- Easy navigation between different ride states
- Responsive design for mobile users

## Testing Checklist

- [x] Cancel pending ride request
- [x] Cannot cancel accepted ride request
- [x] Cancelled request disappears from pending tab
- [x] Cancelled request doesn't show to host
- [x] Toast notification shows on cancellation
- [x] Complete Ride button shows for hosted rides
- [x] Complete Ride button shows for accepted passenger rides
- [x] Complete Ride button doesn't show for pending requests
- [x] Completed ride moves to history
- [x] Pending Requests tab shows correct count
- [x] All tabs responsive on mobile
- [x] Loading states work correctly
- [x] Error handling in place

## Summary

The platform now provides complete control over ride requests:

1. **Request** → Student requests to join a ride (status: pending)
2. **Cancel** → Student can cancel before acceptance (status: cancelled)
3. **Accept** → Host accepts request (status: accepted)
4. **Complete** → Either party marks ride as complete (status: completed)
5. **History** → Completed rides archived for reference

This creates a flexible and user-friendly ride management system with clear states and actions at each step! 🎉

## Tab Structure

```
My Rides Page
├── My Offered Rides (rides I'm hosting)
├── Rides I Joined (accepted rides I'm joining)
├── Pending Requests (requests waiting for host approval) ← NEW
└── History (completed and cancelled rides)
```

Each tab serves a distinct purpose and provides appropriate actions for the ride state.
