import { useState, useEffect } from 'react';
import { 
  Sun, 
  Cloud, 
  CloudRain, 
  CloudSnow, 
  CloudLightning, 
  CloudFog, 
  Wind, 
  Droplets,
  Thermometer,
  MapPin,
  Locate
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface WeatherData {
  name: string;
  temperature: number;
  description: string;
  humidity: number;
  windSpeed: number;
  icon: string;
  weatherCode: number;
}

const SidebarWeather = () => {
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [city, setCity] = useState<string>("");

  const API_KEY = "ff40a053f46cbaa94ed0709dae63b6a2";

  const getWeatherIcon = (code: number) => {
    if (code >= 200 && code < 300) return <CloudLightning className="w-8 h-8 text-yellow-500" />;
    if (code >= 300 && code < 400) return <CloudRain className="w-8 h-8 text-blue-400" />;
    if (code >= 500 && code < 600) return <CloudRain className="w-8 h-8 text-blue-500" />;
    if (code >= 600 && code < 700) return <CloudSnow className="w-8 h-8 text-blue-200" />;
    if (code >= 700 && code < 800) return <CloudFog className="w-8 h-8 text-gray-300" />;
    if (code === 800) return <Sun className="w-8 h-8 text-yellow-500" />;
    if (code > 800) return <Cloud className="w-8 h-8 text-gray-400" />;
    return <Sun className="w-8 h-8 text-yellow-500" />;
  };

  const fetchWeatherByCity = async (cityName: string) => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${cityName}&appid=${API_KEY}&units=metric`
      );
      
      if (!response.ok) {
        throw new Error("City not found. Please try another location.");
      }
      
      const data = await response.json();
      
      setWeatherData({
        name: data.name,
        temperature: Math.round(data.main.temp),
        description: data.weather[0].description,
        humidity: data.main.humidity,
        windSpeed: data.wind.speed,
        icon: data.weather[0].icon,
        weatherCode: data.weather[0].id
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch weather data");
      setWeatherData(null);
    } finally {
      setLoading(false);
    }
  };

  const fetchWeatherByLocation = async () => {
    setLoading(true);
    setError("");
    
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser");
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const response = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric`
          );
          
          if (!response.ok) {
            throw new Error("Failed to fetch weather data for your location");
          }
          
          const data = await response.json();
          
          setWeatherData({
            name: data.name,
            temperature: Math.round(data.main.temp),
            description: data.weather[0].description,
            humidity: data.main.humidity,
            windSpeed: data.wind.speed,
            icon: data.weather[0].icon,
            weatherCode: data.weather[0].id
          });
        } catch (err) {
          setError(err instanceof Error ? err.message : "Failed to fetch weather data");
          setWeatherData(null);
        } finally {
          setLoading(false);
        }
      },
      (err) => {
        setError("Unable to retrieve your location. Please try searching by city name.");
        setLoading(false);
      }
    );
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (city.trim()) {
      fetchWeatherByCity(city.trim());
    }
  };

  // Fetch weather for user's location on component mount
  useEffect(() => {
    fetchWeatherByLocation();
  }, []);

  return (
    <div className="p-4 bg-white dark:bg-gray-800 rounded-lg shadow-md m-4">
      <h3 className="text-lg font-semibold mb-3 text-gray-900 dark:text-white">Weather</h3>
      
      {/* Search Form */}
      <form onSubmit={handleSearch} className="mb-4">
        <div className="flex gap-2">
          <Input
            type="text"
            placeholder="Enter city name"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="flex-1 text-sm"
          />
          <Button type="submit" size="sm" className="px-3">
            <MapPin className="w-4 h-4" />
          </Button>
        </div>
      </form>
      
      {/* Current Location Button */}
      <Button 
        onClick={fetchWeatherByLocation} 
        variant="outline" 
        size="sm" 
        className="w-full mb-4 text-sm"
        disabled={loading}
      >
        <Locate className="w-4 h-4 mr-2" />
        Use Current Location
      </Button>
      
      {/* Loading State */}
      {loading && (
        <div className="flex justify-center items-center py-4">
          <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-green-500"></div>
        </div>
      )}
      
      {/* Error State */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2 rounded-md text-sm mb-4">
          {error}
        </div>
      )}
      
      {/* Weather Data */}
      {weatherData && !loading && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white">{weatherData.name}</h4>
              <p className="text-sm text-gray-600 dark:text-gray-300 capitalize">{weatherData.description}</p>
            </div>
            {getWeatherIcon(weatherData.weatherCode)}
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Thermometer className="w-5 h-5 text-red-500" />
              <span className="text-xl font-bold text-gray-900 dark:text-white">{weatherData.temperature}°C</span>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-gray-100 dark:border-gray-700">
            <div className="flex items-center space-x-2 bg-gray-50 dark:bg-gray-700 p-2 rounded">
              <Droplets className="w-4 h-4 text-blue-500" />
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Humidity</p>
                <p className="text-sm font-medium text-gray-900 dark:text-white">{weatherData.humidity}%</p>
              </div>
            </div>
            <div className="flex items-center space-x-2 bg-gray-50 dark:bg-gray-700 p-2 rounded">
              <Wind className="w-4 h-4 text-gray-500" />
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Wind</p>
                <p className="text-sm font-medium text-gray-900 dark:text-white">{weatherData.windSpeed} m/s</p>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Initial State */}
      {!weatherData && !loading && !error && (
        <div className="text-center py-4 text-gray-500 dark:text-gray-400">
          <p>Enter a city name or use current location to get weather data</p>
        </div>
      )}
    </div>
  );
};

export default SidebarWeather;