# Task: Implement Student Ride-Sharing Feature (BlaBlaCar-style)

## Requirements Summary

### 1. Access Control
- Only MBU-verified students can offer/request rides
- Completely separate from auto booking system

### 2. Student Registration Enhancement
- Add gender field (Male/Female/Other) - one-time at registration
- Gender used for ride-matching filters only

### 3. Offering a Ride (Ride Host)
- Vehicle type: Bike or Car
- Vehicle number
- Available seats
- Pickup location (starting point)
- Drop location (destination)
- Date and time

### 4. Requesting a Ride (Ride Seeker)
- Search by destination
- Filter by gender preference (same gender only)
- View available rides matching criteria

### 5. Ride Matching Logic
- Show ride requests to host only if:
  - Same destination
  - Same gender (male host sees only male requests, female host sees only female requests)
- Host can accept/reject requests
- When accepted:
  - Reduce available seats
  - Create ride participation record
  - If seats = 0, mark ride as FULL

### 6. Data Separation
- Separate tables for auto bookings and ride-sharing
- Separate ride history

## Plan

### Step 1: Update Database Schema
- [x] Add gender field to profiles table
- [x] Create rides table (for ride-sharing)
- [x] Create ride_requests table
- [x] Create ride_participations table
- [x] Add RLS policies
- [x] Add triggers for auto-participation and status updates

### Step 2: Update Type Definitions
- [x] Add Gender, VehicleType, RideStatus, RideRequestStatus, ParticipantRole types
- [x] Add gender to Profile interface
- [x] Create Ride, RideWithHost, RideRequest, RideRequestWithDetails interfaces
- [x] Create RideParticipation, RideParticipationWithDetails interfaces

### Step 3: Create Backend API
- [x] createRide - Create new ride
- [x] getAvailableRides - Get rides with gender filtering
- [x] getMyHostedRides - Get rides I'm hosting
- [x] getRideRequests - Get requests for my ride (gender filtered)
- [x] createRideRequest - Request to join a ride
- [x] acceptRideRequest - Accept a request (reduce seats, create participation)
- [x] rejectRideRequest - Reject a request
- [x] getMyRideRequests - Get my ride requests
- [x] getRideParticipants - Get passengers for a ride
- [x] cancelRide - Cancel a ride
- [x] completeRide - Mark ride as completed

### Step 4: Update Profile Management
- [ ] Add gender field to student profile setup
- [ ] Make gender mandatory for students

### Step 5: Create Ride-Sharing UI Pages
- [ ] /student/rides - Main ride-sharing hub
- [ ] /student/rides/offer - Offer a ride form
- [ ] /student/rides/browse - Browse available rides
- [ ] /student/rides/my-rides - Manage my hosted rides
- [ ] /student/rides/my-requests - View my ride requests
- [ ] /student/rides/history - Ride history (separate from auto bookings)

### Step 6: Update Navigation
- [ ] Add "Ride Sharing" section to student navigation
- [ ] Keep separate from "Auto Booking" section

### Step 7: Testing
- [ ] Test ride creation
- [ ] Test gender filtering
- [ ] Test request/accept flow
- [ ] Test seat reduction
- [ ] Test ride completion

## Database Schema (COMPLETED)

### rides table ✅
- id, host_id, vehicle_type, vehicle_number
- pickup_location, drop_location
- departure_date, departure_time
- available_seats, total_seats, status
- created_at, updated_at

### ride_requests table ✅
- id, ride_id, requester_id
- pickup_location, status
- created_at, updated_at

### ride_participations table ✅
- id, ride_id, participant_id, role
- joined_at

## API Functions (COMPLETED)

All ride-sharing API functions implemented in `/src/db/api.ts`:
- ✅ createRide
- ✅ getAvailableRides (with gender filtering)
- ✅ getMyHostedRides
- ✅ getRideRequests (with gender filtering)
- ✅ createRideRequest
- ✅ acceptRideRequest (with seat reduction)
- ✅ rejectRideRequest
- ✅ getMyRideRequests
- ✅ getRideParticipants
- ✅ cancelRide
- ✅ completeRide

## Next Steps

1. Update profile setup to include gender field
2. Create ride-sharing UI pages
3. Update navigation
4. Test complete flow

## Notes
- Gender matching is strict: male with male, female with female, other with other
- Ride host can see only requests from same gender
- Completely separate from auto booking system
- Maintain separate ride history
- Database triggers automatically:
  - Create host participation when ride is created
  - Update ride status to 'full' when available_seats = 0
