import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { formatDistance } from '../utils/geoUtils';

export default function WaypointCard({ waypoint, distance, onPress, onDelete, isActive }) {
  return (
    <TouchableOpacity
      style={[styles.card, isActive && styles.activeCard]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.iconContainer}>
        <Ionicons
          name={waypoint.category === 'home' ? 'home' : waypoint.category === 'work' ? 'briefcase' : 'location'}
          size={24}
          color={isActive ? '#3b82f6' : '#64748b'}
        />
      </View>
      
      <View style={styles.content}>
        <Text style={styles.title}>{waypoint.title}</Text>
        {waypoint.description && (
          <Text style={styles.description} numberOfLines={1}>
            {waypoint.description}
          </Text>
        )}
        <View style={styles.metaContainer}>
          {waypoint.category && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{waypoint.category}</Text>
            </View>
          )}
          {distance !== null && (
            <Text style={styles.distance}>
              {formatDistance(distance)}
            </Text>
          )}
        </View>
      </View>
      
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={(e) => {
          e.stopPropagation();
          onDelete();
        }}
      >
        <Ionicons name="trash-outline" size={20} color="#ef4444" />
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#1e293b',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#334155',
    alignItems: 'center',
  },
  activeCard: {
    borderColor: '#3b82f6',
    borderWidth: 2,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#334155',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  content: {
    flex: 1,
  },
  title: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  description: {
    color: '#94a3b8',
    fontSize: 14,
    marginBottom: 8,
  },
  metaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  badge: {
    backgroundColor: '#334155',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  badgeText: {
    color: '#94a3b8',
    fontSize: 12,
    fontWeight: '500',
  },
  distance: {
    color: '#3b82f6',
    fontSize: 14,
    fontWeight: '600',
  },
  deleteButton: {
    padding: 8,
  },
});
