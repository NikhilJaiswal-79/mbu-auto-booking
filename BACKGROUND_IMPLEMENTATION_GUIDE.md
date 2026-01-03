# Adding Animated Backgrounds to Pages

## Overview
This guide explains how to add beautiful animated backgrounds to any page in the MBU Auto Booking Platform.

## Available Themes

The VideoBackground component supports 8 different themes:

1. **login** - Blue to orange (trust & action) - For login/auth pages
2. **dashboard** - Blue to purple (professional & dynamic) - For dashboard pages
3. **booking** - Green to blue (success & trust) - For booking/ride pages
4. **payment** - Purple to pink (premium & secure) - For payment/subscription pages
5. **profile** - Teal to cyan (calm & personal) - For profile/settings pages
6. **history** - Indigo to blue (data & records) - For history/records pages
7. **driver** - Orange to red (energy & action) - For driver-specific pages
8. **neutral** - Gray to slate (minimal & clean) - For generic pages

## Implementation Steps

### Step 1: Import the Component

Add this import at the top of your page file:

```typescript
import VideoBackground from '@/components/ui/VideoBackground';
```

### Step 2: Modify the Main Container

Find your main return statement and wrap the content:

**Before:**
```tsx
return (
  <div className="min-h-screen bg-gradient-to-br from-primary/5 to-accent/5">
    <div className="container py-8">
      {/* Your content */}
    </div>
  </div>
);
```

**After:**
```tsx
return (
  <div className="min-h-screen relative">
    <VideoBackground theme="dashboard" overlayOpacity={0.7} />
    <div className="container py-8 relative z-10">
      {/* Your content */}
    </div>
  </div>
);
```

### Step 3: Key Changes

1. **Remove background classes** from the main div (bg-gradient-*, from-*, via-*, to-*)
2. **Add `relative`** to the main div
3. **Add VideoBackground component** right after the opening div
4. **Add `relative z-10`** to the container div to ensure content appears above background

## Examples

### Student Dashboard
```tsx
<div className="min-h-screen relative">
  <VideoBackground theme="dashboard" overlayOpacity={0.7} />
  <div className="container py-8 space-y-8 relative z-10">
    {/* Dashboard content */}
  </div>
</div>
```

### Booking Page
```tsx
<div className="min-h-screen relative">
  <VideoBackground theme="booking" overlayOpacity={0.7} />
  <div className="container mx-auto py-8 px-4 relative z-10">
    {/* Booking form */}
  </div>
</div>
```

### Payment/Subscription Page
```tsx
<div className="min-h-screen relative">
  <VideoBackground theme="payment" overlayOpacity={0.7} />
  <div className="container mx-auto py-8 px-4 relative z-10">
    {/* Payment options */}
  </div>
</div>
```

### Profile Page
```tsx
<div className="min-h-screen relative">
  <VideoBackground theme="profile" overlayOpacity={0.7} />
  <div className="container mx-auto py-8 px-4 relative z-10">
    {/* Profile form */}
  </div>
</div>
```

### Driver Dashboard
```tsx
<div className="min-h-screen relative">
  <VideoBackground theme="driver" overlayOpacity={0.7} />
  <div className="container py-8 space-y-8 relative z-10">
    {/* Driver content */}
  </div>
</div>
```

## Customization

### Adjust Overlay Opacity

The `overlayOpacity` prop controls how dark the overlay is (0 = transparent, 1 = completely black):

```tsx
<VideoBackground theme="dashboard" overlayOpacity={0.5} />  {/* Lighter */}
<VideoBackground theme="dashboard" overlayOpacity={0.7} />  {/* Default */}
<VideoBackground theme="dashboard" overlayOpacity={0.9} />  {/* Darker */}
```

### Use Video Instead of Gradient

If you have a video URL, you can use it instead of the animated gradient:

```tsx
<VideoBackground 
  videoUrl="https://example.com/video.mp4" 
  theme="dashboard"  {/* Used as fallback if video fails */}
  overlayOpacity={0.7} 
/>
```

## Pages Already Updated

✅ LoginPage - login theme
✅ StudentDashboard - dashboard theme
✅ BookRidePage - booking theme
✅ SubscriptionPage - payment theme
✅ CreditsPage - payment theme
✅ StudentProfilePage - profile theme
✅ RideHistoryPage - history theme
✅ MyRidesPage - history theme
✅ AddressesPage - profile theme
✅ TimetableManagement - dashboard theme
✅ BrowseRidesPage - booking theme
✅ OfferRidePage - booking theme
✅ QuizPage - neutral theme
✅ DriverDashboard - driver theme
✅ DriverProfilePage - profile theme
✅ DriverHistoryPage - history theme
✅ RoleSelectionPage - login theme

## Troubleshooting

### Content Not Visible
- Make sure you added `relative z-10` to the container div
- Check that the overlay opacity isn't too high

### Background Not Showing
- Verify the import statement is correct
- Check that the VideoBackground component is inside the main div
- Ensure the main div has `relative` class

### Layout Issues
- The VideoBackground uses `fixed` positioning and `-z-10`, so it won't affect layout
- Content should flow normally with `relative z-10` on the container

## Technical Details

The VideoBackground component:
- Uses CSS animations for smooth gradient transitions
- Includes floating shapes for dynamic visual effect
- Automatically falls back to gradient if video fails to load
- Optimized for performance with GPU-accelerated animations
- Responsive and works on all screen sizes

## Animation Details

- **Gradient shift**: 15-second cycle
- **Float animations**: 20-30 second cycles
- **Blur effect**: 3xl blur on shapes for soft appearance
- **Opacity**: Shapes use 10-20% opacity for subtle effect

---

**Last Updated**: December 28, 2025
