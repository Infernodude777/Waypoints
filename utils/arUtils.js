// ViroReact AR Scene Helper
// Additional AR scene configurations and helpers

import { ViroNode } from '@viro-community/react-viro';

// Calculate 3D position from GPS coordinates
export const gpsToARPosition = (
  userLat,
  userLon,
  targetLat,
  targetLon,
  compassHeading
) => {
  const R = 6371e3; // Earth radius in meters
  
  // Convert to radians
  const φ1 = (userLat * Math.PI) / 180;
  const φ2 = (targetLat * Math.PI) / 180;
  const Δφ = ((targetLat - userLat) * Math.PI) / 180;
  const Δλ = ((targetLon - userLon) * Math.PI) / 180;

  // Calculate distance
  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;

  // Calculate bearing
  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x =
    Math.cos(φ1) * Math.sin(φ2) -
    Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
  const θ = Math.atan2(y, x);
  const bearing = ((θ * 180) / Math.PI + 360) % 360;

  // Calculate relative angle
  const relativeAngle = bearing - (compassHeading || 0);
  const angleRad = (relativeAngle * Math.PI) / 180;

  // Scale distance for AR view
  const scaledDistance = Math.min(distance, 50) / 10;

  return {
    x: Math.sin(angleRad) * scaledDistance,
    y: 0,
    z: -Math.cos(angleRad) * scaledDistance,
    distance,
    bearing,
  };
};

// AR Beacon colors by category
export const getBeaconColor = (category) => {
  const colors = {
    home: '#10b981',
    work: '#f59e0b',
    food: '#ef4444',
    shop: '#8b5cf6',
    travel: '#06b6d4',
    general: '#3b82f6',
    other: '#6366f1',
  };
  return colors[category] || colors.general;
};

// Create pulsing animation for beacon
export const createBeaconAnimation = (name) => {
  return {
    name,
    properties: {
      scaleX: '+=0.3',
      scaleY: '+=0.3',
      scaleZ: '+=0.3',
      opacity: '-=0.2',
    },
    duration: 1500,
    easing: 'EaseInEaseOut',
  };
};

export default {
  gpsToARPosition,
  getBeaconColor,
  createBeaconAnimation,
};
