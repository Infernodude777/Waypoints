# 🚀 Quick Start Guide

## Setup in 5 Minutes

### 1. Install Dependencies
```bash
cd Waypoints
npm install
```

### 2. Get Mapbox Token (FREE)
1. Go to [https://account.mapbox.com/](https://account.mapbox.com/)
2. Sign up (no credit card needed)
3. Copy your **Public Token** (starts with `pk.`)
4. Create a **Secret Token** with `DOWNLOADS:READ` scope (starts with `sk.`)

### 3. Add Tokens to Project

**File: `app.json`** (line 47)
```json
"RNMapboxMapsDownloadToken": "sk.YOUR_SECRET_TOKEN_HERE"
```

**File: `app/(tabs)/index.js`** (line 32)
```javascript
MapboxGL.setAccessToken('pk.YOUR_PUBLIC_TOKEN_HERE');
```

**File: `utils/mapUtils.js`** (line 2)
```javascript
const MAPBOX_ACCESS_TOKEN = 'pk.YOUR_PUBLIC_TOKEN_HERE';
```

### 4. Run the App
```bash
# Start Expo
npm start

# Then press:
# 'i' for iOS simulator
# 'a' for Android emulator
# Scan QR code with Expo Go app on your phone
```

---

## 📱 Test on Your Phone

### iOS
1. Install **Expo Go** from App Store
2. Scan QR code from terminal
3. Grant location and camera permissions

### Android
1. Install **Expo Go** from Play Store
2. Scan QR code from terminal
3. Grant location and camera permissions

---

## ✅ Feature Checklist

Test these features:

- [ ] Add waypoint at current location
- [ ] Add waypoint from address
- [ ] Tap map to add waypoint
- [ ] View route to waypoint
- [ ] Navigate with directional arrow
- [ ] Enable proximity notifications
- [ ] Enter AR mode and see beacons
- [ ] Export waypoints as QR code
- [ ] Import waypoints from another device
- [ ] Switch to indoor map mode
- [ ] Upload floor plan and add indoor waypoints

---

## 🔥 Common Issues

**"Mapbox not loading"**
→ Check tokens are correct in all 3 files

**"Location not working"**
→ Grant location permissions in device settings

**"AR mode blank screen"**
→ AR only works on physical devices, not simulators

**"Build errors"**
→ Run `npm install` and restart with `npm start -c`

---

## 📦 Production Build

```bash
# Install EAS CLI
npm install -g eas-cli

# Login
eas login

# Build
eas build --platform ios
eas build --platform android
```

---

**Need help?** Check README.md for full documentation.
