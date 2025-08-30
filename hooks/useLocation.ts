import * as Location from "expo-location";
import { useState } from "react";

export interface LocationData {
  latitude: number;
  longitude: number;
  city?: string;
  region?: string;
  country?: string;
}

export interface LocationState {
  location: LocationData | null;
  loading: boolean;
  error: string | null;
  permissionStatus: Location.PermissionStatus | null;
}

export const useLocation = () => {
  const [state, setState] = useState<LocationState>({
    location: null,
    loading: false,
    error: null,
    permissionStatus: null,
  });

  const requestPermission = async (): Promise<boolean> => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      setState((prev) => ({ ...prev, permissionStatus: status }));

      if (status !== "granted") {
        setState((prev) => ({
          ...prev,
          error:
            "Location permission denied. Please enable location access in settings.",
          loading: false,
        }));
        return false;
      }
      return true;
    } catch (err) {
      setState((prev) => ({
        ...prev,
        error: "Failed to request location permission",
        loading: false,
      }));
      return false;
    }
  };

  const getCurrentLocation = async (): Promise<LocationData | null> => {
    try {
      setState((prev) => ({ ...prev, loading: true, error: null }));

      const hasPermission = await requestPermission();
      if (!hasPermission) return null;

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
        timeInterval: 10000,
        distanceInterval: 100,
      });

      const { latitude, longitude } = location.coords;
      const locationData: LocationData = { latitude, longitude };

      // Get city name from coordinates using reverse geocoding
      try {
        const geocode = await Location.reverseGeocodeAsync({
          latitude,
          longitude,
        });

        if (geocode.length > 0) {
          const firstResult = geocode[0];
          locationData.city =
            firstResult.city || firstResult.subregion || undefined;
          locationData.region = firstResult.region || undefined;
          locationData.country = firstResult.country || undefined;
        }
      } catch (geocodeError) {
        console.warn("Reverse geocoding failed:", geocodeError);
        // Continue without city information
      }

      setState((prev) => ({
        ...prev,
        location: locationData,
        loading: false,
        error: null,
      }));

      return locationData;
    } catch (err) {
      console.error("Error getting location:", err);
      setState((prev) => ({
        ...prev,
        error: "Failed to get your current location. Please try again.",
        loading: false,
      }));
      return null;
    }
  };

  const refreshLocation = () => {
    getCurrentLocation();
  };

  const clearError = () => {
    setState((prev) => ({ ...prev, error: null }));
  };

  const checkPermissionStatus = async () => {
    const { status } = await Location.getForegroundPermissionsAsync();
    setState((prev) => ({ ...prev, permissionStatus: status }));
  };

  return {
    ...state,
    getCurrentLocation,
    refreshLocation,
    clearError,
    checkPermissionStatus,
  };
};
