# 🚀 Quick Start Guide - MBU Auto Booking Platform

## What's New? (Latest Updates)

### 1. ✅ Cancel Booking
Students can now cancel their pending or confirmed bookings with a confirmation dialog.

### 2. ✅ Dark Mode
Toggle between Light, Dark, and System themes using the sun/moon icon in the header.

### 3. ✅ Better Error Handling
Improved error messages when a booking is already accepted by another driver, with automatic refresh.

---

## How to Use the Application

### For Students

#### 1. Sign Up / Sign In
- Go to the login page
- Use Email/Password authentication (works immediately)
- Or set up Google OAuth (see SETUP_GOOGLE_OAUTH.md)

#### 2. Complete Your Profile
- Choose "I'm a Student"
- Fill in your details:
  - Name
  - MBU ID
  - Phone number
  - Emergency contact
- Save your profile

#### 3. Add Home Address
- Go to "Manage Addresses"
- Add your home address
- You can add multiple addresses (Home, Hostel, Relative)

#### 4. Book a Ride
- Click "Book a Ride"
- Select pickup and drop locations
  - One must be MBU
  - Use saved addresses for quick selection
- Choose booking type:
  - **Instant**: Get a ride now
  - **Scheduled**: Book for later
- Select payment mode:
  - **Cash**: Pay the driver directly
  - **Credits**: Use pre-purchased credits
  - **Subscription**: Use your monthly plan
- Click "Book Auto"

#### 5. Cancel a Booking
- Go to your dashboard
- Find the booking you want to cancel
- Click the "Cancel" button (only for pending/confirmed bookings)
- Confirm cancellation
- Booking status changes to "cancelled"

#### 6. Track Your Ride
- View booking status on dashboard
- See driver details when assigned
- End ride when you reach destination

### For Drivers

#### 1. Sign Up / Sign In
- Use Email/Password or Google OAuth
- Choose "I'm a Driver"
- Fill in your details:
  - Name
  - Phone number
  - Vehicle number

#### 2. View Ride Requests
- Dashboard shows all pending bookings
- Auto-refreshes every 5 seconds
- Get notifications for new requests

#### 3. Accept a Ride
- Click "Accept Ride" on any request
- If successful: Arrive within 30 seconds
- If already accepted: Dashboard auto-refreshes

#### 4. Complete the Ride
- Pick up the student
- Drive to destination
- Mark ride as completed

---

## Theme Switching

### How to Change Theme
1. Click the sun/moon icon in the header
2. Select your preferred theme:
   - **Light**: Bright theme for daytime
   - **Dark**: Dark theme for nighttime
   - **System**: Follows your device theme

### Theme Persistence
- Your theme choice is saved automatically
- Persists across browser sessions
- Works on all pages

---

## Understanding Booking Status

### Student View
- **Pending**: Waiting for driver to accept
- **Confirmed**: Driver accepted, arriving soon
- **In Progress**: Ride is ongoing
- **Completed**: Ride finished
- **Cancelled**: Booking was cancelled

### Driver View
- **Pending**: Available to accept
- **Confirmed**: You accepted, need to arrive
- **In Progress**: Ride is ongoing
- **Completed**: Ride finished

---

## Common Scenarios

### Scenario 1: Booking Already Accepted
**What happens:**
- You try to accept a booking
- Another driver accepted it first
- You see an error message
- Dashboard auto-refreshes
- Booking disappears

**This is normal!** Multiple drivers can see the same booking, but only one can accept it.

### Scenario 2: Cancelling a Booking
**As Student:**
1. Create a booking
2. Change your mind
3. Click "Cancel" button
4. Confirm cancellation
5. Booking is cancelled

**Note:** You can only cancel pending or confirmed bookings. Completed bookings cannot be cancelled.

### Scenario 3: Real-time Updates
**Cross-Device Sync:**
- Student creates booking on laptop
- Driver sees it on mobile within 5 seconds
- Driver accepts on mobile
- Student sees update on laptop within 5 seconds

---

## Payment Modes Explained

### Cash Payment
- Pay the driver directly
- Available for all routes
- No pre-purchase needed

### Credits
- Buy credits in advance
- Each ride = 1 credit
- Only for home ↔ MBU routes
- Credits never expire

### Subscription
- Monthly/weekly unlimited rides
- Only for home ↔ MBU routes
- Best value for regular commuters

---

## Tips & Tricks

### For Students
- ✅ Save multiple addresses for quick booking
- ✅ Use subscriptions if you travel daily
- ✅ Cancel bookings you don't need
- ✅ Add emergency contact for safety

### For Drivers
- ✅ Keep dashboard open for new requests
- ✅ Accept quickly to avoid conflicts
- ✅ Arrive within 30 seconds after accepting
- ✅ Use manual refresh if needed

---

## Troubleshooting

### Can't see bookings as driver?
- Check if you're signed in as driver (not student)
- Wait up to 5 seconds for auto-refresh
- Click the "Refresh" button manually
- Check your internet connection

### Can't cancel booking?
- Only pending/confirmed bookings can be cancelled
- Completed bookings cannot be cancelled
- Make sure you're the student who created it

### Theme not changing?
- Clear browser cache
- Try a different browser
- Check if JavaScript is enabled

### Booking acceptance error?
- This means another driver accepted it first
- Wait for new bookings
- Dashboard will auto-refresh

---

## Quick Links

- **Authentication Guide**: `HOW_TO_LOGIN.md`
- **Booking Sync Fix**: `BOOKING_SYNC_FIXED.md`
- **Latest Updates**: `LATEST_UPDATES.md`
- **Google OAuth Setup**: `SETUP_GOOGLE_OAUTH.md`

---

## Support

### Need Help?
1. Check the documentation files
2. Review the troubleshooting section
3. Check browser console for errors
4. Try in incognito/private mode

### Reporting Issues
When reporting issues, include:
- What you were trying to do
- What happened instead
- Your role (student/driver)
- Browser and device info

---

## Summary

✅ **Easy to use** - Simple interface for students and drivers  
✅ **Real-time sync** - Updates every 5 seconds  
✅ **Cancel bookings** - Students can cancel anytime  
✅ **Dark mode** - Comfortable viewing in any light  
✅ **Better errors** - Clear messages and auto-refresh  

**Start using the MBU Auto Booking Platform now!**

---

**Last Updated:** 2025-12-28  
**Version:** 1.1.0  
**Status:** ✅ Fully Functional
