// Haversine formula for calculating distance between two GPS coordinates
export const calculateDistance = (lat1, lon1, lat2, lon2, unit = 'meters') => {
  const R = 6371e3; // Earth's radius in meters
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  const distanceInMeters = R * c;

  switch (unit) {
    case 'km':
      return distanceInMeters / 1000;
    case 'miles':
      return distanceInMeters / 1609.34;
    default:
      return distanceInMeters;
  }
};

// Calculate bearing (direction) from one point to another
export const calculateBearing = (lat1, lon1, lat2, lon2) => {
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x =
    Math.cos(φ1) * Math.sin(φ2) -
    Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
  const θ = Math.atan2(y, x);
  const bearing = ((θ * 180) / Math.PI + 360) % 360;

  return bearing;
};

// Format distance with appropriate units
export const formatDistance = (distance, unit = 'meters') => {
  switch (unit) {
    case 'km':
      return distance < 1
        ? `${(distance * 1000).toFixed(0)}m`
        : `${distance.toFixed(2)}km`;
    case 'miles':
      return distance < 0.1
        ? `${(distance * 5280).toFixed(0)}ft`
        : `${distance.toFixed(2)}mi`;
    default:
      return distance < 1000
        ? `${distance.toFixed(0)}m`
        : `${(distance / 1000).toFixed(2)}km`;
  }
};

// Convert bearing to cardinal direction
export const bearingToCardinal = (bearing) => {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const index = Math.round(bearing / 45) % 8;
  return directions[index];
};

// Check if user is within range of waypoint
export const isWithinRange = (userLat, userLon, waypointLat, waypointLon, rangeInMeters) => {
  const distance = calculateDistance(userLat, userLon, waypointLat, waypointLon);
  return distance <= rangeInMeters;
};
