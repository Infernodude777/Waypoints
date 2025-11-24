import AsyncStorage from '@react-native-async-storage/async-storage';

const WAYPOINTS_KEY = '@waypoints';
const SETTINGS_KEY = '@settings';

// Waypoint storage functions
export const saveWaypoints = async (waypoints) => {
  try {
    await AsyncStorage.setItem(WAYPOINTS_KEY, JSON.stringify(waypoints));
    return true;
  } catch (error) {
    console.error('Error saving waypoints:', error);
    return false;
  }
};

export const loadWaypoints = async () => {
  try {
    const data = await AsyncStorage.getItem(WAYPOINTS_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error loading waypoints:', error);
    return [];
  }
};

export const addWaypoint = async (waypoint) => {
  try {
    const waypoints = await loadWaypoints();
    const newWaypoint = {
      ...waypoint,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };
    waypoints.push(newWaypoint);
    await saveWaypoints(waypoints);
    return newWaypoint;
  } catch (error) {
    console.error('Error adding waypoint:', error);
    return null;
  }
};

export const updateWaypoint = async (id, updates) => {
  try {
    const waypoints = await loadWaypoints();
    const index = waypoints.findIndex((w) => w.id === id);
    if (index !== -1) {
      waypoints[index] = { ...waypoints[index], ...updates };
      await saveWaypoints(waypoints);
      return waypoints[index];
    }
    return null;
  } catch (error) {
    console.error('Error updating waypoint:', error);
    return null;
  }
};

export const deleteWaypoint = async (id) => {
  try {
    const waypoints = await loadWaypoints();
    const filtered = waypoints.filter((w) => w.id !== id);
    await saveWaypoints(filtered);
    return true;
  } catch (error) {
    console.error('Error deleting waypoint:', error);
    return false;
  }
};

// Settings storage
export const saveSettings = async (settings) => {
  try {
    await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    return true;
  } catch (error) {
    console.error('Error saving settings:', error);
    return false;
  }
};

export const loadSettings = async () => {
  try {
    const data = await AsyncStorage.getItem(SETTINGS_KEY);
    return data
      ? JSON.parse(data)
      : {
          distanceUnit: 'meters',
          mapProvider: 'mapbox',
          notificationsEnabled: true,
          proximityRadius: 50,
        };
  } catch (error) {
    console.error('Error loading settings:', error);
    return {
      distanceUnit: 'meters',
      mapProvider: 'mapbox',
      notificationsEnabled: true,
      proximityRadius: 50,
    };
  }
};

// Export/Import functions
export const exportWaypoints = async () => {
  try {
    const waypoints = await loadWaypoints();
    return JSON.stringify(waypoints);
  } catch (error) {
    console.error('Error exporting waypoints:', error);
    return null;
  }
};

export const importWaypoints = async (jsonString) => {
  try {
    const importedWaypoints = JSON.parse(jsonString);
    const existingWaypoints = await loadWaypoints();
    
    // Merge and avoid duplicates based on coordinates
    const merged = [...existingWaypoints];
    importedWaypoints.forEach((imported) => {
      const exists = existingWaypoints.some(
        (existing) =>
          existing.latitude === imported.latitude &&
          existing.longitude === imported.longitude
      );
      if (!exists) {
        merged.push({
          ...imported,
          id: Date.now().toString() + Math.random(),
          imported: true,
        });
      }
    });
    
    await saveWaypoints(merged);
    return merged.length - existingWaypoints.length;
  } catch (error) {
    console.error('Error importing waypoints:', error);
    return 0;
  }
};
