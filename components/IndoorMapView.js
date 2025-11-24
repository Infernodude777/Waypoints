import React, { useState, useRef } from 'react';
import {
  View,
  Image,
  StyleSheet,
  TouchableOpacity,
  Text,
  Alert,
  TextInput,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';

export default function IndoorMapView({
  imageUri,
  waypoints = [],
  userPosition,
  onAddWaypoint,
  onSelectWaypoint,
  scale = 1, // meters per pixel
}) {
  const [showScaleModal, setShowScaleModal] = useState(false);
  const [scaleValue, setScaleValue] = useState(scale.toString());
  const [currentScale, setCurrentScale] = useState(scale);

  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const zoom = useSharedValue(1);
  const savedScale = useSharedValue(1);

  // Pan gesture
  const panGesture = Gesture.Pan()
    .onUpdate((e) => {
      translateX.value = e.translationX;
      translateY.value = e.translationY;
    })
    .onEnd(() => {
      translateX.value = withSpring(0);
      translateY.value = withSpring(0);
    });

  // Pinch gesture for zoom
  const pinchGesture = Gesture.Pinch()
    .onUpdate((e) => {
      zoom.value = savedScale.value * e.scale;
    })
    .onEnd(() => {
      savedScale.value = zoom.value;
    });

  const composed = Gesture.Simultaneous(panGesture, pinchGesture);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: zoom.value },
    ],
  }));

  const handleMapPress = (event) => {
    const { locationX, locationY } = event.nativeEvent;
    
    Alert.alert(
      'Add Waypoint',
      'Do you want to add a waypoint at this location?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Add',
          onPress: () => {
            if (onAddWaypoint) {
              onAddWaypoint({
                x: locationX,
                y: locationY,
                type: 'indoor',
              });
            }
          },
        },
      ]
    );
  };

  const handleSetScale = () => {
    const newScale = parseFloat(scaleValue);
    if (isNaN(newScale) || newScale <= 0) {
      Alert.alert('Error', 'Please enter a valid scale value');
      return;
    }
    setCurrentScale(newScale);
    setShowScaleModal(false);
  };

  const calculateDistance = (x1, y1, x2, y2) => {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const pixelDistance = Math.sqrt(dx * dx + dy * dy);
    return pixelDistance * currentScale;
  };

  return (
    <View style={styles.container}>
      <GestureDetector gesture={composed}>
        <Animated.View style={[styles.mapContainer, animatedStyle]}>
          <TouchableOpacity activeOpacity={1} onPress={handleMapPress}>
            <Image
              source={{ uri: imageUri }}
              style={styles.mapImage}
              resizeMode="contain"
            />
          </TouchableOpacity>

          {/* Render waypoint markers */}
          {waypoints.map((waypoint, index) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.marker,
                {
                  left: waypoint.x,
                  top: waypoint.y,
                },
              ]}
              onPress={() => onSelectWaypoint && onSelectWaypoint(waypoint)}
            >
              <Ionicons name="location" size={30} color="#ef4444" />
            </TouchableOpacity>
          ))}

          {/* User position indicator */}
          {userPosition && (
            <View
              style={[
                styles.userIndicator,
                {
                  left: userPosition.x,
                  top: userPosition.y,
                },
              ]}
            >
              <View style={styles.userDot} />
            </View>
          )}
        </Animated.View>
      </GestureDetector>

      {/* Controls */}
      <View style={styles.controls}>
        <TouchableOpacity
          style={styles.controlButton}
          onPress={() => setShowScaleModal(true)}
        >
          <Ionicons name="resize" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.scaleText}>
          Scale: {currentScale}m/px
        </Text>
      </View>

      {/* Scale calibration modal */}
      <Modal
        visible={showScaleModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowScaleModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Set Map Scale</Text>
            <Text style={styles.modalDescription}>
              Enter the scale in meters per pixel. Measure a known distance on
              the floor plan to calculate this.
            </Text>
            <TextInput
              style={styles.modalInput}
              value={scaleValue}
              onChangeText={setScaleValue}
              keyboardType="decimal-pad"
              placeholder="e.g., 0.05"
              placeholderTextColor="#64748b"
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonCancel]}
                onPress={() => setShowScaleModal(false)}
              >
                <Text style={styles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonConfirm]}
                onPress={handleSetScale}
              >
                <Text style={styles.modalButtonText}>Set Scale</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  mapContainer: {
    flex: 1,
  },
  mapImage: {
    width: '100%',
    height: '100%',
  },
  marker: {
    position: 'absolute',
    width: 30,
    height: 30,
    marginLeft: -15,
    marginTop: -30,
  },
  userIndicator: {
    position: 'absolute',
    width: 20,
    height: 20,
    marginLeft: -10,
    marginTop: -10,
    backgroundColor: 'rgba(59, 130, 246, 0.3)',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  userDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#3b82f6',
    borderWidth: 2,
    borderColor: '#fff',
  },
  controls: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    alignItems: 'center',
    gap: 8,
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
  scaleText: {
    color: '#94a3b8',
    fontSize: 12,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 20,
    width: '100%',
    maxWidth: 400,
  },
  modalTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  modalDescription: {
    color: '#94a3b8',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  modalInput: {
    backgroundColor: '#0f172a',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 8,
    padding: 12,
    color: '#fff',
    fontSize: 16,
    marginBottom: 16,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  modalButtonCancel: {
    backgroundColor: '#334155',
  },
  modalButtonConfirm: {
    backgroundColor: '#3b82f6',
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
