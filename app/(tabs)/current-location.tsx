import BlurHeader from "@/components/BlurHeader";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { OfflineBanner } from "@/components/OfflineBanner";
import { TemperatureToggle } from "@/components/TemperatureToggle";
import { WeatherCard } from "@/components/WeatherCard";
import { WeatherGradient } from "@/components/WeatherGradient";
import {
  Animations,
  Colors,
  GlassMorphism,
  Shadows,
  Spacing,
  Typography,
} from "@/constants/DesignSystem";
import { useTheme } from "@/contexts/ThemeContext";
import { useLocation } from "@/hooks/useLocation";
import { useScrollBlur } from "@/hooks/useScrollBlur";
import { fetchWeatherByCoordinates, OpenWeatherData } from "@/utils/api";
import { isConnected } from "@/utils/networkAndCache";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useCallback, useEffect, useState } from "react";
import {
  Animated,
  Dimensions,
  Platform,
  RefreshControl,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

export default function CurrentLocationScreen() {
  const [weatherData, setWeatherData] = useState<OpenWeatherData | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState<string | null>(null);
  const [hasAttemptedLocation, setHasAttemptedLocation] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [isOffline, setIsOffline] = useState(false);

  const { colors } = useTheme();
  const {
    location,
    loading,
    error,
    permissionStatus,
    getCurrentLocation,
    refreshLocation,
    checkPermissionStatus,
  } = useLocation();
  const { scrollY, scrollHandler } = useScrollBlur({
    threshold: 25,
  });

  // Check and monitor network connectivity
  const checkConnectivity = useCallback(async () => {
    const connected = await isConnected();
    setIsOffline(!connected);
  }, []);

  // Animation values
  const fadeValue = useState(new Animated.Value(0))[0];

  const fetchWeatherForLocation = async (
    latitude: number,
    longitude: number
  ) => {
    try {
      setWeatherLoading(true);
      setWeatherError(null);

      const weather = await fetchWeatherByCoordinates(latitude, longitude);
      if (weather) {
        setWeatherData(weather);
      } else {
        setWeatherError("Weather data not available for your location");
      }
    } catch {
      setWeatherError("Failed to fetch weather data for your location");
    } finally {
      setWeatherLoading(false);
    }
  };

  useEffect(() => {
    if (location?.latitude && location?.longitude) {
      fetchWeatherForLocation(location.latitude, location.longitude);
    }
  }, [location?.latitude, location?.longitude]);

  useEffect(() => {
    // Check permission status on mount
    checkPermissionStatus();
  }, [checkPermissionStatus]);

  useEffect(() => {
    Animated.timing(fadeValue, {
      toValue: 1,
      duration: Animations.timing.normal,
      useNativeDriver: true,
    }).start();
  }, []);

  const handleGetLocation = async () => {
    setHasAttemptedLocation(true);
    await getCurrentLocation();
  };

  const handleRefresh = () => {
    refreshLocation();
  };

  const onRefresh = async () => {
    setRefreshing(true);
    if (location?.latitude && location?.longitude) {
      await fetchWeatherForLocation(location.latitude, location.longitude);
    }
    await refreshLocation();
    setRefreshing(false);
  };

  // Initial connectivity check
  useEffect(() => {
    checkConnectivity();
  }, []);

  // Show initial state with button if no location attempt yet
  if (!hasAttemptedLocation) {
    return (
      <View
        style={[
          styles.container,
          { backgroundColor: colors.background.primary },
        ]}
      >
        <OfflineBanner visible={isOffline} />
        <WeatherGradient
          condition="partly cloudy"
          intensity={0.2}
          style={styles.backgroundGradient}
        />
        <Animated.View
          style={[styles.contentContainer, { opacity: fadeValue }]}
        >
          <BlurHeader
            scrollY={scrollY}
            backgroundColor={colors.background.card}
          >
            <View style={styles.headerTop}>
              <View style={styles.headerLeft}>
                <MaterialCommunityIcons
                  name="map-marker"
                  size={Math.max(32, screenWidth * 0.08)}
                  color={Colors.primary[500]}
                />
              </View>
              <TemperatureToggle style={styles.temperatureToggle} />
            </View>
            <Text style={[styles.title, { color: colors.text.primary }]}>
              Current Location
            </Text>
            <Text style={[styles.subtitle, { color: colors.text.secondary }]}>
              Get real-time weather for your location
            </Text>
          </BlurHeader>

          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            onScroll={scrollHandler}
            scrollEventThrottle={16}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={[Colors.primary[500]]}
                tintColor={colors.text.primary}
              />
            }
          >
            <View style={styles.initialState}>
              <Ionicons
                name="location-outline"
                size={80}
                color={colors.icon.secondary}
              />
              <Text
                style={[styles.initialTitle, { color: colors.text.secondary }]}
              >
                Get Your Location
              </Text>
              <Text
                style={[styles.initialText, { color: colors.text.tertiary }]}
              >
                Tap the button below to get real-time weather for your current
                location
              </Text>

              <TouchableOpacity
                style={[
                  styles.getLocationButton,
                  {
                    backgroundColor: Colors.primary[500],
                    borderColor: colors.border.primary,
                  },
                ]}
                onPress={handleGetLocation}
              >
                <Ionicons name="location" size={24} color="white" />
                <Text style={styles.getLocationButtonText}>
                  Get Current Location
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </Animated.View>
      </View>
    );
  }

  if (loading) {
    return (
      <View
        style={[
          styles.container,
          { backgroundColor: colors.background.primary },
        ]}
      >
        <LoadingSpinner message="Getting your location..." />
      </View>
    );
  }

  if (error) {
    return (
      <View
        style={[
          styles.container,
          { backgroundColor: colors.background.primary },
        ]}
      >
        <OfflineBanner visible={isOffline} />
        <WeatherGradient
          condition="partly cloudy"
          intensity={0.2}
          style={styles.backgroundGradient}
        />
        <Animated.View
          style={[styles.contentContainer, { opacity: fadeValue }]}
        >
          <BlurHeader
            scrollY={scrollY}
            backgroundColor={colors.background.card}
          >
            <View style={styles.headerTop}>
              <View style={styles.headerLeft}>
                <MaterialCommunityIcons
                  name="map-marker"
                  size={Math.max(32, screenWidth * 0.08)}
                  color={Colors.primary[500]}
                />
              </View>
              <TemperatureToggle style={styles.temperatureToggle} />
            </View>
            <Text style={[styles.title, { color: colors.text.primary }]}>
              Current Location
            </Text>
            <Text style={[styles.subtitle, { color: colors.text.secondary }]}>
              Get real-time weather for your location
            </Text>
          </BlurHeader>

          <View style={styles.errorContainer}>
            <Text style={[styles.errorTitle, { color: colors.text.primary }]}>
              Location Error
            </Text>
            <Text style={[styles.errorText, { color: colors.text.secondary }]}>
              {error}
            </Text>
            <TouchableOpacity
              style={[
                styles.retryButton,
                {
                  backgroundColor: colors.background.card,
                  borderColor: colors.border.primary,
                },
              ]}
              onPress={handleRefresh}
            >
              <Ionicons name="refresh" size={20} color={colors.text.primary} />
              <Text
                style={[styles.retryText, { color: colors.text.secondary }]}
              >
                Try Again
              </Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    );
  }

  return (
    <View
      style={[styles.container, { backgroundColor: colors.background.primary }]}
    >
      <OfflineBanner visible={isOffline} />
      <WeatherGradient
        condition={weatherData?.condition || "partly cloudy"}
        intensity={0.2}
        style={styles.backgroundGradient}
      />
      <Animated.View style={[styles.contentContainer, { opacity: fadeValue }]}>
        <BlurHeader scrollY={scrollY} backgroundColor={colors.background.card}>
          <View style={styles.headerTop}>
            <View style={styles.headerLeft}>
              <MaterialCommunityIcons
                name="map-marker"
                size={Math.max(32, screenWidth * 0.08)}
                color={Colors.primary[500]}
              />
            </View>
            <TemperatureToggle style={styles.temperatureToggle} />
          </View>
          <Text style={[styles.title, { color: colors.text.primary }]}>
            Current Location
          </Text>
          <Text style={[styles.subtitle, { color: colors.text.secondary }]}>
            Real-time weather for your location
          </Text>
        </BlurHeader>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          onScroll={scrollHandler}
          scrollEventThrottle={16}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[Colors.primary[500]]}
              tintColor={colors.text.primary}
            />
          }
        >
          {location && (
            <View
              style={[
                styles.locationInfo,
                {
                  backgroundColor: colors.background.card,
                  borderColor: colors.border.primary,
                },
              ]}
            >
              <Ionicons name="location" size={20} color={colors.icon.accent} />
              <Text
                style={[styles.locationText, { color: colors.text.primary }]}
              >
                {location.city || "Unknown Location"}
              </Text>
              {location.region && (
                <Text
                  style={[styles.regionText, { color: colors.text.secondary }]}
                >
                  {location.region}
                  {location.country ? `, ${location.country}` : ""}
                </Text>
              )}
              <Text
                style={[
                  styles.coordinatesText,
                  { color: colors.text.tertiary },
                ]}
              >
                {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
              </Text>
            </View>
          )}

          {weatherLoading && (
            <View style={styles.weatherLoading}>
              <LoadingSpinner />
              <Text
                style={[
                  styles.weatherLoadingText,
                  { color: colors.text.secondary },
                ]}
              >
                Loading real-time weather...
              </Text>
            </View>
          )}

          {weatherError && (
            <View
              style={[
                styles.errorContainer,
                {
                  backgroundColor: colors.background.card,
                  borderColor: colors.border.primary,
                },
              ]}
            >
              <Text style={[styles.errorTitle, { color: colors.text.primary }]}>
                Weather Error
              </Text>
              <Text
                style={[styles.errorText, { color: colors.text.secondary }]}
              >
                {weatherError}
              </Text>
            </View>
          )}

          {weatherData && !weatherLoading && (
            <View style={styles.weatherCardContainer}>
              <WeatherCard weather={weatherData} />
            </View>
          )}

          <View style={styles.swipeHintContainer}>
            <Ionicons
              name="arrow-down"
              size={24}
              color={colors.icon.secondary}
            />
            <Text
              style={[styles.swipeHintText, { color: colors.text.tertiary }]}
            >
              Swipe down for fresh weather updates! 🌤️
            </Text>
          </View>
        </ScrollView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.neutral[50],
  },
  backgroundGradient: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  contentContainer: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: Spacing.responsive.xl,
    paddingBottom: Spacing.responsive.lg,
  },
  header: {
    ...GlassMorphism.light,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.responsive.lg,
    marginHorizontal: 0,
    marginTop: 0,
    paddingTop:
      Platform.OS === "ios" ? 60 : (StatusBar.currentHeight || 0) + 20,
    borderRadius: 0,
    ...Shadows.md,
    borderWidth: 0,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    paddingHorizontal: Math.max(20, screenWidth * 0.05),
  },
  headerLeft: {
    flex: 1,
  },
  temperatureToggle: {
    marginRight: 0,
  },
  title: {
    fontSize: Typography.fontSize["2xl"],
    fontWeight: Typography.fontWeight.bold,
    color: Colors.neutral[900],
    marginTop: Spacing.md,
    marginBottom: Spacing.xs,
    letterSpacing: Typography.letterSpacing.tight,
  },
  subtitle: {
    fontSize: Typography.fontSize.base,
    color: Colors.neutral[600],
    fontWeight: Typography.fontWeight.medium,
  },
  initialState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: Math.max(20, screenWidth * 0.05),
    paddingVertical: Math.max(40, screenHeight * 0.05),
  },
  initialTitle: {
    fontSize: Math.max(24, screenWidth * 0.06),
    fontWeight: "600",
    color: "#666",
    marginTop: 24,
    marginBottom: 12,
    textAlign: "center",
  },
  initialText: {
    fontSize: Math.max(16, screenWidth * 0.04),
    color: "#999",
    textAlign: "center",
    marginBottom: 32,
    lineHeight: 24,
  },
  getLocationButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Math.max(24, screenWidth * 0.06),
    paddingVertical: Math.max(16, screenHeight * 0.02),
    borderRadius: 12,
    gap: 12,
    ...Shadows.lg,
    borderWidth: 1,
  },
  getLocationButtonText: {
    color: "white",
    fontSize: Math.max(18, screenWidth * 0.045),
    fontWeight: "600",
  },
  locationInfo: {
    alignItems: "center",
    marginBottom: 30,
    padding: 20,
    borderRadius: 12,
    ...Shadows.lg,
    borderWidth: 1,
    marginHorizontal: Math.max(16, screenWidth * 0.04),
  },
  locationText: {
    fontSize: Math.max(20, screenWidth * 0.05),
    fontWeight: "600",
    marginTop: 8,
    marginBottom: 4,
    color: "#333",
  },
  regionText: {
    fontSize: Math.max(16, screenWidth * 0.04),
    color: "#666",
    marginBottom: 4,
  },
  coordinatesText: {
    fontSize: Math.max(14, screenWidth * 0.035),
    color: "#999",
  },
  weatherLoading: {
    alignItems: "center",
    marginVertical: 20,
  },
  weatherLoadingText: {
    marginTop: 16,
    fontSize: Math.max(16, screenWidth * 0.04),
    textAlign: "center",
    color: "#666",
  },
  weatherCardContainer: {
    marginHorizontal: Math.max(16, screenWidth * 0.04),
    marginBottom: 20,
  },
  errorContainer: {
    alignItems: "center",
    marginHorizontal: Math.max(16, screenWidth * 0.04),
    marginVertical: 20,
    padding: 20,
    borderRadius: 12,
    ...Shadows.lg,
    borderWidth: 1,
  },
  errorTitle: {
    fontSize: Math.max(20, screenWidth * 0.05),
    fontWeight: "600",
    marginBottom: 8,
    color: "#333",
  },
  errorText: {
    fontSize: Math.max(16, screenWidth * 0.04),
    textAlign: "center",
    marginBottom: 16,
    color: "#666",
    lineHeight: 22,
  },
  retryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    marginTop: 20,
    borderRadius: 12,
    ...Shadows.md,
    borderWidth: 1,
  },
  retryText: {
    marginLeft: 8,
    fontSize: Math.max(16, screenWidth * 0.04),
    fontWeight: "600",
    color: "#666",
  },
  permissionInfo: {
    marginTop: 20,
    padding: 16,
    borderRadius: 8,
    ...Shadows.sm,
    borderWidth: 1,
    marginHorizontal: Math.max(16, screenWidth * 0.04),
  },
  permissionText: {
    fontSize: Math.max(12, screenWidth * 0.03),
    textAlign: "center",
    color: "#999",
  },
  swipeHintContainer: {
    alignItems: "center",
    marginTop: Spacing.lg,
    marginBottom: Spacing.md,
    paddingVertical: Spacing.md,
    gap: Spacing.sm,
  },
  swipeHintText: {
    fontSize: Math.max(14, screenWidth * 0.035),
    textAlign: "center",
    color: "#999",
    fontStyle: "italic",
  },
});
