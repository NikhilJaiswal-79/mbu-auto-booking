// Edge Function to fetch weather data for MBU campus
// Uses OpenWeather API to get current weather conditions

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// MBU Campus coordinates (Mohan Babu University, Rangampeta, Chittoor, Andhra Pradesh)
const MBU_LATITUDE = 13.2172;
const MBU_LONGITUDE = 79.1003;

interface WeatherResponse {
  coord: { lon: number; lat: number };
  weather: Array<{
    id: number;
    main: string;
    description: string;
    icon: string;
  }>;
  main: {
    temp: number;
    feels_like: number;
    temp_min: number;
    temp_max: number;
    pressure: number;
    humidity: number;
  };
  wind: { speed: number; deg: number };
  clouds: { all: number };
  dt: number;
  sys: {
    country: string;
    sunrise: number;
    sunset: number;
  };
  timezone: number;
  id: number;
  name: string;
  cod: number;
}

interface ForecastResponse {
  list: Array<{
    dt: number;
    main: {
      temp: number;
      feels_like: number;
      temp_min: number;
      temp_max: number;
      pressure: number;
      humidity: number;
    };
    weather: Array<{
      id: number;
      main: string;
      description: string;
      icon: string;
    }>;
    clouds: { all: number };
    wind: { speed: number; deg: number };
    dt_txt: string;
  }>;
}

// Map weather conditions to simple labels
function mapWeatherCondition(weatherMain: string): string {
  const conditionMap: { [key: string]: string } = {
    'Clear': 'Sunny',
    'Clouds': 'Cloudy',
    'Rain': 'Rainy',
    'Drizzle': 'Rainy',
    'Thunderstorm': 'Rainy',
    'Snow': 'Snowy',
    'Mist': 'Foggy',
    'Fog': 'Foggy',
    'Haze': 'Foggy',
    'Smoke': 'Foggy',
    'Dust': 'Foggy',
    'Sand': 'Foggy',
  };

  return conditionMap[weatherMain] || 'Cloudy';
}

// Get weather icon emoji
function getWeatherEmoji(condition: string): string {
  const emojiMap: { [key: string]: string } = {
    'Sunny': '☀️',
    'Cloudy': '☁️',
    'Rainy': '🌧️',
    'Foggy': '🌫️',
    'Snowy': '❄️',
  };

  return emojiMap[condition] || '☁️';
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('🌤️ Weather function called - fetching MBU campus weather and forecast');
    
    // Fetch current weather data from OpenWeather API
    const weatherUrl = `https://api-integrations.appmedo.com/app-8jbyerrqc64h/api-baBwZ1oA8Qz9/data/2.5/weather?lat=${MBU_LATITUDE}&lon=${MBU_LONGITUDE}&units=metric`;
    
    // Fetch 12-hour forecast data (using 5-day forecast API, we'll filter to next 12 hours)
    const forecastUrl = `https://api-integrations.appmedo.com/app-8jbyerrqc64h/api-baBwZ1oA8Qz9/data/2.5/forecast?lat=${MBU_LATITUDE}&lon=${MBU_LONGITUDE}&units=metric`;

    console.log('📡 Calling OpenWeather API for current weather and forecast...');
    
    const [weatherResponse, forecastResponse] = await Promise.all([
      fetch(weatherUrl, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
      }),
      fetch(forecastUrl, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
      })
    ]);

    if (!weatherResponse.ok) {
      console.error(`❌ Weather API error: ${weatherResponse.status} ${weatherResponse.statusText}`);
      throw new Error(`Weather API error: ${weatherResponse.status} ${weatherResponse.statusText}`);
    }

    if (!forecastResponse.ok) {
      console.error(`❌ Forecast API error: ${forecastResponse.status} ${forecastResponse.statusText}`);
      throw new Error(`Forecast API error: ${forecastResponse.status} ${forecastResponse.statusText}`);
    }

    const weatherData: WeatherResponse = await weatherResponse.json();
    const forecastData: ForecastResponse = await forecastResponse.json();
    console.log('✅ Weather and forecast data fetched successfully');

    // Extract current weather data
    const temperature = Math.round(weatherData.main.temp);
    const weatherMain = weatherData.weather[0]?.main || 'Clear';
    const condition = mapWeatherCondition(weatherMain);
    const emoji = getWeatherEmoji(condition);

    // Process forecast data - get next 12 hours with 2-hour intervals (6 data points)
    const now = Date.now() / 1000; // Current time in seconds
    const twelveHoursLater = now + (12 * 60 * 60); // 12 hours from now
    
    // Filter forecast data for next 12 hours and take every other entry (2-hour intervals)
    const forecastItems = forecastData.list
      .filter(item => item.dt >= now && item.dt <= twelveHoursLater)
      .slice(0, 6) // Take first 6 entries (covers 12 hours with 2-hour intervals)
      .map(item => {
        const itemWeatherMain = item.weather[0]?.main || 'Clear';
        const itemCondition = mapWeatherCondition(itemWeatherMain);
        const itemEmoji = getWeatherEmoji(itemCondition);
        
        // Format time (HH:MM)
        const date = new Date(item.dt * 1000);
        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');
        
        return {
          time: `${hours}:${minutes}`,
          temperature: Math.round(item.main.temp),
          condition: itemCondition,
          emoji: itemEmoji,
        };
      });

    // Return weather data with forecast
    const result = {
      location: 'Mohan Babu University',
      temperature,
      condition,
      emoji,
      lastUpdated: new Date().toISOString(),
      forecast: forecastItems,
    };

    console.log('📤 Returning weather data with forecast:', result);

    return new Response(JSON.stringify(result), {
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json',
      },
    });
  } catch (error) {
    console.error('❌ Error fetching weather:', error);

    return new Response(
      JSON.stringify({
        error: 'Failed to fetch weather data',
        message: error instanceof Error ? error.message : 'Unknown error',
      }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  }
});
