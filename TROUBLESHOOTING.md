# 🔧 Waypoints - Troubleshooting Guide

## 🚨 Common Issues & Solutions

---

### 1. Mapbox Not Loading / Blank Map

**Symptoms:**
- White/blank screen where map should be
- "Failed to load map" error
- Map tiles not appearing

**Solutions:**

✅ **Check Access Token**
```javascript
// In app/(tabs)/index.js - line 32
MapboxGL.setAccessToken('pk.YOUR_TOKEN_HERE');

// In utils/mapUtils.js - line 2
const MAPBOX_ACCESS_TOKEN = 'pk.YOUR_TOKEN_HERE';
```

✅ **Verify Download Token**
```json
// In app.json - line 47
"RNMapboxMapsDownloadToken": "sk.YOUR_TOKEN_HERE"
```

✅ **Token Permissions**
- Public token must have map views enabled
- Secret token needs `DOWNLOADS:READ` scope

✅ **Reinstall**
```bash
rm -rf node_modules
npm install
npx expo start -c
```

---

### 2. Location Not Working

**Symptoms:**
- "Location unavailable"
- User marker not showing
- Distance shows as null

**Solutions:**

✅ **Check Permissions**
```bash
# iOS: Settings > Privacy > Location Services > Expo Go
# Android: Settings > Apps > Expo Go > Permissions > Location
```

✅ **Grant Background Location**
```javascript
// This is handled in utils/location.js
// Make sure to run on physical device for testing
```

✅ **GPS Signal**
- Go outside or near window
- Wait 30 seconds for GPS lock
- Check device location services are ON

✅ **Simulator Issues**
- iOS Simulator: Features > Location > Custom Location
- Android Emulator: Use extended controls to set location

---

### 3. AR Mode Not Working

**Symptoms:**
- Blank/black screen in AR
- "AR not available" message
- Camera not activating

**Solutions:**

✅ **Device Requirements**
- iOS: iPhone 6S or newer (iOS 11+)
- Android: ARCore compatible device (Android 7+)
- **AR DOES NOT work in simulators**

✅ **Camera Permission**
```bash
# iOS: Settings > Privacy > Camera > Expo Go
# Android: Settings > Apps > Expo Go > Permissions > Camera
```

✅ **Motion Permission**
```bash
# iOS: Settings > Privacy > Motion & Fitness
```

✅ **ViroReact Installation**
```bash
npm install react-viro@^2.41.2
```

---

### 4. Notifications Not Appearing

**Symptoms:**
- No alerts when near waypoint
- Notification permission denied
- Silent notifications

**Solutions:**

✅ **Enable Notifications**
```bash
# iOS: Settings > Notifications > Expo Go > Allow Notifications
# Android: Settings > Apps > Expo Go > Notifications > ON
```

✅ **Background Location**
```bash
# Must grant "Always Allow" location permission
```

✅ **Check Settings in App**
- Settings tab > Proximity Notifications: ON
- Settings tab > Proximity Radius: Set correctly
- Waypoint must have alerts enabled

✅ **Test Notification**
```javascript
// In utils/notifications.js - test function
import { sendProximityNotification } from './utils/notifications';
sendProximityNotification({ title: 'Test' }, 50);
```

---

### 5. Build Errors

**Symptoms:**
- `npm install` fails
- Metro bundler crashes
- "Module not found" errors

**Solutions:**

✅ **Clear Everything**
```bash
# Delete caches
rm -rf node_modules
rm -rf .expo
npm cache clean --force

# Reinstall
npm install

# Start fresh
npx expo start -c
```

✅ **Node Version**
```bash
# Requires Node 18+
node --version

# Update if needed
nvm install 18
nvm use 18
```

✅ **Expo CLI**
```bash
# Update Expo CLI
npm install -g expo-cli@latest

# Check version
expo --version
```

✅ **Platform Specific**

**iOS Build Issues:**
```bash
cd ios
pod install
cd ..
```

**Android Build Issues:**
```bash
cd android
./gradlew clean
cd ..
```

---

### 6. QR Code Not Working

**Symptoms:**
- QR code doesn't generate
- Scanning doesn't import waypoints
- Invalid data error

**Solutions:**

✅ **Check Dependencies**
```bash
npm install react-native-qrcode-svg react-native-svg
```

✅ **Camera Permission for Scanning**
```bash
# Grant camera permission in device settings
```

✅ **Manual Import**
- Use "Share as Text" instead
- Copy JSON and paste in import screen

---

### 7. Indoor Map Not Loading

**Symptoms:**
- Uploaded image not showing
- Can't tap to add waypoints
- Image picker not opening

**Solutions:**

✅ **Photo Permission**
```bash
# iOS: Settings > Privacy > Photos > Expo Go
# Android: Settings > Apps > Expo Go > Permissions > Storage
```

✅ **Image Format**
- Use PNG or JPG
- Keep file size under 10MB
- Use clear, high-contrast images

✅ **Reset Indoor Map**
```javascript
// In Settings, switch back to Mapbox then back to Indoor
```

---

### 8. Distance/Bearing Incorrect

**Symptoms:**
- Wrong distance calculations
- Arrow points wrong direction
- Jumpy compass

**Solutions:**

✅ **Calibrate Compass**
- Wave device in figure-8 pattern
- Move away from magnetic interference
- Restart app

✅ **GPS Accuracy**
- Wait for high-accuracy GPS lock
- Check location is updating (blue dot moves)

✅ **Formula Verification**
```javascript
// utils/geoUtils.js uses Haversine formula
// Should be accurate to <1% for short distances
```

---

### 9. App Crashes on Startup

**Solutions:**

✅ **Check Logs**
```bash
# iOS
npx react-native log-ios

# Android
npx react-native log-android
```

✅ **Reset AsyncStorage**
```javascript
// Add this temporarily to app/_layout.js
import AsyncStorage from '@react-native-async-storage/async-storage';
AsyncStorage.clear();
```

✅ **Reinstall App**
- Delete from device
- Clear Expo cache
- Reinstall

---

### 10. Production Build Issues

**Symptoms:**
- EAS build fails
- App crashes in production
- Missing API keys

**Solutions:**

✅ **Environment Variables**
```javascript
// Create .env file
MAPBOX_ACCESS_TOKEN=pk.your_token
MAPBOX_DOWNLOAD_TOKEN=sk.your_token
```

✅ **EAS Configuration**
```bash
# Ensure eas.json is configured
eas build:configure

# Check credentials
eas credentials
```

✅ **Build Locally First**
```bash
npx expo prebuild
npx react-native run-ios
npx react-native run-android
```

---

## 🧪 Testing Checklist

Before reporting an issue, test:

- [ ] Restart app
- [ ] Clear cache (`npx expo start -c`)
- [ ] Check permissions in device settings
- [ ] Test on physical device (not simulator)
- [ ] Verify API tokens are correct
- [ ] Check internet connection
- [ ] Update Expo SDK (`expo upgrade`)
- [ ] Reinstall dependencies (`rm -rf node_modules && npm install`)

---

## 📞 Getting Help

1. **Check Documentation**
   - README.md
   - QUICKSTART.md
   - FEATURES.md

2. **Expo Documentation**
   - https://docs.expo.dev/

3. **Mapbox Documentation**
   - https://docs.mapbox.com/

4. **ViroReact Documentation**
   - https://docs.viromedia.com/

5. **GitHub Issues**
   - Check existing issues
   - Create new issue with:
     - Device info
     - Error logs
     - Steps to reproduce

---

## 🔍 Debug Mode

Enable debug logging:

```javascript
// Add to app/_layout.js
if (__DEV__) {
  console.log('Debug mode enabled');
  // Enable additional logging
}
```

Check console for:
- Location updates
- API responses
- State changes
- Error messages

---

## ✅ Verification Steps

After fixing issue:

1. Test feature works
2. Test on both iOS and Android
3. Test in production build
4. Verify no new errors in console
5. Check battery usage is reasonable

---

**Still having issues?**

Provide these details:
- Device model and OS version
- Expo SDK version
- Node version
- Error message (full stack trace)
- Steps to reproduce
- Screenshots/screen recording

---

**Last Updated**: Nov 2025
