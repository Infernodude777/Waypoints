import React, { createContext, useState, useEffect, useContext } from 'react';
import {
  loadWaypoints,
  loadSettings,
  saveSettings,
} from '../utils/storage';
import {
  requestLocationPermissions,
  watchLocation,
} from '../utils/location';
import {
  requestNotificationPermissions,
  sendProximityNotification,
} from '../utils/notifications';
import { calculateDistance, isWithinRange } from '../utils/geoUtils';

const AppContext = createContext();

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};

export const AppProvider = ({ children }) => {
  const [waypoints, setWaypoints] = useState([]);
  const [settings, setSettings] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [activeWaypoint, setActiveWaypoint] = useState(null);
  const [notifiedWaypoints, setNotifiedWaypoints] = useState(new Set());

  useEffect(() => {
    initializeApp();
  }, []);

  useEffect(() => {
    if (userLocation && waypoints.length > 0 && settings?.notificationsEnabled) {
      checkProximityAlerts();
    }
  }, [userLocation, waypoints, settings]);

  const initializeApp = async () => {
    // Request permissions
    await requestLocationPermissions();
    await requestNotificationPermissions();

    // Load data
    const wps = await loadWaypoints();
    setWaypoints(wps);

    const sett = await loadSettings();
    setSettings(sett);

    // Find active waypoint
    const active = wps.find((w) => w.isActive);
    if (active) {
      setActiveWaypoint(active);
    }

    // Start location tracking
    startLocationTracking();
  };

  const startLocationTracking = async () => {
    const subscription = await watchLocation((location) => {
      setUserLocation(location);
    });

    return () => {
      if (subscription) {
        subscription.remove();
      }
    };
  };

  const checkProximityAlerts = () => {
    waypoints.forEach((waypoint) => {
      if (waypoint.alertEnabled && !notifiedWaypoints.has(waypoint.id)) {
        const distance = calculateDistance(
          userLocation.latitude,
          userLocation.longitude,
          waypoint.latitude,
          waypoint.longitude
        );

        if (distance <= (waypoint.alertRadius || settings.proximityRadius)) {
          sendProximityNotification(waypoint, distance);
          setNotifiedWaypoints((prev) => new Set(prev).add(waypoint.id));

          // Reset notification after 5 minutes
          setTimeout(() => {
            setNotifiedWaypoints((prev) => {
              const newSet = new Set(prev);
              newSet.delete(waypoint.id);
              return newSet;
            });
          }, 5 * 60 * 1000);
        }
      }
    });
  };

  const value = {
    waypoints,
    setWaypoints,
    settings,
    setSettings: async (newSettings) => {
      setSettings(newSettings);
      await saveSettings(newSettings);
    },
    userLocation,
    activeWaypoint,
    setActiveWaypoint,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
