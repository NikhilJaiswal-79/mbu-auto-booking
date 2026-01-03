import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MapPin, Thermometer, Cloud, RefreshCw } from 'lucide-react';
import { supabase } from '@/db/supabase';

interface WeatherData {
  location: string;
  temperature: number;
  condition: string;
  emoji: string;
  lastUpdated: string;
  forecast?: Array<{
    time: string;
    temperature: number;
    condition: string;
    emoji: string;
  }>;
}

export default function WeatherCard() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchWeather();
  }, []);

  const fetchWeather = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log('🌤️ Fetching weather data for MBU campus...');
      
      // Use fetch API directly with proper authorization
      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
      const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
      
      const response = await fetch(`${supabaseUrl}/functions/v1/get-weather`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${supabaseAnonKey}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Weather fetch error:', response.status, errorText);
        throw new Error(`Failed to fetch weather: ${response.status}`);
      }

      const data = await response.json();
      console.log('✅ Weather data received:', data);
      setWeather(data);
    } catch (err) {
      console.error('❌ Error fetching weather:', err);
      setError('Unable to load weather');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card className="w-full">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-full bg-muted animate-pulse" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-32 bg-muted rounded animate-pulse" />
              <div className="h-3 w-24 bg-muted rounded animate-pulse" />
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error || !weather) {
    return (
      <Card className="w-full border-muted">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 text-muted-foreground">
              <Cloud className="h-8 w-8" />
              <div>
                <p className="text-sm font-medium">Weather Unavailable</p>
                <p className="text-xs">Unable to load current weather</p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={fetchWeather}
              disabled={loading}
              className="gap-2"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              Retry
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20">
      <CardContent className="p-4 space-y-4">
        {/* Current Weather */}
        <div className="flex items-center justify-between">
          {/* Location */}
          <div className="flex items-center gap-2 flex-1">
            <MapPin className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium text-foreground">{weather.location}</span>
          </div>

          {/* Temperature */}
          <div className="flex items-center gap-2 px-3">
            <Thermometer className="h-5 w-5 text-accent" />
            <span className="text-2xl font-bold text-foreground">{weather.temperature}°C</span>
          </div>

          {/* Condition */}
          <div className="flex items-center gap-2 flex-1 justify-end">
            <span className="text-2xl">{weather.emoji}</span>
            <span className="text-sm font-medium text-foreground">{weather.condition}</span>
          </div>
        </div>

        {/* 12-Hour Forecast */}
        {weather.forecast && weather.forecast.length > 0 && (
          <div className="border-t border-border pt-3">
            <div className="text-xs font-medium text-muted-foreground mb-2">Next 12 Hours</div>
            <div className="grid grid-cols-6 gap-2">
              {weather.forecast.map((item, index) => (
                <div key={index} className="flex flex-col items-center gap-1 p-2 rounded-lg bg-muted/50">
                  <span className="text-xs font-medium text-foreground">{item.time}</span>
                  <span className="text-lg">{item.emoji}</span>
                  <span className="text-sm font-semibold text-foreground">{item.temperature}°</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
