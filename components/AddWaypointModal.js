import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getCurrentLocation, geocodeAddress } from '../utils/location';

export default function AddWaypointModal({ visible, onClose, onAdd }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [category, setCategory] = useState('general');
  const [alertRadius, setAlertRadius] = useState('50');
  const [enableAlert, setEnableAlert] = useState(false);

  const categories = ['general', 'home', 'work', 'food', 'shop', 'travel', 'other'];

  const handleAddCurrentLocation = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a title');
      return;
    }

    const location = await getCurrentLocation();
    if (location) {
      onAdd({
        title: title.trim(),
        description: description.trim(),
        latitude: location.latitude,
        longitude: location.longitude,
        category,
        alertEnabled: enableAlert,
        alertRadius: parseInt(alertRadius) || 50,
      });
      resetForm();
    } else {
      Alert.alert('Error', 'Could not get current location');
    }
  };

  const handleAddFromAddress = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a title');
      return;
    }
    if (!address.trim()) {
      Alert.alert('Error', 'Please enter an address');
      return;
    }

    const location = await geocodeAddress(address.trim());
    if (location) {
      onAdd({
        title: title.trim(),
        description: description.trim(),
        latitude: location.latitude,
        longitude: location.longitude,
        category,
        alertEnabled: enableAlert,
        alertRadius: parseInt(alertRadius) || 50,
        address: address.trim(),
      });
      resetForm();
    } else {
      Alert.alert('Error', 'Could not find that address');
    }
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setAddress('');
    setCategory('general');
    setAlertRadius('50');
    setEnableAlert(false);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Add Waypoint</Text>
            <TouchableOpacity onPress={resetForm}>
              <Ionicons name="close" size={24} color="#fff" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content}>
            <Text style={styles.label}>Title *</Text>
            <TextInput
              style={styles.input}
              value={title}
              onChangeText={setTitle}
              placeholder="Enter waypoint title"
              placeholderTextColor="#64748b"
            />

            <Text style={styles.label}>Description</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={description}
              onChangeText={setDescription}
              placeholder="Enter description (optional)"
              placeholderTextColor="#64748b"
              multiline
              numberOfLines={3}
            />

            <Text style={styles.label}>Address</Text>
            <TextInput
              style={styles.input}
              value={address}
              onChangeText={setAddress}
              placeholder="Enter address (optional)"
              placeholderTextColor="#64748b"
            />

            <Text style={styles.label}>Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesScroll}>
              {categories.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.categoryButton,
                    category === cat && styles.categoryButtonActive,
                  ]}
                  onPress={() => setCategory(cat)}
                >
                  <Text
                    style={[
                      styles.categoryText,
                      category === cat && styles.categoryTextActive,
                    ]}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={styles.alertContainer}>
              <TouchableOpacity
                style={styles.checkbox}
                onPress={() => setEnableAlert(!enableAlert)}
              >
                <Ionicons
                  name={enableAlert ? 'checkbox' : 'square-outline'}
                  size={24}
                  color={enableAlert ? '#3b82f6' : '#64748b'}
                />
                <Text style={styles.checkboxLabel}>Enable proximity alert</Text>
              </TouchableOpacity>

              {enableAlert && (
                <View style={styles.radiusInput}>
                  <Text style={styles.label}>Alert radius (meters)</Text>
                  <TextInput
                    style={styles.input}
                    value={alertRadius}
                    onChangeText={setAlertRadius}
                    keyboardType="numeric"
                    placeholder="50"
                    placeholderTextColor="#64748b"
                  />
                </View>
              )}
            </View>
          </ScrollView>

          <View style={styles.buttons}>
            <TouchableOpacity
              style={[styles.button, styles.buttonPrimary]}
              onPress={handleAddCurrentLocation}
            >
              <Ionicons name="navigate" size={20} color="#fff" />
              <Text style={styles.buttonText}>Add at Current Location</Text>
            </TouchableOpacity>

            {address.trim() && (
              <TouchableOpacity
                style={[styles.button, styles.buttonSecondary]}
                onPress={handleAddFromAddress}
              >
                <Ionicons name="location" size={20} color="#3b82f6" />
                <Text style={[styles.buttonText, styles.buttonSecondaryText]}>
                  Add from Address
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-end',
  },
  modal: {
    backgroundColor: '#0f172a',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  headerTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  content: {
    padding: 20,
  },
  label: {
    color: '#94a3b8',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 8,
    padding: 12,
    color: '#fff',
    fontSize: 16,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  categoriesScroll: {
    marginBottom: 8,
  },
  categoryButton: {
    backgroundColor: '#1e293b',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#334155',
  },
  categoryButtonActive: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6',
  },
  categoryText: {
    color: '#94a3b8',
    fontSize: 14,
    fontWeight: '500',
  },
  categoryTextActive: {
    color: '#fff',
  },
  alertContainer: {
    marginTop: 16,
  },
  checkbox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  checkboxLabel: {
    color: '#fff',
    fontSize: 16,
  },
  radiusInput: {
    marginTop: 8,
  },
  buttons: {
    padding: 20,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#334155',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 8,
  },
  buttonPrimary: {
    backgroundColor: '#3b82f6',
  },
  buttonSecondary: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#3b82f6',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  buttonSecondaryText: {
    color: '#3b82f6',
  },
});
