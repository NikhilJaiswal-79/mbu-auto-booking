import { useEffect, useRef, useState } from 'react';

export type BackgroundTheme = 
  | 'login'           // Blue to orange (trust & action)
  | 'dashboard'       // Blue to purple (professional & dynamic)
  | 'booking'         // Green to blue (success & trust)
  | 'payment'         // Purple to pink (premium & secure)
  | 'profile'         // Teal to cyan (calm & personal)
  | 'history'         // Indigo to blue (data & records)
  | 'driver'          // Yellow to amber (gold & premium)
  | 'neutral';        // Gray to slate (minimal & clean)

interface VideoBackgroundProps {
  videoUrl?: string;
  overlayOpacity?: number;
  theme?: BackgroundTheme;
}

const themeConfigs = {
  login: {
    gradient: 'from-blue-600 via-blue-700 to-orange-600',
    shapes: [
      { color: 'bg-blue-500/30', position: 'top-1/4 left-1/4', animation: 'animate-float-slow' },
      { color: 'bg-orange-500/30', position: 'bottom-1/4 right-1/4', animation: 'animate-float-slower' },
      { color: 'bg-blue-400/20', position: 'top-1/2 left-1/2', animation: 'animate-float' },
      { color: 'bg-orange-400/25', position: 'bottom-1/3 left-1/3', animation: 'animate-pulse-glow' },
    ]
  },
  dashboard: {
    gradient: 'from-blue-600 via-purple-600 to-blue-700',
    shapes: [
      { color: 'bg-blue-500/30', position: 'top-1/3 left-1/4', animation: 'animate-float' },
      { color: 'bg-purple-500/30', position: 'bottom-1/3 right-1/3', animation: 'animate-float-slow' },
      { color: 'bg-indigo-400/25', position: 'top-2/3 right-1/4', animation: 'animate-float-slower' },
      { color: 'bg-purple-400/20', position: 'bottom-1/2 left-1/2', animation: 'animate-pulse-glow' },
    ]
  },
  booking: {
    gradient: 'from-green-600 via-teal-600 to-blue-600',
    shapes: [
      { color: 'bg-green-500/30', position: 'top-1/4 right-1/4', animation: 'animate-float-slower' },
      { color: 'bg-blue-500/30', position: 'bottom-1/3 left-1/4', animation: 'animate-float' },
      { color: 'bg-teal-400/25', position: 'top-1/2 left-1/3', animation: 'animate-float-slow' },
      { color: 'bg-green-400/20', position: 'bottom-1/2 right-1/3', animation: 'animate-pulse-glow' },
    ]
  },
  payment: {
    gradient: 'from-purple-600 via-pink-600 to-purple-700',
    shapes: [
      { color: 'bg-purple-500/30', position: 'top-1/4 left-1/3', animation: 'animate-float' },
      { color: 'bg-pink-500/30', position: 'bottom-1/4 right-1/4', animation: 'animate-float-slower' },
      { color: 'bg-fuchsia-400/25', position: 'top-2/3 left-1/4', animation: 'animate-float-slow' },
      { color: 'bg-pink-400/20', position: 'bottom-1/2 left-1/2', animation: 'animate-pulse-glow' },
    ]
  },
  profile: {
    gradient: 'from-teal-600 via-cyan-600 to-blue-600',
    shapes: [
      { color: 'bg-teal-500/30', position: 'top-1/3 right-1/3', animation: 'animate-float-slow' },
      { color: 'bg-cyan-500/30', position: 'bottom-1/4 left-1/4', animation: 'animate-float' },
      { color: 'bg-blue-400/25', position: 'top-1/2 right-1/4', animation: 'animate-float-slower' },
      { color: 'bg-cyan-400/20', position: 'bottom-1/3 right-1/2', animation: 'animate-pulse-glow' },
    ]
  },
  history: {
    gradient: 'from-indigo-600 via-blue-600 to-indigo-700',
    shapes: [
      { color: 'bg-indigo-500/30', position: 'top-1/4 left-1/4', animation: 'animate-float-slower' },
      { color: 'bg-blue-500/30', position: 'bottom-1/3 right-1/3', animation: 'animate-float-slow' },
      { color: 'bg-violet-400/25', position: 'top-2/3 left-1/3', animation: 'animate-float' },
      { color: 'bg-indigo-400/20', position: 'bottom-1/2 left-1/2', animation: 'animate-pulse-glow' },
    ]
  },
  driver: {
    gradient: 'from-yellow-600 via-amber-600 to-yellow-700',
    shapes: [
      { color: 'bg-yellow-500/30', position: 'top-1/3 left-1/3', animation: 'animate-float' },
      { color: 'bg-amber-500/30', position: 'bottom-1/4 right-1/4', animation: 'animate-float-slow' },
      { color: 'bg-yellow-400/25', position: 'top-1/2 right-1/3', animation: 'animate-float-slower' },
      { color: 'bg-amber-400/20', position: 'bottom-1/3 left-1/2', animation: 'animate-pulse-glow' },
    ]
  },
  neutral: {
    gradient: 'from-gray-700 via-slate-700 to-gray-800',
    shapes: [
      { color: 'bg-gray-500/25', position: 'top-1/4 left-1/4', animation: 'animate-float-slow' },
      { color: 'bg-slate-500/25', position: 'bottom-1/3 right-1/3', animation: 'animate-float-slower' },
      { color: 'bg-zinc-400/20', position: 'top-1/2 left-1/2', animation: 'animate-float' },
      { color: 'bg-gray-400/15', position: 'bottom-1/2 right-1/2', animation: 'animate-pulse-glow' },
    ]
  }
};

export default function VideoBackground({ 
  videoUrl, 
  overlayOpacity = 0.6,
  theme = 'dashboard'
}: VideoBackgroundProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoError, setVideoError] = useState(false);

  useEffect(() => {
    // Ensure video plays on mount
    if (videoRef.current && videoUrl) {
      videoRef.current.play().catch((error) => {
        console.log('Video autoplay failed:', error);
        setVideoError(true);
      });
    }
  }, [videoUrl]);

  const config = themeConfigs[theme];

  // Animated gradient fallback if no video or video fails
  if (!videoUrl || videoError) {
    return (
      <div className="fixed inset-0 w-full h-full overflow-hidden -z-10">
        {/* Animated gradient background */}
        <div className={`absolute inset-0 bg-gradient-to-br ${config.gradient} animate-gradient-shift`} />
        
        {/* Moving shapes for dynamic effect */}
        <div className="absolute inset-0 overflow-hidden">
          {config.shapes.map((shape, index) => (
            <div
              key={index}
              className={`absolute w-96 h-96 ${shape.color} ${shape.position} ${shape.animation} rounded-full blur-3xl`}
            />
          ))}
        </div>

        {/* Dark overlay for text readability */}
        <div
          className="absolute inset-0 bg-black"
          style={{ opacity: overlayOpacity }}
        />
      </div>
    );
  }

  return (
    <div className="fixed inset-0 w-full h-full overflow-hidden -z-10">
      {/* Video element */}
      <video
        ref={videoRef}
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover"
        style={{ objectFit: 'cover' }}
        onError={() => setVideoError(true)}
      >
        <source src={videoUrl} type="video/mp4" />
        Your browser does not support the video tag.
      </video>

      {/* Dark overlay for text readability */}
      <div
        className="absolute inset-0 bg-black"
        style={{ opacity: overlayOpacity }}
      />
    </div>
  );
}
