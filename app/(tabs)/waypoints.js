import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Share,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import QRCode from 'react-native-qrcode-svg';
import WaypointCard from '../../components/WaypointCard';
import AddWaypointModal from '../../components/AddWaypointModal';
import {
  loadWaypoints,
  addWaypoint,
  deleteWaypoint,
  updateWaypoint,
  exportWaypoints,
  importWaypoints,
  loadSettings,
} from '../../utils/storage';
import { getCurrentLocation } from '../../utils/location';
import { calculateDistance } from '../../utils/geoUtils';

export default function WaypointsScreen() {
  const [waypoints, setWaypoints] = useState([]);
  const [filteredWaypoints, setFilteredWaypoints] = useState([]);
  const [userLocation, setUserLocation] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [settings, setSettings] = useState(null);
  const [showQR, setShowQR] = useState(false);
  const [qrData, setQrData] = useState('');
  const [showImport, setShowImport] = useState(false);
  const [importText, setImportText] = useState('');

  useFocusEffect(
    React.useCallback(() => {
      loadData();
    }, [])
  );

  useEffect(() => {
    getUserLocation();
  }, []);

  useEffect(() => {
    filterWaypoints();
  }, [searchQuery, waypoints]);

  const loadData = async () => {
    const wps = await loadWaypoints();
    setWaypoints(wps);
    
    const sett = await loadSettings();
    setSettings(sett);
  };

  const getUserLocation = async () => {
    const location = await getCurrentLocation();
    if (location) {
      setUserLocation(location);
    }
  };

  const filterWaypoints = () => {
    if (!searchQuery.trim()) {
      setFilteredWaypoints(waypoints);
      return;
    }

    const filtered = waypoints.filter(
      (wp) =>
        wp.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        wp.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        wp.category?.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredWaypoints(filtered);
  };

  const handleAddWaypoint = async (waypointData) => {
    const newWaypoint = await addWaypoint(waypointData);
    if (newWaypoint) {
      setWaypoints([...waypoints, newWaypoint]);
      Alert.alert('Success', 'Waypoint added successfully');
    }
  };

  const handleDeleteWaypoint = (id) => {
    Alert.alert('Delete Waypoint', 'Are you sure you want to delete this waypoint?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          const success = await deleteWaypoint(id);
          if (success) {
            setWaypoints(waypoints.filter((w) => w.id !== id));
          }
        },
      },
    ]);
  };

  const handleSetActive = async (waypoint) => {
    // Clear all active states
    const updated = waypoints.map((w) => ({ ...w, isActive: false }));
    
    // Set this one as active
    const index = updated.findIndex((w) => w.id === waypoint.id);
    if (index !== -1) {
      updated[index].isActive = true;
      await updateWaypoint(waypoint.id, { isActive: true });
    }
    
    setWaypoints(updated);
  };

  const handleExport = async () => {
    const data = await exportWaypoints();
    if (data) {
      setQrData(data);
      setShowQR(true);
    }
  };

  const handleShare = async () => {
    const data = await exportWaypoints();
    if (data) {
      try {
        await Share.share({
          message: `Waypoints Data:\n\n${data}`,
          title: 'Share Waypoints',
        });
      } catch (error) {
        console.error('Error sharing:', error);
      }
    }
  };

  const handleImport = async () => {
    if (!importText.trim()) {
      Alert.alert('Error', 'Please paste waypoint data');
      return;
    }

    const count = await importWaypoints(importText);
    if (count > 0) {
      Alert.alert('Success', `Imported ${count} waypoint(s)`);
      setShowImport(false);
      setImportText('');
      loadData();
    } else {
      Alert.alert('Error', 'Invalid waypoint data');
    }
  };

  const getDistance = (waypoint) => {
    if (!userLocation) return null;
    return calculateDistance(
      userLocation.latitude,
      userLocation.longitude,
      waypoint.latitude,
      waypoint.longitude,
      settings?.distanceUnit || 'meters'
    );
  };

  const renderWaypoint = ({ item }) => {
    const distance = getDistance(item);
    return (
      <WaypointCard
        waypoint={item}
        distance={distance}
        onPress={() => handleSetActive(item)}
        onDelete={() => handleDeleteWaypoint(item.id)}
        isActive={item.isActive}
      />
    );
  };

  if (showQR) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Export Waypoints</Text>
          <TouchableOpacity onPress={() => setShowQR(false)}>
            <Ionicons name="close" size={28} color="#fff" />
          </TouchableOpacity>
        </View>
        <View style={styles.qrContainer}>
          <QRCode value={qrData} size={250} backgroundColor="#fff" />
          <Text style={styles.qrText}>Scan this QR code to import waypoints</Text>
          <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
            <Ionicons name="share-social" size={20} color="#fff" />
            <Text style={styles.shareButtonText}>Share as Text</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (showImport) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Import Waypoints</Text>
          <TouchableOpacity onPress={() => setShowImport(false)}>
            <Ionicons name="close" size={28} color="#fff" />
          </TouchableOpacity>
        </View>
        <View style={styles.importContainer}>
          <Text style={styles.importLabel}>Paste waypoint data:</Text>
          <TextInput
            style={styles.importInput}
            value={importText}
            onChangeText={setImportText}
            placeholder="Paste JSON data here"
            placeholderTextColor="#64748b"
            multiline
            numberOfLines={10}
          />
          <TouchableOpacity style={styles.importButton} onPress={handleImport}>
            <Text style={styles.importButtonText}>Import</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Waypoints</Text>
        <View style={styles.headerButtons}>
          <TouchableOpacity style={styles.iconButton} onPress={() => setShowImport(true)}>
            <Ionicons name="download" size={24} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconButton} onPress={handleExport}>
            <Ionicons name="qr-code" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#64748b" />
        <TextInput
          style={styles.searchInput}
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search waypoints..."
          placeholderTextColor="#64748b"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={20} color="#64748b" />
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={filteredWaypoints}
        renderItem={renderWaypoint}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="location-outline" size={64} color="#64748b" />
            <Text style={styles.emptyText}>No waypoints yet</Text>
            <Text style={styles.emptySubtext}>
              Tap the + button to add your first waypoint
            </Text>
          </View>
        }
      />

      <TouchableOpacity
        style={styles.addButton}
        onPress={() => setModalVisible(true)}
      >
        <Ionicons name="add" size={32} color="#fff" />
      </TouchableOpacity>

      <AddWaypointModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onAdd={handleAddWaypoint}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#1e293b',
  },
  title: {
    color: '#fff',
    fontSize: 28,
    fontWeight: 'bold',
  },
  headerButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  iconButton: {
    padding: 8,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1e293b',
    margin: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    color: '#fff',
    fontSize: 16,
  },
  list: {
    padding: 16,
    paddingTop: 0,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
  },
  emptyText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 16,
  },
  emptySubtext: {
    color: '#64748b',
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  addButton: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#3b82f6',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 8,
  },
  qrContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  qrText: {
    color: '#94a3b8',
    fontSize: 16,
    marginTop: 24,
    textAlign: 'center',
  },
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3b82f6',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 24,
    gap: 8,
  },
  shareButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  importContainer: {
    flex: 1,
    padding: 20,
  },
  importLabel: {
    color: '#94a3b8',
    fontSize: 16,
    marginBottom: 12,
  },
  importInput: {
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 12,
    padding: 16,
    color: '#fff',
    fontSize: 14,
    height: 200,
    textAlignVertical: 'top',
  },
  importButton: {
    backgroundColor: '#3b82f6',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 16,
  },
  importButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
