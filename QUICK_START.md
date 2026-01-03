# 🚀 Quick Start Guide - MBU Auto Booking Platform

## What's New? (Latest Updates)

### 1. ✅ Fast Animated Backgrounds
- **5-second gradient animations** (clearly visible dynamic backgrounds)
- **8-12 second shape animations** with rotation and pulse effects
- **4 animated shapes per page** for maximum visual impact
- **8 different color themes** for different page types

### 2. ✅ Cancel Booking
Students can now cancel their pending or confirmed bookings with a confirmation dialog.

### 3. ✅ Dark Mode
Toggle between Light, Dark, and System themes using the sun/moon icon in the header.

### 4. ✅ Better Error Handling
Improved error messages when a booking is already accepted by another driver, with automatic refresh.

---

## 🎨 Background Animation Details

### Speed Settings (Now Much Faster!)
- **Gradient shift**: 5 seconds (was 15s) - **3x faster!**
- **Float animations**: 8-12 seconds (was 20-30s) - **2-3x faster!**
- **Pulse glow**: 4 seconds (new feature!)

### Visibility Improvements
- ✅ Increased shape opacity (30% instead of 20%)
- ✅ Added 4th shape with pulse animation to each theme
- ✅ Added rotation animations (0-360 degrees)
- ✅ Larger background size (400% instead of 200%)
- ✅ More keyframes for smoother, more visible transitions

### How to Make Even Faster

Edit `/src/index.css` line 163-182:

```css
/* Current: 5 seconds */
.animate-gradient-shift {
  animation: gradient-shift 5s ease-in-out infinite;
}

/* Make faster: 3 seconds */
.animate-gradient-shift {
  animation: gradient-shift 3s ease-in-out infinite;
}

/* Make slower: 10 seconds */
.animate-gradient-shift {
  animation: gradient-shift 10s ease-in-out infinite;
}
```

---

## 🔐 Google Authentication Setup

### Quick Answer: You Need to Set It Up Manually (5-10 minutes)

**The code is ready** - I've already implemented Google Sign-In in your app. You just need to enable it in Supabase.

### Option 1: Quick Setup (For Testing)
1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. Go to **Authentication** → **Providers**
4. Click **Google**
5. Toggle **"Enable Google provider"** to ON
6. Choose: **"Use Supabase's Google OAuth credentials"**
7. Click **Save**
8. ✅ Done! Google Sign-In works immediately

### Option 2: Production Setup (Your Own Credentials)
See detailed guide: `GOOGLE_AUTH_SETUP_GUIDE.md`

### Alternative: Use Email/Password (Works Now!)
No setup needed - just sign up with email and password:
1. Open app: `http://localhost:5173`
2. Click **"Sign Up"** tab
3. Enter email: `student@test.com`
4. Enter password: `test123`
5. Click **"Sign Up"**
6. Sign in and start using!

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
