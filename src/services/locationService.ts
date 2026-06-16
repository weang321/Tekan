// Location Service — GPS tracking, live updates, geocoding
import * as Location from 'expo-location';
import { GeoLocation, ApiResponse } from '../types';

// ─── Permissions ──────────────────────────────────────────────────────────────

export async function requestLocationPermission(): Promise<ApiResponse<boolean>> {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      return { success: false, error: 'Location permission denied' };
    }
    return { success: true, data: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function requestBackgroundPermission(): Promise<ApiResponse<boolean>> {
  try {
    const { status } = await Location.requestBackgroundPermissionsAsync();
    if (status !== 'granted') {
      return { success: false, error: 'Background location permission denied' };
    }
    return { success: true, data: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// ─── Get Current Location ─────────────────────────────────────────────────────

export async function getCurrentLocation(): Promise<ApiResponse<GeoLocation>> {
  try {
    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });

    const geoLocation: GeoLocation = {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
      accuracy: location.coords.accuracy,
      timestamp: new Date().toISOString(),
    };

    // Reverse geocode for address
    try {
      const [address] = await Location.reverseGeocodeAsync({
        latitude: geoLocation.latitude,
        longitude: geoLocation.longitude,
      });
      if (address) {
        geoLocation.address = [
          address.streetNumber,
          address.street,
          address.city,
          address.region,
          address.postalCode,
        ]
          .filter(Boolean)
          .join(', ');
      }
    } catch {
      // Geocoding is optional — don't fail the whole request
    }

    return { success: true, data: geoLocation };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// ─── Watch Location (Continuous Updates) ──────────────────────────────────────

let locationSubscription: Location.LocationSubscription | null = null;

export function startLocationTracking(
  onLocationUpdate: (location: GeoLocation) => void,
  intervalMs: number = 30000 // Default: 30 seconds
): void {
  stopLocationTracking();

  Location.watchPositionAsync(
    {
      accuracy: Location.Accuracy.High,
      distanceInterval: 10, // minimum 10m change
      timeInterval: intervalMs,
    },
    async (location) => {
      const geoLocation: GeoLocation = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        accuracy: location.coords.accuracy,
        timestamp: new Date().toISOString(),
      };

      // Reverse geocode in background
      try {
        const [address] = await Location.reverseGeocodeAsync({
          latitude: geoLocation.latitude,
          longitude: geoLocation.longitude,
        });
        if (address) {
          geoLocation.address = [
            address.streetNumber,
            address.street,
            address.city,
            address.region,
          ]
            .filter(Boolean)
            .join(', ');
        }
      } catch {
        // Non-critical
      }

      onLocationUpdate(geoLocation);
    }
  ).then((sub) => {
    locationSubscription = sub;
  });
}

export function stopLocationTracking(): void {
  if (locationSubscription) {
    locationSubscription.remove();
    locationSubscription = null;
  }
}

// ─── Geocoding ────────────────────────────────────────────────────────────────

export async function geocodeAddress(
  address: string
): Promise<ApiResponse<GeoLocation>> {
  try {
    const results = await Location.geocodeAsync(address);
    if (results.length === 0) {
      return { success: false, error: 'Address not found' };
    }

    return {
      success: true,
      data: {
        latitude: results[0].latitude,
        longitude: results[0].longitude,
        timestamp: new Date().toISOString(),
        address,
      },
    };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// ─── Region Helpers ───────────────────────────────────────────────────────────

export function getMapRegionFromLocation(
  location: GeoLocation,
  radius: number = 5 // km
) {
  const latDelta = radius / 111;
  const lonDelta = radius / (111 * Math.cos(location.latitude * (Math.PI / 180)));

  return {
    latitude: location.latitude,
    longitude: location.longitude,
    latitudeDelta: latDelta,
    longitudeDelta: lonDelta,
  };
}
