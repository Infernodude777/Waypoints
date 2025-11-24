// Mapbox Directions API (free tier: 100,000 requests/month)
const MAPBOX_ACCESS_TOKEN = 'YOUR_MAPBOX_ACCESS_TOKEN'; // Replace with your token

export const getRoute = async (startLat, startLon, endLat, endLon) => {
  try {
    const url = `https://api.mapbox.com/directions/v5/mapbox/walking/${startLon},${startLat};${endLon},${endLat}?geometries=geojson&access_token=${MAPBOX_ACCESS_TOKEN}`;
    
    const response = await fetch(url);
    const data = await response.json();
    
    if (data.routes && data.routes.length > 0) {
      const route = data.routes[0];
      return {
        coordinates: route.geometry.coordinates.map(coord => ({
          latitude: coord[1],
          longitude: coord[0],
        })),
        distance: route.distance, // in meters
        duration: route.duration, // in seconds
      };
    }
    
    return null;
  } catch (error) {
    console.error('Error fetching route:', error);
    return null;
  }
};

// Generate share link for waypoint
export const generateShareLink = (waypoint) => {
  const data = JSON.stringify({
    title: waypoint.title,
    description: waypoint.description,
    latitude: waypoint.latitude,
    longitude: waypoint.longitude,
    category: waypoint.category,
  });
  
  // Base64 encode the data
  const encoded = Buffer.from(data).toString('base64');
  return `waypoints://import?data=${encoded}`;
};

// Parse share link
export const parseShareLink = (link) => {
  try {
    const url = new URL(link);
    if (url.protocol === 'waypoints:' && url.pathname === '//import') {
      const encoded = url.searchParams.get('data');
      if (encoded) {
        const decoded = Buffer.from(encoded, 'base64').toString('utf-8');
        return JSON.parse(decoded);
      }
    }
    return null;
  } catch (error) {
    console.error('Error parsing share link:', error);
    return null;
  }
};

// Generate QR code data
export const generateQRData = (waypoints) => {
  return JSON.stringify(waypoints);
};
