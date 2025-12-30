# 🚗 Ride Matching System - Complete Documentation

## Overview
This document explains how the ride matching system works in the MBU Auto Booking Platform, including the complete flow from offering a ride to finding and accepting rides.

---

## 🎯 Core Matching Logic

### 1. Offering a Ride

**Flow:**
```
User clicks "Offer New Ride"
  ↓
Fills form:
  - Vehicle Type (bike/car)
  - Vehicle Number
  - Pickup Location (home/mbu)
  - Drop Location (home/mbu)
  - Available Seats
  ↓
System automatically:
  - Sets departure_date = today's date
  - Sets departure_time = "00:00"
  - Sets status = "open"
  - Sets host_id = current user's ID
  ↓
Ride is created in database
```

**Database Storage:**
```sql
INSERT INTO rides (
  host_id,
  vehicle_type,
  vehicle_number,
  pickup_location,    -- Stored as "home" or "mbu"
  drop_location,      -- Stored as "home" or "mbu"
  departure_date,     -- Today's date (YYYY-MM-DD)
  departure_time,     -- "00:00"
  total_seats,
  available_seats,
  status              -- "open"
)
```

---

### 2. Searching for Rides

**Prerequisites:**
- ✅ User must be logged in
- ✅ User must have gender set in profile
- ✅ User must select both pickup and drop locations

**Search Flow:**
```
User selects:
  - Pickup Location (home/mbu or saved address)
  - Drop Location (home/mbu or saved address)
  ↓
System normalizes addresses:
  - If saved address with type="home" → converts to "home"
  - If already "home" or "mbu" → uses as-is
  ↓
Query database:
  SELECT * FROM rides
  WHERE pickup_location = normalized_pickup
    AND drop_location = normalized_drop
    AND status IN ('open', 'full')
    AND departure_date >= today
  ↓
Fetch host profiles for all rides
  ↓
Filter by gender:
  - Keep only rides where host.gender = user.gender
  ↓
Exclude own rides:
  - Remove rides where host_id = current_user_id
  ↓
Display matching rides
```

**Pseudocode:**
```javascript
function searchRides(userGender, pickupLocation, dropLocation, userId) {
  // Step 1: Normalize addresses
  normalizedPickup = normalizeAddress(pickupLocation);
  normalizedDrop = normalizeAddress(dropLocation);
  
  // Step 2: Query database
  rides = database.query(`
    SELECT * FROM rides
    WHERE pickup_location = ${normalizedPickup}
      AND drop_location = ${normalizedDrop}
      AND status IN ('open', 'full')
      AND departure_date >= ${today}
    ORDER BY departure_date ASC, departure_time ASC
  `);
  
  // Step 3: Fetch host profiles
  hostIds = rides.map(ride => ride.host_id);
  hosts = database.query(`
    SELECT id, full_name, gender, mbu_id
    FROM profiles
    WHERE id IN (${hostIds})
  `);
  
  // Step 4: Combine rides with host data
  ridesWithHosts = rides.map(ride => ({
    ...ride,
    host: hosts.find(h => h.id === ride.host_id)
  }));
  
  // Step 5: Filter by gender
  matchingRides = ridesWithHosts.filter(ride => 
    ride.host && ride.host.gender === userGender
  );
  
  // Step 6: Exclude own rides
  finalRides = matchingRides.filter(ride => 
    ride.host_id !== userId
  );
  
  return finalRides;
}

function normalizeAddress(address) {
  // If it's already "home" or "mbu", return as-is
  if (address === "home" || address === "mbu") {
    return address;
  }
  
  // If it's a saved address ID, look it up
  savedAddress = database.findAddressById(address);
  if (savedAddress) {
    // If it's a home-type address, return "home"
    if (savedAddress.address_type.toLowerCase() === "home") {
      return "home";
    }
  }
  
  // Default: return original value
  return address;
}
```

---

### 3. Displaying Rides

**Ride Card Information:**
- Route: `pickup_location → drop_location`
- Host: `full_name || mbu_id || "Unknown"`
- Available Seats: `available_seats / total_seats`
- Vehicle: `vehicle_type` and `vehicle_number`
- Status Badge: "X seats" (if open) or "FULL" (if full)

**Name Display Logic:**
```javascript
function getHostName(host) {
  if (host.full_name) return host.full_name;
  if (host.mbu_id) return host.mbu_id;
  return "Unknown";
}
```

---

### 4. Accepting a Ride

**Flow:**
```
User clicks "Accept Ride"
  ↓
Confirms pickup location
  ↓
System creates ride_request:
  - ride_id
  - requester_id = current user's ID
  - pickup_location
  - status = "pending"
  ↓
Ride host sees request in "My Rides" → "View Acceptances"
  ↓
Host can Accept or Reject
  ↓
If Accepted:
  - Request status → "accepted"
  - Create ride_participation record
  - Decrease available_seats
  - If available_seats = 0, set ride status = "full"
```

---

## 🔍 Troubleshooting Guide

### Issue: "No matching rides found"

**Possible Causes & Solutions:**

1. **Gender Not Set**
   - **Symptom:** Search button doesn't work or shows error
   - **Solution:** Go to Profile → Set Gender → Try searching again
   - **Check:** Orange warning banner should appear if gender is not set

2. **No Rides in Database**
   - **Symptom:** Search completes but shows "No matching rides found"
   - **Solution:** Someone needs to offer a ride first
   - **Check Console:** Look for "No rides found" in console logs

3. **Gender Mismatch**
   - **Symptom:** Rides exist but don't appear in search
   - **Solution:** Only rides from same gender are shown (safety feature)
   - **Check Console:** Look for gender filtering logs showing mismatches

4. **Location Mismatch**
   - **Symptom:** Searching for different route than offered rides
   - **Solution:** Make sure pickup/drop match exactly
   - **Example:** If ride is "home → mbu", search must be "home → mbu" (not "mbu → home")

5. **Date Filtering**
   - **Symptom:** Old rides don't appear
   - **Solution:** Only rides with departure_date >= today are shown
   - **Check Database:** Verify ride dates are not in the past

6. **Own Rides Filtered Out**
   - **Symptom:** Can't see your own rides in Browse
   - **Solution:** This is intentional - use "My Rides" to see your offered rides
   - **Check Console:** Look for "After filtering out own rides" log

---

## 🐛 Debug Console Logs

When searching for rides, check browser console for these logs:

```
🔍 Starting search with profile: { gender: "male", ... }
🔍 Searching with: { 
  original: { startAddress: "home", endAddress: "mbu" },
  normalized: { normalizedStart: "home", normalizedEnd: "mbu" },
  userGender: "male",
  userId: "..."
}
getAvailableRides called with: { userGender: "male", startAddress: "home", endAddress: "mbu" }
Rides query result: { rides: [...], ridesError: null }
Fetching hosts for IDs: ["...", "..."]
Hosts query result: { hosts: [...], hostsError: null }
Ride xxx: host gender=male, user gender=male, matches=true
Final rides with hosts: [...]
📊 Received rides from API: [...]
📊 After filtering out own rides: [...]
```

**What to look for:**
- ✅ Profile has gender set
- ✅ Normalized addresses match database values
- ✅ Rides query returns results
- ✅ Hosts query returns profiles with names
- ✅ Gender matching shows "matches=true"
- ✅ Final array has rides

---

## 📊 Database Schema

### rides table
```sql
CREATE TABLE rides (
  id UUID PRIMARY KEY,
  host_id UUID REFERENCES profiles(id),
  vehicle_type TEXT,           -- "bike" or "car"
  vehicle_number TEXT,
  pickup_location TEXT,        -- "home" or "mbu"
  drop_location TEXT,          -- "home" or "mbu"
  departure_date DATE,
  departure_time TIME,
  total_seats INTEGER,
  available_seats INTEGER,
  status TEXT,                 -- "open", "full", "completed", "cancelled"
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```

### profiles table
```sql
CREATE TABLE profiles (
  id UUID PRIMARY KEY,
  full_name TEXT,
  gender TEXT,                 -- "male" or "female" (REQUIRED for ride sharing)
  mbu_id TEXT,
  phone TEXT,
  role TEXT,                   -- "student" or "driver"
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```

### ride_requests table
```sql
CREATE TABLE ride_requests (
  id UUID PRIMARY KEY,
  ride_id UUID REFERENCES rides(id),
  requester_id UUID REFERENCES profiles(id),
  pickup_location TEXT,
  status TEXT,                 -- "pending", "accepted", "rejected"
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);
```

---

## ✅ Testing Checklist

To verify the system works:

1. **Setup:**
   - [ ] Create 2 test accounts (both with gender set)
   - [ ] Both accounts should have same gender for testing

2. **Offer Ride (Account 1):**
   - [ ] Go to "Offer New Ride"
   - [ ] Fill form: Bike, vehicle number, Home → MBU, 2 seats
   - [ ] Submit successfully
   - [ ] Verify ride appears in "My Rides"

3. **Search Ride (Account 2):**
   - [ ] Go to "Browse Rides"
   - [ ] Select: Home → MBU
   - [ ] Click "Search Rides"
   - [ ] Verify ride from Account 1 appears
   - [ ] Verify host name is displayed correctly

4. **Accept Ride (Account 2):**
   - [ ] Click "Accept Ride"
   - [ ] Confirm pickup location
   - [ ] Submit request

5. **View Request (Account 1):**
   - [ ] Go to "My Rides"
   - [ ] Click "View Acceptances"
   - [ ] Verify request from Account 2 appears
   - [ ] Verify requester name is displayed correctly
   - [ ] Accept the request

6. **Verify:**
   - [ ] Available seats decreased
   - [ ] Both users can see each other's names
   - [ ] Ride status updates correctly

---

## 🔧 Key Files

- **Frontend:**
  - `src/pages/student/BrowseRidesPage.tsx` - Search and display rides
  - `src/pages/student/OfferRidePage.tsx` - Create new rides
  - `src/pages/student/MyRidesPage.tsx` - Manage offered rides and requests

- **Backend:**
  - `src/db/api.ts` - All database queries
    - `getAvailableRides()` - Search for rides
    - `createRide()` - Create new ride
    - `getRideRequests()` - Get pending requests
    - `acceptRideRequest()` - Accept a request

- **Types:**
  - `src/types/index.ts` - TypeScript interfaces

---

## 🎓 Important Notes

1. **Gender Requirement:** Gender MUST be set in profile to use ride sharing. This is a safety feature.

2. **Same Gender Only:** Users can only see rides from same gender. This is intentional.

3. **Location Values:** Always stored as "home" or "mbu" in database, never as full addresses.

4. **Date Handling:** Rides use today's date by default. Old rides are automatically filtered out.

5. **Name Display:** System tries to show full_name first, then mbu_id, then "Unknown" as fallback.

6. **Real-time Updates:** Not implemented. Users need to refresh to see new rides/requests.

---

## 📞 Support

If issues persist after following this guide:
1. Check browser console for error messages
2. Verify database has correct data
3. Ensure all profiles have gender set
4. Check that rides have correct pickup/drop values ("home" or "mbu")
