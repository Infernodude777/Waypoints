import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Alert,
  Dimensions,
  Animated,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import * as Sensors from 'expo-sensors';
import { useFocusEffect } from '@react-navigation/native';
import { loadWaypoints, loadSettings } from '../../utils/storage';
import { getCurrentLocation, watchLocation } from '../../utils/location';
import { calculateDistance, calculateBearing, formatDistance } from '../../utils/geoUtils';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

// AR Beacon Component - renders waypoint beacons on camera overlay
const ARBeacon = ({ waypoint, userLocation, compassHeading, deviceOrientation, settings }) => {
  const pulseAnim = useRef(new Animated.Value(1)).current;
  
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  if (!userLocation) return null;

  const distance = calculateDistance(
    userLocation.latitude,
    userLocation.longitude,
    waypoint.latitude,
    waypoint.longitude
  );

  const bearing = calculateBearing(
    userLocation.latitude,
    userLocation.longitude,
    waypoint.latitude,
    waypoint.longitude
  );

  // Calculate relative angle from compass heading
  let relativeAngle = bearing - compassHeading;
  
  // Normalize angle to -180 to 180
  if (relativeAngle > 180) relativeAngle -= 360;
  if (relativeAngle < -180) relativeAngle += 360;

  // Only show beacons within field of view (±60 degrees)
  const fov = 60;
  if (Math.abs(relativeAngle) > fov) return null;

  // Calculate screen position
  const screenX = screenWidth / 2 + (relativeAngle / fov) * (screenWidth / 2);
  
  // Calculate vertical position based on distance (closer = lower)
  const maxDistance = 500; // meters
  const verticalOffset = Math.min(distance / maxDistance, 1) * 200;
  const screenY = screenHeight / 2 - verticalOffset;

  // Calculate size based on distance (closer = bigger)
  const baseSize = 60;
  const size = Math.max(baseSize - (distance / 20), 20);

  return (
    <Animated.View
      style={[
        styles.beacon,
        {
          left: screenX - size / 2,
          top: screenY - size / 2,
          transform: [{ scale: pulseAnim }],
        },
      ]}
    >
      <View style={[styles.beaconIcon, { width: size, height: size }]}>
        <Ionicons name="location" size={size * 0.8} color="#3b82f6" />
      </View>
      <View style={styles.beaconLabel}>
        <Text style={styles.beaconTitle} numberOfLines={1}>
          {waypoint.title}
        </Text>
        <Text style={styles.beaconDistance}>
          {formatDistance(distance, settings?.distanceUnit)}
        </Text>
        <Text style={styles.beaconBearing}>{bearing.toFixed(0)}°</Text>
      </View>
      <View style={styles.beaconLine} />
    </Animated.View>
  );
};

// Main AR Screen
export default function ARScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [waypoints, setWaypoints] = useState([]);
  const [userLocation, setUserLocation] = useState(null);
  const [compassHeading, setCompassHeading] = useState(0);
  const [deviceOrientation, setDeviceOrientation] = useState(0);
  const [settings, setSettings] = useState(null);
  const [arEnabled, setArEnabled] = useState(false);
  const [subscription, setSubscription] = useState(null);
  const [magnetometerSubscription, setMagnetometerSubscription] = useState(null);
  const [gyroscopeSubscription, setGyroscopeSubscription] = useState(null);

  useFocusEffect(
    React.useCallback(() => {
      loadData();
      startTracking();

      return () => {
        stopTracking();
      };
    }, [])
  );

  const loadData = async () => {
    const wps = await loadWaypoints();
    // Only show waypoints within 1km for AR
    const nearby = wps.filter((wp) => {
      if (!userLocation) return true;
      const dist = calculateDistance(
        userLocation.latitude,
        userLocation.longitude,
        wp.latitude,
        wp.longitude
      );
      return dist <= 1000;
    });
    setWaypoints(nearby);

    const sett = await loadSettings();
    setSettings(sett);
  };

  const startTracking = async () => {
    // Location tracking
    const sub = await watchLocation((loc) => {
      setUserLocation(loc);
      loadData(); // Reload to filter nearby waypoints
    });
    setSubscription(sub);

    // Compass/Magnetometer tracking
    Sensors.Magnetometer.setUpdateInterval(100);
    const magSub = Sensors.Magnetometer.addListener((data) => {
      const { x, y } = data;
      let heading = Math.atan2(y, x) * (180 / Math.PI);
      if (heading < 0) heading += 360;
      setCompassHeading(heading);
    });
    setMagnetometerSubscription(magSub);

    // Gyroscope for device tilt
    Sensors.Gyroscope.setUpdateInterval(100);
    const gyroSub = Sensors.Gyroscope.addListener((data) => {
      const { y } = data;
      setDeviceOrientation((prev) => prev + y * 2);
    });
    setGyroscopeSubscription(gyroSub);
  };

  const stopTracking = () => {
    if (subscription) {
      subscription.remove();
    }
    if (magnetometerSubscription) {
      magnetometerSubscription.remove();
    }
    if (gyroscopeSubscription) {
      gyroscopeSubscription.remove();
    }
  };

  const handleEnableAR = async () => {
    if (Platform.OS === 'web') {
      Alert.alert('AR Not Available', 'AR mode is only available on mobile devices');
      return;
    }
    
    if (!permission?.granted) {
      const result = await requestPermission();
      if (!result.granted) {
        Alert.alert('Camera Permission', 'Camera access is required for AR mode');
        return;
      }
    }
    
    setArEnabled(true);
  };

  if (!arEnabled) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>AR Navigation</Text>
        </View>

        <View style={styles.infoContainer}>
          <Ionicons name="scan" size={80} color="#3b82f6" />
          <Text style={styles.infoTitle}>AR Waypoint Beacons</Text>
          <Text style={styles.infoText}>
            View waypoints as floating AR beacons in the real world.
            Point your camera around to see waypoints in their actual direction.
          </Text>

          <View style={styles.features}>
            <View style={styles.feature}>
              <Ionicons name="location" size={24} color="#3b82f6" />
              <Text style={styles.featureText}>3D Waypoint Markers</Text>
            </View>
            <View style={styles.feature}>
              <Ionicons name="compass" size={24} color="#3b82f6" />
              <Text style={styles.featureText}>Real-time Direction</Text>
            </View>
            <View style={styles.feature}>
              <Ionicons name="navigate" size={24} color="#3b82f6" />
              <Text style={styles.featureText}>Distance Labels</Text>
            </View>
          </View>

          {waypoints.length === 0 && (
            <Text style={styles.warningText}>
              ⚠️ No waypoints nearby. Add some waypoints first!
            </Text>
          )}

          {waypoints.length > 0 && (
            <Text style={styles.waypointCount}>
              {waypoints.length} waypoint(s) within range
            </Text>
          )}

          <TouchableOpacity
            style={[
              styles.enableButton,
              waypoints.length === 0 && styles.enableButtonDisabled,
            ]}
            onPress={handleEnableAR}
            disabled={waypoints.length === 0}
          >
            <Ionicons name="scan" size={24} color="#fff" />
            <Text style={styles.enableButtonText}>Start AR Mode</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView style={styles.camera} facing="back">
        {/* AR Beacon Overlays */}
        {waypoints.map((waypoint) => (
          <ARBeacon
            key={waypoint.id}
            waypoint={waypoint}
            userLocation={userLocation}
            compassHeading={compassHeading}
            deviceOrientation={deviceOrientation}
            settings={settings}
          />
        ))}

        {/* AR Overlay UI */}
        <View style={styles.arOverlay}>
          <View style={styles.arHeader}>
            <TouchableOpacity
              style={styles.arBackButton}
              onPress={() => setArEnabled(false)}
            >
              <Ionicons name="arrow-back" size={24} color="#fff" />
              <Text style={styles.arBackText}>Exit AR</Text>
            </TouchableOpacity>
          </View>

          {/* Compass indicator */}
          <View style={styles.compassContainer}>
            <View style={styles.compassCircle}>
              <Text style={styles.compassText}>N</Text>
              <Text style={styles.compassDegrees}>{compassHeading.toFixed(0)}°</Text>
            </View>
          </View>

          {/* Info panel */}
          <View style={styles.arInfo}>
            <View style={styles.arInfoRow}>
              <Ionicons name="location" size={16} color="#3b82f6" />
              <Text style={styles.arInfoText}>
                {waypoints.length} nearby
              </Text>
            </View>
            {userLocation && (
              <View style={styles.arInfoRow}>
                <Ionicons name="navigate" size={16} color="#10b981" />
                <Text style={styles.arInfoText}>Tracking</Text>
              </View>
            )}
          </View>

          {/* Crosshair center */}
          <View style={styles.crosshair}>
            <View style={styles.crosshairHorizontal} />
            <View style={styles.crosshairVertical} />
          </View>

          {/* Instructions */}
          <View style={styles.arInstructions}>
            <Ionicons name="scan" size={20} color="#3b82f6" />
            <Text style={styles.arInstructionsText}>
              Point camera at waypoint directions
            </Text>
          </View>
        </View>
      </CameraView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  header: {
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#1e293b',
  },
  title: {
    color: '#fff',
    fontSize: 28,
    fontWeight: 'bold',
  },
  infoContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  infoTitle: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 12,
  },
  infoText: {
    color: '#94a3b8',
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  features: {
    width: '100%',
    marginBottom: 32,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1e293b',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    gap: 12,
  },
  featureText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  warningText: {
    color: '#fbbf24',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
  },
  waypointCount: {
    color: '#3b82f6',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 20,
  },
  enableButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3b82f6',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
    gap: 12,
  },
  enableButtonDisabled: {
    backgroundColor: '#334155',
  },
  enableButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  camera: {
    flex: 1,
  },
  beacon: {
    position: 'absolute',
    alignItems: 'center',
  },
  beaconIcon: {
    backgroundColor: 'rgba(59, 130, 246, 0.3)',
    borderRadius: 100,
    borderWidth: 3,
    borderColor: '#3b82f6',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
  },
  beaconLabel: {
    marginTop: 8,
    backgroundColor: 'rgba(15, 23, 42, 0.9)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    minWidth: 100,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#3b82f6',
  },
  beaconTitle: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  beaconDistance: {
    color: '#3b82f6',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  beaconBearing: {
    color: '#94a3b8',
    fontSize: 10,
    marginTop: 2,
  },
  beaconLine: {
    width: 2,
    height: 100,
    backgroundColor: 'rgba(59, 130, 246, 0.5)',
    marginTop: 4,
  },
  arOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'box-none',
  },
  arHeader: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
    pointerEvents: 'auto',
  },
  arBackButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(30, 41, 59, 0.9)',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: '#3b82f6',
  },
  arBackText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  compassContainer: {
    position: 'absolute',
    top: 140,
    left: 20,
    pointerEvents: 'none',
  },
  compassCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(30, 41, 59, 0.9)',
    borderWidth: 2,
    borderColor: '#3b82f6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  compassText: {
    color: '#3b82f6',
    fontSize: 20,
    fontWeight: 'bold',
  },
  compassDegrees: {
    color: '#fff',
    fontSize: 12,
    marginTop: 4,
  },
  arInfo: {
    position: 'absolute',
    top: 140,
    right: 20,
    backgroundColor: 'rgba(30, 41, 59, 0.9)',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#3b82f6',
    gap: 8,
    pointerEvents: 'none',
  },
  arInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  arInfoText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  crosshair: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: 40,
    height: 40,
    marginLeft: -20,
    marginTop: -20,
    pointerEvents: 'none',
  },
  crosshairHorizontal: {
    position: 'absolute',
    top: '50%',
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: 'rgba(59, 130, 246, 0.5)',
  },
  crosshairVertical: {
    position: 'absolute',
    left: '50%',
    top: 0,
    bottom: 0,
    width: 2,
    backgroundColor: 'rgba(59, 130, 246, 0.5)',
  },
  arInstructions: {
    position: 'absolute',
    bottom: 40,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(30, 41, 59, 0.9)',
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: '#3b82f6',
    pointerEvents: 'none',
  },
  arInstructionsText: {
    color: '#fff',
    fontSize: 14,
    textAlign: 'center',
    fontWeight: '600',
  },
});
