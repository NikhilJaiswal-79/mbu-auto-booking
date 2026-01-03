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
    console.log('🌤️ Weather function called - fetching MBU campus weather');
    
    // Fetch weather data from OpenWeather API
    const weatherUrl = `https://api-integrations.appmedo.com/app-8jbyerrqc64h/api-baBwZ1oA8Qz9/data/2.5/weather?lat=${MBU_LATITUDE}&lon=${MBU_LONGITUDE}&units=metric`;

    console.log('📡 Calling OpenWeather API...');
    const response = await fetch(weatherUrl, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      console.error(`❌ Weather API error: ${response.status} ${response.statusText}`);
      throw new Error(`Weather API error: ${response.status} ${response.statusText}`);
    }

    const weatherData: WeatherResponse = await response.json();
    console.log('✅ Weather data fetched successfully');

    // Extract relevant data
    const temperature = Math.round(weatherData.main.temp);
    const weatherMain = weatherData.weather[0]?.main || 'Clear';
    const condition = mapWeatherCondition(weatherMain);
    const emoji = getWeatherEmoji(condition);

    // Return simplified weather data
    const result = {
      location: 'Mohan Babu University',
      temperature,
      condition,
      emoji,
      lastUpdated: new Date().toISOString(),
    };

    console.log('📤 Returning weather data:', result);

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
