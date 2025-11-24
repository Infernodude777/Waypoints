import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Switch,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { loadSettings, saveSettings } from '../../utils/storage';
import { requestNotificationPermissions } from '../../utils/notifications';

export default function SettingsScreen() {
  const [settings, setSettings] = useState({
    distanceUnit: 'meters',
    mapProvider: 'mapbox',
    notificationsEnabled: true,
    proximityRadius: 50,
    indoorMapUri: null,
    indoorMapScale: 1,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const sett = await loadSettings();
    setSettings(sett);
  };

  const updateSetting = async (key, value) => {
    const updated = { ...settings, [key]: value };
    setSettings(updated);
    await saveSettings(updated);
  };

  const handleNotificationToggle = async (value) => {
    if (value) {
      const granted = await requestNotificationPermissions();
      if (!granted) {
        Alert.alert('Permission Denied', 'Please enable notifications in settings');
        return;
      }
    }
    updateSetting('notificationsEnabled', value);
  };

  const handlePickIndoorMap = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Please grant permission to access photos');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      updateSetting('indoorMapUri', result.assets[0].uri);
      Alert.alert('Success', 'Indoor map uploaded successfully');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
      </View>

      {/* Distance Unit */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Distance Unit</Text>
        <View style={styles.optionsContainer}>
          {['meters', 'km', 'miles'].map((unit) => (
            <TouchableOpacity
              key={unit}
              style={[
                styles.optionButton,
                settings.distanceUnit === unit && styles.optionButtonActive,
              ]}
              onPress={() => updateSetting('distanceUnit', unit)}
            >
              <Text
                style={[
                  styles.optionText,
                  settings.distanceUnit === unit && styles.optionTextActive,
                ]}
              >
                {unit.charAt(0).toUpperCase() + unit.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Map Provider */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Map Provider</Text>
        <View style={styles.optionsContainer}>
          {['mapbox', 'indoor'].map((provider) => (
            <TouchableOpacity
              key={provider}
              style={[
                styles.optionButton,
                settings.mapProvider === provider && styles.optionButtonActive,
              ]}
              onPress={() => updateSetting('mapProvider', provider)}
            >
              <Ionicons
                name={provider === 'mapbox' ? 'map' : 'business'}
                size={20}
                color={
                  settings.mapProvider === provider ? '#fff' : '#94a3b8'
                }
              />
              <Text
                style={[
                  styles.optionText,
                  settings.mapProvider === provider && styles.optionTextActive,
                ]}
              >
                {provider.charAt(0).toUpperCase() + provider.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Indoor Map Setup */}
      {settings.mapProvider === 'indoor' && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Indoor Map</Text>
          <TouchableOpacity style={styles.uploadButton} onPress={handlePickIndoorMap}>
            <Ionicons name="cloud-upload" size={24} color="#fff" />
            <Text style={styles.uploadButtonText}>
              {settings.indoorMapUri ? 'Change Floor Plan' : 'Upload Floor Plan'}
            </Text>
          </TouchableOpacity>
          {settings.indoorMapUri && (
            <Text style={styles.uploadedText}>✓ Floor plan uploaded</Text>
          )}
        </View>
      )}

      {/* Notifications */}
      <View style={styles.section}>
        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingTitle}>Proximity Notifications</Text>
            <Text style={styles.settingDescription}>
              Get notified when near a waypoint
            </Text>
          </View>
          <Switch
            value={settings.notificationsEnabled}
            onValueChange={handleNotificationToggle}
            trackColor={{ false: '#334155', true: '#3b82f6' }}
            thumbColor="#fff"
          />
        </View>
      </View>

      {/* Background Location */}
      <View style={styles.section}>
        <View style={styles.setting}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingTitle}>Background Location</Text>
            <Text style={styles.settingDescription}>
              Track location when app is closed (for proximity alerts)
            </Text>
          </View>
          <Switch
            value={settings.backgroundLocationEnabled || false}
            onValueChange={async (value) => {
              if (value) {
                const { startBackgroundLocation } = require('../../utils/location');
                const started = await startBackgroundLocation();
                if (started) {
                  updateSetting('backgroundLocationEnabled', true);
                  Alert.alert('Enabled', 'Background location tracking started');
                } else {
                  Alert.alert('Permission Required', 'Please grant background location permission in settings');
                }
              } else {
                const { stopBackgroundLocation } = require('../../utils/location');
                await stopBackgroundLocation();
                updateSetting('backgroundLocationEnabled', false);
              }
            }}
            trackColor={{ false: '#334155', true: '#3b82f6' }}
            thumbColor="#fff"
          />
        </View>
      </View>

      {/* Proximity Radius */}
      {settings.notificationsEnabled && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Proximity Radius: {settings.proximityRadius}m
          </Text>
          <View style={styles.radiusOptions}>
            {[25, 50, 100, 200, 500].map((radius) => (
              <TouchableOpacity
                key={radius}
                style={[
                  styles.radiusButton,
                  settings.proximityRadius === radius && styles.radiusButtonActive,
                ]}
                onPress={() => updateSetting('proximityRadius', radius)}
              >
                <Text
                  style={[
                    styles.radiusText,
                    settings.proximityRadius === radius && styles.radiusTextActive,
                  ]}
                >
                  {radius}m
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* App Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About</Text>
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Ionicons name="information-circle" size={20} color="#3b82f6" />
            <Text style={styles.infoText}>Waypoints v1.0.0</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="location" size={20} color="#3b82f6" />
            <Text style={styles.infoText}>GPS Navigation & AR Beacons</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="map" size={20} color="#3b82f6" />
            <Text style={styles.infoText}>Mapbox (Free Tier)</Text>
          </View>
        </View>
      </View>

      {/* Features List */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Features</Text>
        <View style={styles.featuresList}>
          <FeatureItem icon="navigate" text="Real-time GPS tracking" />
          <FeatureItem icon="map" text="Mapbox routing & directions" />
          <FeatureItem icon="scan" text="AR waypoint beacons" />
          <FeatureItem icon="notifications" text="Proximity alerts" />
          <FeatureItem icon="share-social" text="Export/Import waypoints" />
          <FeatureItem icon="qr-code" text="QR code sharing" />
          <FeatureItem icon="business" text="Indoor map support" />
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Built with React Native + Expo
        </Text>
        <Text style={styles.footerSubtext}>
          Free and open source
        </Text>
      </View>
    </ScrollView>
  );
}

const FeatureItem = ({ icon, text }) => (
  <View style={styles.featureItem}>
    <Ionicons name={icon} size={20} color="#3b82f6" />
    <Text style={styles.featureText}>{text}</Text>
  </View>
);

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
  section: {
    margin: 16,
    padding: 16,
    backgroundColor: '#1e293b',
    borderRadius: 12,
  },
  sectionTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  optionsContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  optionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#334155',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    gap: 8,
  },
  optionButtonActive: {
    backgroundColor: '#3b82f6',
  },
  optionText: {
    color: '#94a3b8',
    fontSize: 14,
    fontWeight: '600',
  },
  optionTextActive: {
    color: '#fff',
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  settingInfo: {
    flex: 1,
  },
  settingTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  settingDescription: {
    color: '#94a3b8',
    fontSize: 14,
  },
  radiusOptions: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  radiusButton: {
    backgroundColor: '#334155',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  radiusButtonActive: {
    backgroundColor: '#3b82f6',
  },
  radiusText: {
    color: '#94a3b8',
    fontSize: 14,
    fontWeight: '600',
  },
  radiusTextActive: {
    color: '#fff',
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#3b82f6',
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  uploadButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  uploadedText: {
    color: '#10b981',
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  infoCard: {
    gap: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  infoText: {
    color: '#94a3b8',
    fontSize: 14,
  },
  featuresList: {
    gap: 12,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  featureText: {
    color: '#94a3b8',
    fontSize: 14,
  },
  footer: {
    alignItems: 'center',
    padding: 32,
  },
  footerText: {
    color: '#64748b',
    fontSize: 14,
    marginBottom: 4,
  },
  footerSubtext: {
    color: '#475569',
    fontSize: 12,
  },
});
