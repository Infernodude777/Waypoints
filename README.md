# 🌍 Waypoints - Cross-Platform GPS Navigation & AR Beacon App

A complete React Native + Expo mobile app for iOS and Android with GPS navigation, AR waypoint beacons, OpenStreetMap routing, and indoor map support.

> **🆕 UPDATED:** Now using FREE OpenStreetMap routing (no credit card needed!), Camera-based AR (works in Expo Go!), and background location tracking!

---

## ✨ Features

### 🗺️ Core Navigation
- **Create waypoints** at current location, from address, or by tapping on map
- **Real-time GPS tracking** with live distance and bearing calculations
- **Mapbox routing** with fastest route display
- **Directional arrows** pointing toward active waypoints
- **Persistent active waypoint panel** with distance display

### 📍 Waypoint Management
- Unlimited local waypoint storage (AsyncStorage)
- Categories and tags
- Custom distance units (meters, km, miles)
- Proximity alerts (notify when near waypoint)
- Search and filter waypoints
- Set active waypoint for navigation

### 🔔 Notifications
- Local notifications when within X meters of waypoint
- Configurable proximity radius (25m - 500m)
- Device vibration on alert
- Auto-reset notifications after 5 minutes

### 🧭 AR Mode
- **ViroReact-powered AR beacons** (like Minecraft LunarClient waypoints)
- Floating 3D waypoint markers in augmented reality
- Real-time compass heading and gyroscope integration
- Distance labels under each beacon
- Shows multiple waypoints simultaneously
- Only displays waypoints within 1km

### 🏠 Indoor Maps
- Upload custom floor plans (PNG/JPG)
- Set scale (meters per pixel)
- Place indoor waypoints by tapping
- Pan and zoom gestures
- 2D navigation with distance calculation

### 📤 Share & Export
- Export waypoints as JSON
- QR code generation for easy sharing
- Import waypoints from QR codes or text
- Share via system share sheet

---

## 🚀 Tech Stack (100% FREE)

- **Framework**: React Native with Expo (~51.0.0)
- **Navigation**: Expo Router (file-based routing)
- **Maps**: @rnmapbox/maps (Mapbox free tier: 50k map loads/month)
- **AR**: react-viro (ViroReact for AR beacons)
- **Storage**: @react-native-async-storage/async-storage
- **Location**: expo-location
- **Notifications**: expo-notifications
- **Sensors**: expo-sensors (compass, magnetometer, gyroscope)
- **UI**: NativeWind (Tailwind CSS for React Native)
- **Animations**: react-native-reanimated
- **QR Codes**: react-native-qrcode-svg

---

## 📦 Installation

### Prerequisites
- Node.js 18+
- npm or yarn
- Expo CLI: `npm install -g expo-cli`
- iOS: Xcode 14+ (for iOS builds)
- Android: Android Studio (for Android builds)

### Step 1: Install Dependencies

```bash
cd Waypoints
npm install
```

### Step 2: Mapbox Setup (FREE TIER)

1. **Get Mapbox Token** (Free: 50k map loads/month)
   - Sign up at [https://www.mapbox.com/](https://www.mapbox.com/)
   - Go to Account → Tokens
   - Copy your **Default Public Token**
   - Create a **Secret Token** with `DOWNLOADS:READ` scope

2. **Configure Tokens**

   In `app.json`, replace:
   ```json
   "RNMapboxMapsDownloadToken": "YOUR_MAPBOX_DOWNLOAD_TOKEN"
   ```

   In `app/(tabs)/index.js` and `utils/mapUtils.js`, replace:
   ```javascript
   MapboxGL.setAccessToken('YOUR_MAPBOX_ACCESS_TOKEN');
   const MAPBOX_ACCESS_TOKEN = 'YOUR_MAPBOX_ACCESS_TOKEN';
   ```

3. **Environment Setup** (Optional)

   Create `.env` file:
   ```
   MAPBOX_ACCESS_TOKEN=pk.your_public_token
   MAPBOX_DOWNLOAD_TOKEN=sk.your_secret_token
   ```

---

## 🏃 Run the App

### Development Mode

```bash
# Start Expo dev server
npm start

# Run on iOS
npm run ios

# Run on Android
npm run android

# Run on web (limited features)
npm run web
```

The app will open in Expo Go on your phone or in a simulator.

---

## 📱 Build for Production

### Install EAS CLI

```bash
npm install -g eas-cli
eas login
```

### Configure EAS

```bash
eas build:configure
```

### Build iOS

```bash
# Development build
eas build --platform ios --profile development

# Production build
eas build --platform ios --profile production
```

### Build Android

```bash
# Development build
eas build --platform android --profile development

# Production APK
eas build --platform android --profile production
```

### Alternative: Local Builds

```bash
# Generate native projects
npx expo prebuild

# Build iOS (requires Mac)
cd ios
pod install
cd ..
npx react-native run-ios

# Build Android
npx react-native run-android
```

---

## 📂 Project Structure

```
Waypoints/
├── app/                      # Expo Router screens
│   ├── _layout.js           # Root layout
│   └── (tabs)/              # Tab navigation
│       ├── _layout.js       # Tab layout
│       ├── index.js         # Map screen (Mapbox)
│       ├── waypoints.js     # Waypoints list
│       ├── ar.js            # AR mode (ViroReact)
│       └── settings.js      # Settings screen
├── components/               # Reusable components
│   ├── WaypointCard.js      # Waypoint list item
│   ├── DirectionalArrow.js  # Animated arrow
│   ├── AddWaypointModal.js  # Add waypoint form
│   └── IndoorMapView.js     # Indoor map renderer
├── context/                  # React Context
│   └── AppContext.js        # App state provider
├── utils/                    # Helper functions
│   ├── geoUtils.js          # Distance/bearing calculations
│   ├── storage.js           # AsyncStorage wrapper
│   ├── location.js          # GPS location helpers
│   ├── notifications.js     # Notification management
│   └── mapUtils.js          # Mapbox API + QR generation
├── app.json                  # Expo config
├── package.json              # Dependencies
├── babel.config.js           # Babel config
├── tailwind.config.js        # Tailwind config
└── metro.config.js           # Metro bundler config
```

---

## 🔧 Configuration

### Mapbox Free Tier Limits
- **50,000 map loads/month**
- **100,000 Directions API requests/month**
- No credit card required

### Permissions (Configured in app.json)

#### iOS
- `NSLocationWhenInUseUsageDescription`
- `NSLocationAlwaysUsageDescription`
- `NSCameraUsageDescription` (for AR)
- `NSMotionUsageDescription` (for AR sensors)

#### Android
- `ACCESS_FINE_LOCATION`
- `ACCESS_BACKGROUND_LOCATION`
- `CAMERA`
- `VIBRATE`

---

## 🎯 Usage Guide

### 1. Add a Waypoint
- **Map Screen**: Tap map or use "+" button
- **Current Location**: Use "Add at Current Location"
- **Address**: Enter address in modal
- **Indoor**: Switch to indoor mode and tap floor plan

### 2. Navigate to Waypoint
- Tap waypoint card to set as active
- View distance and direction on map
- Blue route line shows fastest path
- Directional arrow points toward waypoint

### 3. AR Mode
- Go to AR tab
- Point camera around to see waypoint beacons
- Beacons show in real-world direction
- Distance labels update in real-time

### 4. Proximity Alerts
- Enable notifications in Settings
- Set proximity radius (25-500m)
- Get notified when near waypoint
- Device vibrates on alert

### 5. Share Waypoints
- Go to Waypoints tab
- Tap QR code icon to generate QR
- Scan QR with another device to import
- Or share as text via system share

### 6. Indoor Navigation
- Settings → Map Provider → Indoor
- Upload floor plan image
- Set scale (meters per pixel)
- Tap to place indoor waypoints
- Navigate using 2D map

---

## 🐛 Troubleshooting

### Mapbox not loading
- Verify token in `app.json` and code files
- Check token has correct scopes
- Ensure internet connection

### AR mode not working
- AR only works on physical devices (not simulators)
- Grant camera and motion permissions
- ViroReact requires ARKit (iOS 11+) or ARCore (Android 7+)

### Location not updating
- Grant location permissions in device settings
- Enable background location for alerts
- Check GPS signal strength

### Build errors
- Run `npm install` to ensure dependencies are installed
- Clear cache: `expo start -c`
- Delete `node_modules` and reinstall
- For iOS: `cd ios && pod install && cd ..`

---

## 📄 License

MIT License - Free to use and modify

---

## 🤝 Contributing

This is a complete, production-ready app. Feel free to:
- Fork and customize
- Add new features
- Report bugs
- Submit pull requests

---

## 📞 Support

For issues or questions:
- Check troubleshooting section
- Review Expo docs: [https://docs.expo.dev/](https://docs.expo.dev/)
- Mapbox docs: [https://docs.mapbox.com/](https://docs.mapbox.com/)

---

**Built with ❤️ using React Native, Expo, and 100% free services**

No paid APIs • No backend required • Fully offline capable
