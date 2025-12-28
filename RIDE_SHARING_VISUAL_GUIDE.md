# Ride-Sharing Feature - Visual Guide

## What You'll See on the Website

### 1. Student Dashboard - New Ride Sharing Section

When you login as a student and go to the dashboard, you'll now see a new green section titled **"Ride Sharing"** with three buttons:

```
┌─────────────────────────────────────────────────────────────┐
│  🚗  Ride Sharing                                           │
│  Share rides with fellow students and save money            │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │   🚗         │  │   📍         │  │   📜         │     │
│  │ Offer a Ride │  │ Find a Ride  │  │  My Rides    │     │
│  │ Share your   │  │ Browse       │  │ Manage your  │     │
│  │ vehicle      │  │ available    │  │ rides        │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### 2. Student Profile - Gender Field

When you go to "Student Profile", you'll see a new field:

```
Full Name: [Your Name]
MBU ID: [Your ID]
Phone Number: [Your Phone]
Emergency Contact: [Emergency Phone]
Gender: [Select: Male / Female / Other]  ← NEW FIELD
```

**Important**: You must select your gender before using ride-sharing features.

### 3. Offer a Ride Page

When you click "Offer a Ride", you'll see a form:

```
┌─────────────────────────────────────────────────────────────┐
│  🚗  Offer a Ride                                           │
│  Share your ride with fellow students                       │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Vehicle Type: [Select: 🏍️ Bike / 🚗 Car]                 │
│  Vehicle Number: [e.g., AP 39 AB 1234]                     │
│  Pickup Location: [Starting point]                          │
│  Drop Location: [Destination]                               │
│  Departure Date: [Select date]                              │
│  Departure Time: [Select time]                              │
│  Available Seats: [Number of seats]                         │
│                                                              │
│  [Offer Ride Button]                                        │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### 4. Browse Rides Page

When you click "Find a Ride", you'll see:

```
┌─────────────────────────────────────────────────────────────┐
│  Browse Rides                                                │
│  Find rides shared by fellow students                       │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  🔍 [Search by destination...] [Refresh]                    │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐ │
│  │ 🚗  MBU Main Gate → Tirupati Railway Station          │ │
│  │     Hosted by: Nikhil                                  │ │
│  │     📅 Dec 29, 2025  ⏰ 09:00  👥 3 seats  🚗 AP39AB  │ │
│  │     [Request Ride Button]                              │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐ │
│  │ 🏍️  Hostel Block A → Shopping Mall                    │ │
│  │     Hosted by: Rahul                                   │ │
│  │     📅 Dec 30, 2025  ⏰ 14:00  👥 1 seat   🏍️ AP40XY  │ │
│  │     [Request Ride Button]                              │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

**Note**: You'll only see rides from students of the same gender.

### 5. My Rides Page

When you click "My Rides", you'll see your hosted rides:

```
┌─────────────────────────────────────────────────────────────┐
│  My Rides                                                    │
│  Manage your offered rides and requests                     │
│                                                [Offer New Ride]
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌────────────────────────────────────────────────────────┐ │
│  │ 🚗  MBU Main Gate → Tirupati Railway Station  [OPEN]  │ │
│  │     AP 39 AB 1234                                      │ │
│  │     📅 Dec 29, 2025  ⏰ 09:00  👥 3/3 seats  🚗 Car   │ │
│  │                                                         │ │
│  │     [View Requests]  [Complete Ride]  [Cancel Ride]   │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

### 6. View Requests Dialog

When you click "View Requests", you'll see:

```
┌─────────────────────────────────────────────────────────────┐
│  Ride Requests & Passengers                                  │
│  Manage requests for your ride                               │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Pending Requests                                            │
│  ┌────────────────────────────────────────────────────────┐ │
│  │ 👤 Jaiswal                                             │ │
│  │    📍 Hostel Block B                                   │ │
│  │    [✓ Accept]  [✗ Reject]                             │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                              │
│  Confirmed Passengers                                        │
│  ┌────────────────────────────────────────────────────────┐ │
│  │ 👤 Rahul                                               │ │
│  │    📞 +91 98765 43210                                  │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

**Note**: You'll only see requests from students of the same gender.

---

## Key Visual Features

### Color Coding:
- **Green** = Ride Sharing (to differentiate from blue auto bookings)
- **Blue** = Auto Rickshaw Bookings
- **Orange** = Alerts and warnings

### Status Badges:
- **OPEN** (Green) = Ride has available seats
- **FULL** (Orange) = No seats available
- **COMPLETED** (Blue) = Ride finished
- **CANCELLED** (Gray) = Ride cancelled

### Icons:
- 🚗 = Car
- 🏍️ = Bike
- 📍 = Location
- 📅 = Date
- ⏰ = Time
- 👥 = Seats
- 👤 = Person
- 📞 = Phone

---

## User Flow Example

### Scenario: Student wants to share a ride to the railway station

1. **Login** → Student Dashboard
2. See green **"Ride Sharing"** section
3. Click **"Offer a Ride"**
4. Fill form:
   - Vehicle Type: Car
   - Vehicle Number: AP 39 AB 1234
   - Pickup: MBU Main Gate
   - Drop: Tirupati Railway Station
   - Date: Tomorrow
   - Time: 09:00 AM
   - Seats: 3
5. Click **"Offer Ride"**
6. Redirected to **"My Rides"** page
7. See your ride listed with status **OPEN**
8. Wait for requests from other students
9. When request comes, click **"View Requests"**
10. See requester details (same gender only)
11. Click **"Accept"** to confirm passenger
12. Seats automatically reduced (3 → 2)
13. See passenger contact info
14. After ride, click **"Complete Ride"**

---

## What Makes This Feature Special

### 1. Gender-Based Safety
- Male students only see male rides
- Female students only see female rides
- Ensures safe ride-sharing environment

### 2. Automatic Seat Management
- Seats automatically reduce when request accepted
- Ride status changes to FULL when no seats left
- Prevents over-booking

### 3. Separate from Auto Bookings
- Completely independent system
- Different tables in database
- Separate history tracking

### 4. Easy to Use
- Prominent section on dashboard
- Simple 3-button interface
- Clear visual feedback

### 5. Real Contact Info
- See passenger phone numbers after acceptance
- Direct communication possible
- Build trust before ride

---

## Testing Checklist

✅ Login as student  
✅ Update profile with gender  
✅ See green "Ride Sharing" section on dashboard  
✅ Click "Offer a Ride" and create a ride  
✅ Click "My Rides" and see your ride  
✅ Login as different student (same gender)  
✅ Click "Find a Ride" and see available rides  
✅ Click "Request Ride" and send request  
✅ Login back as first student  
✅ Click "View Requests" and see the request  
✅ Click "Accept" and see seats reduce  
✅ See passenger contact info  
✅ Click "Complete Ride" when done  

---

**Status**: FULLY IMPLEMENTED AND VISIBLE  
**Ready to Test**: YES  
**Location**: Student Dashboard → Ride Sharing Section
