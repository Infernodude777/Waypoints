import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { scheduleProximityNotification } from './notifications';
import { loadWaypoints } from './storage';
import { calculateDistance } from './geoUtils';

const BACKGROUND_LOCATION_TASK = 'background-location-task';

// Define background location task
TaskManager.defineTask(BACKGROUND_LOCATION_TASK, async ({ data, error }) => {
  if (error) {
    console.error('Background location task error:', error);
    return;
  }
  if (data) {
    const { locations } = data;
    const location = locations[0];
    
    if (location) {
      // Check proximity to waypoints
      const waypoints = await loadWaypoints();
      
      for (const waypoint of waypoints) {
        const distance = calculateDistance(
          location.coords.latitude,
          location.coords.longitude,
          waypoint.latitude,
          waypoint.longitude
        );
        
        // Notify if within 50 meters
        if (distance <= 50) {
          await scheduleProximityNotification(waypoint, distance);
        }
      }
    }
  }
});

// Request location permissions
export const requestLocationPermissions = async () => {
  try {
    const { status: foregroundStatus } = await Location.requestForegroundPermissionsAsync();
    
    if (foregroundStatus !== 'granted') {
      console.log('Foreground location permission denied');
      return false;
    }

    const { status: backgroundStatus } = await Location.requestBackgroundPermissionsAsync();
    
    if (backgroundStatus !== 'granted') {
      console.log('Background location permission denied (proximity alerts disabled)');
      // Still return true as foreground is granted
      return true;
    }

    return true;
  } catch (error) {
    console.error('Error requesting location permissions:', error);
    return false;
  }
};

// Start background location tracking
export const startBackgroundLocation = async () => {
  try {
    const { status } = await Location.requestBackgroundPermissionsAsync();
    
    if (status !== 'granted') {
      console.log('Background location permission not granted');
      return false;
    }

    await Location.startLocationUpdatesAsync(BACKGROUND_LOCATION_TASK, {
      accuracy: Location.Accuracy.Balanced,
      timeInterval: 30000, // Update every 30 seconds
      distanceInterval: 10, // Or when moved 10 meters
      showsBackgroundLocationIndicator: true,
      foregroundService: {
        notificationTitle: 'Waypoints',
        notificationBody: 'Tracking your location for proximity alerts',
        notificationColor: '#3b82f6',
      },
    });

    console.log('Background location started');
    return true;
  } catch (error) {
    console.error('Error starting background location:', error);
    return false;
  }
};

// Stop background location tracking
export const stopBackgroundLocation = async () => {
  try {
    const hasStarted = await Location.hasStartedLocationUpdatesAsync(BACKGROUND_LOCATION_TASK);
    
    if (hasStarted) {
      await Location.stopLocationUpdatesAsync(BACKGROUND_LOCATION_TASK);
      console.log('Background location stopped');
    }
  } catch (error) {
    console.error('Error stopping background location:', error);
  }
};

// Get current location
export const getCurrentLocation = async () => {
  try {
    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });
    return {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
      heading: location.coords.heading,
    };
  } catch (error) {
    console.error('Error getting current location:', error);
    return null;
  }
};

// Watch location for continuous updates
export const watchLocation = async (callback) => {
  try {
    const subscription = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,
        timeInterval: 1000,
        distanceInterval: 1,
      },
      (location) => {
        callback({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          heading: location.coords.heading,
        });
      }
    );
    return subscription;
  } catch (error) {
    console.error('Error watching location:', error);
    return null;
  }
};

// Geocode address to coordinates
export const geocodeAddress = async (address) => {
  try {
    const results = await Location.geocodeAsync(address);
    if (results.length > 0) {
      return {
        latitude: results[0].latitude,
        longitude: results[0].longitude,
      };
    }
    return null;
  } catch (error) {
    console.error('Error geocoding address:', error);
    return null;
  }
};

// Reverse geocode coordinates to address
export const reverseGeocode = async (latitude, longitude) => {
  try {
    const results = await Location.reverseGeocodeAsync({
      latitude,
      longitude,
    });
    if (results.length > 0) {
      const { street, city, region, postalCode, country } = results[0];
      return `${street || ''}, ${city || ''}, ${region || ''} ${postalCode || ''}, ${country || ''}`.trim();
    }
    return 'Unknown location';
  } catch (error) {
    console.error('Error reverse geocoding:', error);
    return 'Unknown location';
  }
};
