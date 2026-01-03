import { useEffect, useRef, useState } from 'react';

interface VideoBackgroundProps {
  videoUrl?: string;
  overlayOpacity?: number;
}

export default function VideoBackground({ videoUrl, overlayOpacity = 0.6 }: VideoBackgroundProps) {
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

  // Animated gradient fallback if no video or video fails
  if (!videoUrl || videoError) {
    return (
      <div className="fixed inset-0 w-full h-full overflow-hidden -z-10">
        {/* Animated gradient background */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-blue-700 to-orange-600 animate-gradient-shift" />
        
        {/* Moving shapes for dynamic effect */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-float-slow" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-orange-500/20 rounded-full blur-3xl animate-float-slower" />
          <div className="absolute top-1/2 left-1/2 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl animate-float" />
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
