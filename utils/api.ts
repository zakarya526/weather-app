import { Platform } from "react-native";
import { getCachedData, isConnected, setCachedData } from "./networkAndCache";

// OpenWeatherMap API configuration
const OPENWEATHER_API_KEY = "b70c288a76953f64a9c9e45128b408d0";
const OPENWEATHER_BASE_URL = "https://api.openweathermap.org/data/2.5";

// Function to get local IP address dynamically
const getLocalIPAddress = async (): Promise<string> => {
  try {
    // For web, always use localhost
    if (Platform.OS === "web") {
      return "localhost";
    }

    // For mobile, try a few common IPs quickly
    const commonIPs = [
      "192.168.1.11",
      "192.168.1.12",
      "192.168.0.1",
      "10.0.0.1",
    ];

    for (const ip of commonIPs) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 2000);

        const response = await fetch(`http://${ip}:3001/weather`, {
          signal: controller.signal,
          method: "GET",
        });

        clearTimeout(timeoutId);
        if (response.ok) {
          console.log(`Found working backend at: ${ip}`);
          return ip;
        }
      } catch (error) {
        // Continue to next IP
      }
    }

    // Fallback to the most likely IP
    console.warn("Could not detect working backend, using fallback IP");
    return "192.168.1.11";
  } catch (error) {
    console.warn("Error in IP detection, using fallback:", error);
    return "192.168.1.11";
  }
};

export interface WeatherData {
  id: number;
  city: string;
  temperature: number;
  condition: string;
  humidity: number;
  windSpeed: number;
  icon: string;
}

// New interface for OpenWeatherMap API response
export interface OpenWeatherData {
  id: number;
  city: string;
  temperature: number;
  condition: string;
  humidity: number;
  windSpeed: number;
  icon: string;
  feelsLike?: number;
  pressure?: number;
  visibility?: number;
  sunrise?: number;
  sunset?: number;
  description?: string;
}

// Helper function to map OpenWeatherMap condition to icon
const mapWeatherConditionToIcon = (condition: string): string => {
  const conditionLower = condition.toLowerCase();

  if (conditionLower.includes("clear")) return "sunny";
  if (conditionLower.includes("clouds")) return "partly-cloudy";
  if (conditionLower.includes("rain") || conditionLower.includes("drizzle"))
    return "rainy";
  if (conditionLower.includes("snow")) return "snowy";
  if (conditionLower.includes("thunderstorm")) return "thunderstorm";
  if (conditionLower.includes("mist") || conditionLower.includes("fog"))
    return "foggy";
  if (conditionLower.includes("haze") || conditionLower.includes("smoke"))
    return "hazy";

  return "partly-cloudy"; // default
};

// Fetch weather data from OpenWeatherMap API using coordinates
export const fetchWeatherByCoordinates = async (
  latitude: number,
  longitude: number
): Promise<OpenWeatherData | null> => {
  try {
    const connected = await isConnected();
    if (!connected) {
      throw new Error("No internet connection available");
    }

    const url = `${OPENWEATHER_BASE_URL}/weather?lat=${latitude}&lon=${longitude}&appid=${OPENWEATHER_API_KEY}&units=metric`;
    console.log("Fetching weather from OpenWeatherMap API:", url);

    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    console.log("OpenWeatherMap API response:", data);

    // Transform OpenWeatherMap data to our format
    const weatherData: OpenWeatherData = {
      id: Date.now(), // Generate unique ID
      city: data.name || "Unknown Location",
      temperature: Math.round(data.main?.temp || 0),
      condition: data.weather?.[0]?.main || "Unknown",
      humidity: data.main?.humidity || 0,
      windSpeed: Math.round((data.wind?.speed || 0) * 3.6), // Convert m/s to km/h
      icon: mapWeatherConditionToIcon(data.weather?.[0]?.main || ""),
      feelsLike: Math.round(data.main?.feels_like || 0),
      pressure: data.main?.pressure || 0,
      visibility: data.visibility ? Math.round(data.visibility / 1000) : 0, // Convert to km
      sunrise: data.sys?.sunrise || 0,
      sunset: data.sys?.sunset || 0,
      description: data.weather?.[0]?.description || "",
    };

    // Cache the weather data
    const cacheKey = `weather_${latitude}_${longitude}`;
    await setCachedData(cacheKey, weatherData);

    return weatherData;
  } catch (error) {
    console.error("Error fetching weather by coordinates:", error);
    throw new Error("Failed to fetch weather data for your location");
  }
};

// Use different URLs for different platforms
const getApiBaseUrl = async (): Promise<string> => {
  if (Platform.OS === "web") {
    return "http://localhost:3001";
  } else {
    // For mobile devices, dynamically detect the IP address
    const localIP = await getLocalIPAddress();
    return `http://${localIP}:3001`;
  }
};

// Helper function to capitalize first letter
const capitalizeFirstLetter = (str: string): string => {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

export const fetchWeatherData = async (): Promise<WeatherData[]> => {
  try {
    // Check for cached data first
    const cachedData = await getCachedData("all_weather");
    const connected = await isConnected();

    if (!connected) {
      if (cachedData) {
        console.log("Offline: Using cached weather data");
        return cachedData;
      }
      throw new Error("No internet connection and no cached data available");
    }

    const apiBaseUrl = await getApiBaseUrl();
    console.log("Fetching from:", `${apiBaseUrl}/weather`);
    const response = await fetch(`${apiBaseUrl}/weather`);

    if (!response.ok) {
      if (cachedData) {
        console.log("Failed to fetch: Using cached weather data");
        return cachedData;
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    // Cache the new data
    await setCachedData("all_weather", data);
    return data;
  } catch (error) {
    console.error("Error fetching weather data:", error);
    throw new Error(
      "Failed to fetch weather data. Please check your connection."
    );
  }
};

export const fetchWeatherByCity = async (
  cityName: string
): Promise<WeatherData | null> => {
  try {
    // Normalize city name: capitalize first letter, lowercase the rest
    const normalizedCityName = capitalizeFirstLetter(cityName.trim());
    console.log("Searching for:", normalizedCityName);

    // Check for cached data first
    const cachedData = await getCachedData(`city_${normalizedCityName}`);
    const connected = await isConnected();

    if (!connected) {
      if (cachedData) {
        console.log(`Offline: Using cached data for ${normalizedCityName}`);
        return cachedData;
      }
      throw new Error("No internet connection and no cached data available");
    }

    const apiBaseUrl = await getApiBaseUrl();
    const response = await fetch(
      `${apiBaseUrl}/weather?city=${encodeURIComponent(normalizedCityName)}`
    );

    if (!response.ok) {
      if (cachedData) {
        console.log(
          `Failed to fetch: Using cached data for ${normalizedCityName}`
        );
        return cachedData;
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    const weatherData = data[0] || null;

    if (weatherData) {
      // Cache the new data
      await setCachedData(`city_${normalizedCityName}`, weatherData);
    }

    return weatherData;
  } catch (error) {
    console.error(`Error fetching weather for ${cityName}:`, error);
    throw new Error(
      `Failed to fetch weather data for ${cityName}. Please check your connection.`
    );
  }
};
