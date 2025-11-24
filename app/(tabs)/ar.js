import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  ViroARScene,
  ViroARSceneNavigator,
  ViroText,
  ViroBox,
  ViroAmbientLight,
  ViroMaterials,
  ViroAnimations,
  ViroNode,
} from '@viro-community/react-viro';
import * as Sensors from 'expo-sensors';
import { useFocusEffect } from '@react-navigation/native';
import { loadWaypoints, loadSettings } from '../../utils/storage';
import { getCurrentLocation, watchLocation } from '../../utils/location';
import { calculateDistance, calculateBearing, formatDistance } from '../../utils/geoUtils';

// Register materials and animations
ViroMaterials.createMaterials({
  beacon: {
    diffuseColor: '#3b82f6',
    lightingModel: 'Lambert',
  },
  beaconGlow: {
    diffuseColor: '#60a5fa',
    lightingModel: 'Lambert',
  },
});

ViroAnimations.registerAnimations({
  pulse: {
    properties: {
      scaleX: '+=0.2',
      scaleY: '+=0.2',
      scaleZ: '+=0.2',
    },
    duration: 1000,
    easing: 'EaseInEaseOut',
  },
  rotate: {
    properties: {
      rotateY: '+=90',
    },
    duration: 2000,
  },
});

// AR Scene Component
const ARWaypointScene = ({ waypoints, userLocation, compassHeading }) => {
  const renderWaypointBeacon = (waypoint, index) => {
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
    const relativeAngle = bearing - (compassHeading || 0);
    
    // Convert to radians and calculate position
    const angleRad = (relativeAngle * Math.PI) / 180;
    
    // Scale distance for AR view (cap at 50m for visibility)
    const scaledDistance = Math.min(distance, 50) / 10;
    
    const x = Math.sin(angleRad) * scaledDistance;
    const z = -Math.cos(angleRad) * scaledDistance;

    return (
      <ViroNode key={waypoint.id} position={[x, 0, z]}>
        {/* Beacon pillar */}
        <ViroBox
          position={[0, 1, 0]}
          scale={[0.2, 2, 0.2]}
          materials={['beacon']}
          animation={{
            name: 'pulse',
            run: true,
            loop: true,
          }}
        />
        
        {/* Beacon top */}
        <ViroBox
          position={[0, 2.2, 0]}
          scale={[0.3, 0.3, 0.3]}
          materials={['beaconGlow']}
          animation={{
            name: 'rotate',
            run: true,
            loop: true,
          }}
        />

        {/* Waypoint title */}
        <ViroText
          text={waypoint.title}
          position={[0, 2.8, 0]}
          scale={[0.5, 0.5, 0.5]}
          style={styles.arText}
          transformBehaviors={['billboard']}
        />

        {/* Distance label */}
        <ViroText
          text={formatDistance(distance)}
          position={[0, 2.4, 0]}
          scale={[0.4, 0.4, 0.4]}
          style={styles.arDistanceText}
          transformBehaviors={['billboard']}
        />
      </ViroNode>
    );
  };

  return (
    <ViroARScene>
      <ViroAmbientLight color="#ffffff" intensity={200} />
      {waypoints.map(renderWaypointBeacon)}
    </ViroARScene>
  );
};

// Main AR Screen
export default function ARScreen() {
  const [waypoints, setWaypoints] = useState([]);
  const [userLocation, setUserLocation] = useState(null);
  const [compassHeading, setCompassHeading] = useState(0);
  const [settings, setSettings] = useState(null);
  const [arEnabled, setArEnabled] = useState(false);
  const [subscription, setSubscription] = useState(null);
  const [magnetometerSubscription, setMagnetometerSubscription] = useState(null);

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
  };

  const stopTracking = () => {
    if (subscription) {
      subscription.remove();
    }
    if (magnetometerSubscription) {
      magnetometerSubscription.remove();
    }
  };

  const handleEnableAR = () => {
    if (Platform.OS === 'web') {
      Alert.alert('AR Not Available', 'AR mode is only available on mobile devices');
      return;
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
      <ViroARSceneNavigator
        autofocus={true}
        initialScene={{
          scene: () => (
            <ARWaypointScene
              waypoints={waypoints}
              userLocation={userLocation}
              compassHeading={compassHeading}
            />
          ),
        }}
        style={styles.arView}
      />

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

        <View style={styles.arInfo}>
          <Text style={styles.arInfoText}>
            Heading: {compassHeading.toFixed(0)}°
          </Text>
          <Text style={styles.arInfoText}>
            Waypoints: {waypoints.length}
          </Text>
        </View>

        <View style={styles.arInstructions}>
          <Text style={styles.arInstructionsText}>
            Move your camera to see waypoint beacons
          </Text>
        </View>
      </View>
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
  arView: {
    flex: 1,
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
  },
  arBackButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(30, 41, 59, 0.8)',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
    alignSelf: 'flex-start',
  },
  arBackText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  arInfo: {
    position: 'absolute',
    top: 140,
    right: 20,
    backgroundColor: 'rgba(30, 41, 59, 0.8)',
    padding: 12,
    borderRadius: 12,
  },
  arInfoText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  arInstructions: {
    position: 'absolute',
    bottom: 40,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(30, 41, 59, 0.8)',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  arInstructionsText: {
    color: '#fff',
    fontSize: 14,
    textAlign: 'center',
  },
  arText: {
    fontFamily: 'Arial',
    fontSize: 20,
    color: '#ffffff',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  arDistanceText: {
    fontFamily: 'Arial',
    fontSize: 16,
    color: '#3b82f6',
    textAlign: 'center',
    fontWeight: 'bold',
  },
});
