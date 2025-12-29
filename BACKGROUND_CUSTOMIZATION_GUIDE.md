# 🎨 Complete Background Customization Guide

## 📋 Table of Contents
1. [Gemini API Key Setup](#gemini-api-key-setup)
2. [Background Types Supported](#background-types-supported)
3. [How to Change Background](#how-to-change-background)
4. [Dynamic vs Static Backgrounds](#dynamic-vs-static-backgrounds)
5. [Upload Custom Background](#upload-custom-background)

---

## 🔑 Gemini API Key Setup

### ✅ Your API Key is Connected!

The application is configured to use `GEMINI_API_KEY` from Supabase Edge Function secrets.

### How to Verify It's Working:

1. **Go to Timetable Page**:
   - Navigate to `/student/timetable`
   - Click the **"Test"** button at the top
   - You should see a **green "PASS"** badge

2. **If Test Fails**:
   - Check Supabase Dashboard → Edge Functions → Manage secrets
   - Ensure `GEMINI_API_KEY` is set to your new key
   - Redeploy functions if needed

### Functions Using the API Key:
- ✅ `generate-quiz-question` (v27)
- ✅ `extract-holidays` (v15)
- ✅ `extract-timetable` (v15)

---

## 🎨 Background Types Supported

### ✅ Fully Supported:

| Type | Support | Performance | Example |
|------|---------|-------------|---------|
| **Solid Colors** | ✅ Yes | Excellent | `bg-blue-500` |
| **Gradients (Static)** | ✅ Yes | Excellent | Linear, radial, conic |
| **Gradients (Animated)** | ✅ Yes | Good | Moving gradients |
| **Images (Static)** | ✅ Yes | Good | JPG, PNG, WebP |
| **Images (Patterns)** | ✅ Yes | Good | Repeating patterns |
| **GIF Animations** | ✅ Yes | Fair | Animated GIFs |
| **Video Backgrounds** | ✅ Yes | Fair | MP4, WebM |
| **CSS Animations** | ✅ Yes | Excellent | Keyframe animations |
| **SVG Animations** | ✅ Yes | Excellent | Animated SVGs |
| **Canvas Animations** | ✅ Yes | Good | Particles, waves |

### ❌ Not Recommended:
- Heavy video files (>10MB) - slow loading
- High-resolution GIFs (>5MB) - performance issues
- Complex canvas animations - battery drain on mobile

---

## 🛠️ How to Change Background

### Method 1: Simple Color/Gradient (Easiest)

**Edit `src/index.css`**:

```css
@layer base {
  :root {
    /* Change this line for light mode background */
    --background: 0 0% 100%;  /* Current: White */
  }

  .dark {
    /* Change this line for dark mode background */
    --background: 210 17% 10%;  /* Current: Dark blue-gray */
  }
}
```

**Examples**:

```css
/* Light Blue Background */
--background: 210 100% 97%;

/* Soft Gray Background */
--background: 0 0% 96%;

/* Warm Beige Background */
--background: 40 20% 95%;

/* Cool Mint Background */
--background: 160 30% 96%;
```

---

### Method 2: Gradient Background

**Edit `src/App.tsx`** - Change line 48:

**Current**:
```tsx
<div className="flex flex-col min-h-screen">
```

**Option 1: Static Gradient**:
```tsx
<div className="flex flex-col min-h-screen bg-gradient-to-br from-blue-50 via-white to-orange-50">
```

**Option 2: Animated Gradient**:
```tsx
<div className="flex flex-col min-h-screen animated-gradient">
```

Then add to `src/index.css`:
```css
@layer utilities {
  .animated-gradient {
    background: linear-gradient(
      -45deg,
      hsl(207, 90%, 95%),
      hsl(207, 90%, 98%),
      hsl(36, 100%, 95%),
      hsl(36, 100%, 98%)
    );
    background-size: 400% 400%;
    animation: gradient 15s ease infinite;
  }

  @keyframes gradient {
    0% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
    100% { background-position: 0% 50%; }
  }
}
```

---

### Method 3: Image Background

**Edit `src/App.tsx`** - Change line 48:

```tsx
<div 
  className="flex flex-col min-h-screen bg-cover bg-center bg-fixed"
  style={{
    backgroundImage: "url('https://your-image-url.com/background.jpg')"
  }}
>
```

**With Overlay** (for better text readability):
```tsx
<div 
  className="flex flex-col min-h-screen bg-cover bg-center bg-fixed relative"
  style={{
    backgroundImage: "url('https://your-image-url.com/background.jpg')"
  }}
>
  <div className="absolute inset-0 bg-white/80 dark:bg-black/80"></div>
  <div className="relative z-10">
    {/* Your content */}
  </div>
</div>
```

---

### Method 4: Video Background

**Edit `src/App.tsx`** - Change line 48:

```tsx
<div className="flex flex-col min-h-screen relative overflow-hidden">
  <video
    autoPlay
    loop
    muted
    playsInline
    className="absolute inset-0 w-full h-full object-cover -z-10"
  >
    <source src="https://your-video-url.com/background.mp4" type="video/mp4" />
  </video>
  <div className="absolute inset-0 bg-white/70 dark:bg-black/70 -z-5"></div>
  <div className="relative z-10">
    {/* Your content */}
  </div>
</div>
```

---

### Method 5: Pattern Background

**Edit `src/index.css`**:

```css
@layer utilities {
  .pattern-dots {
    background-color: hsl(var(--background));
    background-image: radial-gradient(hsl(var(--primary) / 0.1) 1px, transparent 1px);
    background-size: 20px 20px;
  }

  .pattern-grid {
    background-color: hsl(var(--background));
    background-image: 
      linear-gradient(hsl(var(--border)) 1px, transparent 1px),
      linear-gradient(90deg, hsl(var(--border)) 1px, transparent 1px);
    background-size: 50px 50px;
  }

  .pattern-diagonal {
    background-color: hsl(var(--background));
    background-image: repeating-linear-gradient(
      45deg,
      transparent,
      transparent 10px,
      hsl(var(--primary) / 0.05) 10px,
      hsl(var(--primary) / 0.05) 20px
    );
  }
}
```

Then in `src/App.tsx`:
```tsx
<div className="flex flex-col min-h-screen pattern-dots">
```

---

## 🎬 Dynamic vs Static Backgrounds

### ✅ Static Backgrounds
**Supported**: Yes  
**Performance**: Excellent  
**Battery Impact**: None  
**Examples**:
- Solid colors
- Static gradients
- Images (JPG, PNG, WebP)
- Patterns

**Best For**:
- Professional look
- Fast loading
- Mobile devices
- Battery efficiency

---

### ✅ Dynamic Backgrounds (Moving/Animated)
**Supported**: Yes  
**Performance**: Good to Fair  
**Battery Impact**: Low to Medium  
**Examples**:
- Animated gradients (CSS)
- GIF images
- Video backgrounds
- Canvas animations
- SVG animations

**Best For**:
- Modern, engaging look
- Desktop/laptop users
- High-end devices
- Marketing pages

**Performance Tips**:
1. **Animated Gradients**: Best performance (CSS-only)
2. **GIF Images**: Keep under 2MB
3. **Video Backgrounds**: Use compressed MP4, under 5MB
4. **Canvas Animations**: Use requestAnimationFrame
5. **Add Toggle**: Let users disable animations

---

## 📤 Upload Custom Background

### Option 1: I Can Implement Upload Feature

I can create a background customization feature where you can:
1. Upload image/video
2. Store in Supabase Storage
3. Apply to entire app
4. Save user preference
5. Toggle between backgrounds

**Would you like me to implement this?**

---

### Option 2: Use External URL (Quick)

**If you have an image/video URL**:

1. **Edit `src/App.tsx`** - Line 48:
```tsx
<div 
  className="flex flex-col min-h-screen bg-cover bg-center bg-fixed"
  style={{
    backgroundImage: "url('YOUR_IMAGE_URL_HERE')"
  }}
>
```

2. **For video**:
```tsx
<div className="flex flex-col min-h-screen relative">
  <video
    autoPlay
    loop
    muted
    playsInline
    className="absolute inset-0 w-full h-full object-cover -z-10"
  >
    <source src="YOUR_VIDEO_URL_HERE" type="video/mp4" />
  </video>
  <div className="absolute inset-0 bg-white/70 dark:bg-black/70"></div>
  {/* Content */}
</div>
```

---

## 🎨 Recommended Background Templates

### Template 1: Professional Blue Gradient (Animated)
```css
/* Add to src/index.css */
.bg-professional {
  background: linear-gradient(
    -45deg,
    #1e3a8a,
    #3b82f6,
    #60a5fa,
    #93c5fd
  );
  background-size: 400% 400%;
  animation: gradient 15s ease infinite;
}
```

### Template 2: Warm Sunset (Animated)
```css
.bg-sunset {
  background: linear-gradient(
    -45deg,
    #ff9800,
    #ff5722,
    #f44336,
    #e91e63
  );
  background-size: 400% 400%;
  animation: gradient 15s ease infinite;
}
```

### Template 3: Cool Ocean (Animated)
```css
.bg-ocean {
  background: linear-gradient(
    -45deg,
    #006064,
    #0097a7,
    #00bcd4,
    #4dd0e1
  );
  background-size: 400% 400%;
  animation: gradient 15s ease infinite;
}
```

### Template 4: Subtle Pattern (Static)
```css
.bg-pattern {
  background-color: #f8fafc;
  background-image: radial-gradient(#e2e8f0 1px, transparent 1px);
  background-size: 20px 20px;
}
```

---

## 🚀 Quick Start: Change Background Now

### Step 1: Choose Your Style

**Option A: Animated Gradient** (Recommended)
1. Copy the CSS from "Template 1" above
2. Paste into `src/index.css` (at the end)
3. Edit `src/App.tsx` line 48:
   ```tsx
   <div className="flex flex-col min-h-screen bg-professional">
   ```

**Option B: Static Image**
1. Find an image URL (or upload to Supabase Storage)
2. Edit `src/App.tsx` line 48:
   ```tsx
   <div 
     className="flex flex-col min-h-screen bg-cover bg-center"
     style={{ backgroundImage: "url('YOUR_URL')" }}
   >
   ```

**Option C: Video Background**
1. Find a video URL (MP4, under 5MB)
2. Use the video background code from Method 4 above

### Step 2: Test
1. Save files
2. Hard refresh: `Ctrl + Shift + R`
3. Check both light and dark modes

### Step 3: Adjust
- Too bright? Add overlay: `bg-white/80`
- Too dark? Lighten overlay: `bg-white/50`
- Too distracting? Reduce animation speed: `15s` → `30s`

---

## 📊 Summary

| Feature | Supported | Performance | Recommendation |
|---------|-----------|-------------|----------------|
| **Static Colors** | ✅ Yes | ⭐⭐⭐⭐⭐ | Best for mobile |
| **Static Gradients** | ✅ Yes | ⭐⭐⭐⭐⭐ | Professional look |
| **Animated Gradients** | ✅ Yes | ⭐⭐⭐⭐ | Modern & smooth |
| **Static Images** | ✅ Yes | ⭐⭐⭐⭐ | Good balance |
| **GIF Animations** | ✅ Yes | ⭐⭐⭐ | Keep small |
| **Video Backgrounds** | ✅ Yes | ⭐⭐ | Desktop only |
| **Canvas Animations** | ✅ Yes | ⭐⭐⭐ | Custom effects |

---

## 💡 Next Steps

**Tell me what you'd like**:

1. **"Implement animated gradient"** - I'll add it now
2. **"Add video background"** - I'll implement it
3. **"Create upload feature"** - I'll build background uploader
4. **"Show me more templates"** - I'll provide more options
5. **"Use this image: [URL]"** - I'll apply it immediately

**Or describe your vision**:
- "I want a moving blue ocean background"
- "I want to upload my own video"
- "I want a subtle pattern that doesn't distract"
- "I want users to choose their own background"

---

**Your Gemini API Key**: ✅ Ready to test with the "Test" button!  
**Background Options**: ✅ All types supported (static & dynamic)  
**Upload Feature**: ✅ Can be implemented if you want  
**Next**: Tell me which background style you prefer!
