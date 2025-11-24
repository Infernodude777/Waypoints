import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, Platform } from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import AddWaypointModal from '../../components/AddWaypointModal';
import DirectionalArrow from '../../components/DirectionalArrow';
import {
  loadWaypoints,
  addWaypoint,
  loadSettings,
} from '../../utils/storage';
import { getCurrentLocation, watchLocation } from '../../utils/location';
import { calculateDistance, calculateBearing, formatDistance } from '../../utils/geoUtils';
import { getRoute } from '../../utils/mapUtils';

export default function MapScreen() {
  const [waypoints, setWaypoints] = useState([]);
  const [activeWaypoint, setActiveWaypoint] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [bearing, setBearing] = useState(0);
  const [distance, setDistance] = useState(null);
  const [settings, setSettings] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [routeCoordinates, setRouteCoordinates] = useState(null);
  const [mapTapCoords, setMapTapCoords] = useState(null);
  const [indoorMode, setIndoorMode] = useState(false);

  const mapRef = useRef(null);
  const locationSubscription = useRef(null);

  // Load data on mount
  useEffect(() => {
    loadData();
    startLocationTracking();

    return () => {
      if (locationSubscription.current) {
        locationSubscription.current.remove();
      }
    };
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    const wps = await loadWaypoints();
    setWaypoints(wps);
    
    const sett = await loadSettings();
    setSettings(sett);

    // Set active waypoint if exists
    const active = wps.find((w) => w.isActive);
    if (active) {
      setActiveWaypoint(active);
    }
  };

  const startLocationTracking = async () => {
    const location = await getCurrentLocation();
    if (location) {
      setUserLocation(location);
    }

    locationSubscription.current = await watchLocation((loc) => {
      setUserLocation(loc);
    });
  };

  // Update bearing and distance when location or active waypoint changes
  useEffect(() => {
    if (userLocation && activeWaypoint) {
      const dist = calculateDistance(
        userLocation.latitude,
        userLocation.longitude,
        activeWaypoint.latitude,
        activeWaypoint.longitude,
        settings?.distanceUnit || 'meters'
      );
      setDistance(dist);

      const bear = calculateBearing(
        userLocation.latitude,
        userLocation.longitude,
        activeWaypoint.latitude,
        activeWaypoint.longitude
      );
      setBearing(bear);

      // Fetch route
      fetchRoute();
    }
  }, [userLocation, activeWaypoint]);

  const fetchRoute = async () => {
    if (userLocation && activeWaypoint) {
      const route = await getRoute(
        userLocation.latitude,
        userLocation.longitude,
        activeWaypoint.latitude,
        activeWaypoint.longitude
      );
      if (route) {
        setRouteCoordinates(route.coordinates);
      }
    }
  };

  const handleAddWaypoint = async (waypointData) => {
    const newWaypoint = await addWaypoint(waypointData);
    if (newWaypoint) {
      setWaypoints([...waypoints, newWaypoint]);
      Alert.alert('Success', 'Waypoint added successfully');
    }
  };

  const handleMapPress = async (coordinate) => {
    setMapTapCoords(coordinate);
    
    Alert.alert(
      'Add Waypoint',
      'Do you want to add a waypoint at this location?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Add',
          onPress: () => {
            setModalVisible(true);
          },
        },
      ]
    );
  };

  const centerOnUser = () => {
    if (userLocation && mapRef.current) {
      mapRef.current.animateToRegion({
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      }, 1000);
    }
  };

  const centerOnWaypoint = () => {
    if (activeWaypoint && mapRef.current) {
      mapRef.current.animateToRegion({
        latitude: activeWaypoint.latitude,
        longitude: activeWaypoint.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      }, 1000);
    }
  };

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        showsUserLocation={true}
        showsMyLocationButton={false}
        region={
          userLocation
            ? {
                latitude: userLocation.latitude,
                longitude: userLocation.longitude,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
              }
            : {
                latitude: 37.78825,
                longitude: -122.4324,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
              }
        }
        onPress={(e) => handleMapPress(e.nativeEvent.coordinate)}
      >
        {/* Waypoint markers */}
        {waypoints.map((waypoint) => (
          <Marker
            key={waypoint.id}
            coordinate={{
              latitude: waypoint.latitude,
              longitude: waypoint.longitude,
            }}
            onPress={() => setActiveWaypoint(waypoint)}
            pinColor={activeWaypoint?.id === waypoint.id ? '#3b82f6' : '#ef4444'}
          >
            <View
              style={[
                styles.waypointMarker,
                activeWaypoint?.id === waypoint.id && styles.activeMarker,
              ]}
            >
              <Ionicons
                name="location"
                size={30}
                color={activeWaypoint?.id === waypoint.id ? '#3b82f6' : '#ef4444'}
              />
            </View>
          </Marker>
        ))}

        {/* Route line */}
        {routeCoordinates && (
          <Polyline
            coordinates={routeCoordinates}
            strokeColor="#3b82f6"
            strokeWidth={4}
          />
        )}
      </MapView>

      {/* Active waypoint panel */}
      {activeWaypoint && (
        <View style={styles.activePanel}>
          <View style={styles.activePanelContent}>
            <View style={styles.activePanelText}>
              <Text style={styles.activePanelTitle}>{activeWaypoint.title}</Text>
              {distance !== null && (
                <Text style={styles.activePanelDistance}>
                  {formatDistance(distance, settings?.distanceUnit)}
                </Text>
              )}
            </View>
            <DirectionalArrow bearing={bearing} size={50} />
          </View>
          <TouchableOpacity
            style={styles.clearActiveButton}
            onPress={() => setActiveWaypoint(null)}
          >
            <Ionicons name="close-circle" size={24} color="#64748b" />
          </TouchableOpacity>
        </View>
      )}

      {/* Control buttons */}
      <View style={styles.controls}>
        <TouchableOpacity style={styles.controlButton} onPress={centerOnUser}>
          <Ionicons name="locate" size={24} color="#fff" />
        </TouchableOpacity>

        {activeWaypoint && (
          <TouchableOpacity style={styles.controlButton} onPress={centerOnWaypoint}>
            <Ionicons name="navigate" size={24} color="#fff" />
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={styles.controlButton}
          onPress={() => setIndoorMode(!indoorMode)}
        >
          <Ionicons name={indoorMode ? 'map' : 'business'} size={24} color="#fff" />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.controlButton, styles.addButton]}
          onPress={() => setModalVisible(true)}
        >
          <Ionicons name="add" size={28} color="#fff" />
        </TouchableOpacity>
      </View>

      <AddWaypointModal
        visible={modalVisible}
        onClose={() => {
          setModalVisible(false);
          setMapTapCoords(null);
        }}
        onAdd={handleAddWaypoint}
        initialCoords={mapTapCoords}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  map: {
    flex: 1,
  },
  userMarker: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(59, 130, 246, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  userMarkerInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#3b82f6',
    borderWidth: 2,
    borderColor: '#fff',
  },
  waypointMarker: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeMarker: {
    transform: [{ scale: 1.2 }],
  },
  activePanel: {
    position: 'absolute',
    top: 60,
    left: 16,
    right: 16,
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  activePanelContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  activePanelText: {
    flex: 1,
  },
  activePanelTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  activePanelDistance: {
    color: '#3b82f6',
    fontSize: 16,
    fontWeight: '600',
  },
  clearActiveButton: {
    marginLeft: 12,
  },
  controls: {
    position: 'absolute',
    right: 16,
    bottom: 100,
    gap: 12,
  },
  controlButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#1e293b',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  addButton: {
    backgroundColor: '#3b82f6',
    width: 60,
    height: 60,
    borderRadius: 30,
  },
});
