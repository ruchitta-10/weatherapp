"use client"
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, MapPin, Droplets, Wind, Eye, Thermometer, Sunrise, Sunset } from "lucide-react";

interface WeatherData {
  name: string;
  sys: { country: string; sunrise: number; sunset: number };
  main: { 
    temp: number; 
    feels_like: number; 
    humidity: number; 
    pressure: number; 
    temp_min: number; 
    temp_max: number;
  };
  weather: Array<{ main: string; description: string; icon: string }>;
  wind: { speed: number; deg: number };
  visibility: number;
  dt: number;
}

export default function Home() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchWeather = async () => {
    if (!city.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/weather?city=${encodeURIComponent(city)}`);
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || "Failed to fetch weather data");
      }
      
      setWeather(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
      setWeather(null);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      fetchWeather();
    }
  };

  const getWeatherIcon = (iconCode: string) => {
    return `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const getWindDirection = (degrees: number) => {
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    return directions[Math.round(degrees / 45) % 8];
  };

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="container mx-auto px-4 py-8 max-w-md">
        {/* Header */}
        <Card className="mb-6">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Weather Forecast</CardTitle>
            <p className="text-muted-foreground">Get real-time weather information</p>
          </CardHeader>
        </Card>

        {/* Search Section */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Enter city name..."
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  onKeyPress={handleKeyPress}
                  className="pl-10"
                />
              </div>
              <Button 
                onClick={fetchWeather} 
                disabled={loading || !city.trim()}
                size="icon"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Search className="w-4 h-4" />
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Error Message */}
        {error && (
          <Card className="mb-6 border-destructive">
            <CardContent className="pt-6">
              <p className="text-destructive text-center">{error}</p>
            </CardContent>
          </Card>
        )}

        {/* Weather Data */}
        {weather && (
          <div className="space-y-4">
            {/* Main Weather Card */}
            <Card>
              <CardHeader className="text-center">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <MapPin className="w-4 h-4 text-muted-foreground" />
                  <CardTitle className="text-lg">
                    {weather.name}, {weather.sys.country}
                  </CardTitle>
                </div>
              </CardHeader>
              <CardContent className="text-center">
                <div className="flex items-center justify-center gap-4 mb-4">
                  <img 
                    src={getWeatherIcon(weather.weather[0].icon)} 
                    alt={weather.weather[0].description}
                    className="w-16 h-16"
                  />
                  <div>
                    <p className="text-4xl font-bold">
                      {Math.round(weather.main.temp)}°C
                    </p>
                    <p className="text-muted-foreground text-sm">
                      Feels like {Math.round(weather.main.feels_like)}°C
                    </p>
                  </div>
                </div>
                
                <p className="capitalize text-lg font-medium mb-2">
                  {weather.weather[0].description}
                </p>
                
                <div className="flex justify-center gap-6 text-muted-foreground text-sm">
                  <span>H: {Math.round(weather.main.temp_max)}°</span>
                  <span>L: {Math.round(weather.main.temp_min)}°</span>
                </div>
              </CardContent>
            </Card>

            {/* Weather Details Grid */}
            <div className="grid grid-cols-2 gap-4">
              <Card>
                <CardContent className="pt-6 text-center">
                  <Droplets className="w-6 h-6 mx-auto mb-2" />
                  <p className="text-muted-foreground text-sm">Humidity</p>
                  <p className="font-bold text-lg">{weather.main.humidity}%</p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6 text-center">
                  <Wind className="w-6 h-6 mx-auto mb-2" />
                  <p className="text-muted-foreground text-sm">Wind</p>
                  <p className="font-bold text-lg">
                    {weather.wind.speed} m/s
                  </p>
                  <p className="text-muted-foreground text-xs">
                    {getWindDirection(weather.wind.deg)}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6 text-center">
                  <Eye className="w-6 h-6 mx-auto mb-2" />
                  <p className="text-muted-foreground text-sm">Visibility</p>
                  <p className="font-bold text-lg">
                    {(weather.visibility / 1000).toFixed(1)} km
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-6 text-center">
                  <Thermometer className="w-6 h-6 mx-auto mb-2" />
                  <p className="text-muted-foreground text-sm">Pressure</p>
                  <p className="font-bold text-lg">
                    {weather.main.pressure} hPa
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Sunrise/Sunset */}
            <Card>
              <CardContent className="pt-6">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <Sunrise className="w-6 h-6" />
                    <div>
                      <p className="text-muted-foreground text-sm">Sunrise</p>
                      <p className="font-bold">{formatTime(weather.sys.sunrise)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Sunset className="w-6 h-6" />
                    <div>
                      <p className="text-muted-foreground text-sm">Sunset</p>
                      <p className="font-bold">{formatTime(weather.sys.sunset)}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Welcome State */}
        {!weather && !loading && !error && (
          <Card>
            <CardContent className="pt-6 text-center">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <MapPin className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-semibold mb-2">
                Welcome to Weather Forecast
              </h3>
              <p className="text-muted-foreground">
                Enter a city name above to get current weather information
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
