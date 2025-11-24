// OpenStreetMap Routing (OSRM) - Completely FREE, no API key needed!
// Public demo server - for production, consider self-hosting

export const getRoute = async (startLat, startLon, endLat, endLon) => {
  try {
    // Using OSRM demo server (free, no registration required)
    const url = `https://router.project-osrm.org/route/v1/foot/${startLon},${startLat};${endLon},${endLat}?overview=full&geometries=geojson`;
    
    const response = await fetch(url);
    const data = await response.json();
    
    if (data.code === 'Ok' && data.routes && data.routes.length > 0) {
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
