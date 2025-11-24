# 🎯 ONE-COMMAND SETUP

After cloning/downloading the project, run:

```bash
cd Waypoints && npm install && node verify-setup.js
```

This will:
1. Navigate to project directory
2. Install all dependencies (~2 minutes)
3. Verify everything is set up correctly

---

## 📝 Manual Setup (If You Prefer)

### Step 1: Install Dependencies
```bash
cd Waypoints
npm install
```

### Step 2: Get Mapbox Tokens
1. Go to https://account.mapbox.com/
2. Sign up (free, no credit card)
3. Get **Public Token** (starts with `pk.`)
4. Create **Secret Token** with `DOWNLOADS:READ` scope (starts with `sk.`)

### Step 3: Add Tokens

**File 1: `app.json` (line ~47)**
```json
"RNMapboxMapsDownloadToken": "sk.YOUR_SECRET_TOKEN_HERE"
```

**File 2: `app/(tabs)/index.js` (line ~32)**
```javascript
MapboxGL.setAccessToken('pk.YOUR_PUBLIC_TOKEN_HERE');
```

**File 3: `utils/mapUtils.js` (line ~2)**
```javascript
const MAPBOX_ACCESS_TOKEN = 'pk.YOUR_PUBLIC_TOKEN_HERE';
```

### Step 4: Verify Setup
```bash
node verify-setup.js
```

### Step 5: Run the App
```bash
npm start
```

Then press `i` for iOS or `a` for Android.

---

## 🚀 Quick Commands

```bash
# Start development server
npm start

# Run on iOS simulator
npm run ios

# Run on Android emulator
npm run android

# Clear cache and restart
npm start -c

# Verify setup
node verify-setup.js

# Build for production (requires EAS CLI)
eas build --platform ios
eas build --platform android
```

---

## 📦 What Gets Installed

### Main Dependencies
- **expo** - React Native framework
- **react** & **react-native** - Core libraries
- **@rnmapbox/maps** - Mapbox integration
- **react-viro** - AR functionality
- **expo-location** - GPS tracking
- **expo-notifications** - Push notifications
- **expo-sensors** - Compass, gyroscope
- **@react-native-async-storage/async-storage** - Local storage
- **react-native-reanimated** - Smooth animations
- **nativewind** - Tailwind CSS for React Native
- **react-native-qrcode-svg** - QR code generation

### Dev Dependencies
- **@babel/core** - JavaScript compiler
- **tailwindcss** - CSS framework
- **typescript** - Type definitions

**Total Size**: ~200MB after installation

---

## ⏱️ Installation Time

- **Fast Network**: 1-2 minutes
- **Average Network**: 3-5 minutes
- **Slow Network**: 5-10 minutes

---

## 🔍 Verification Checklist

After installation, verify:

✅ `node_modules/` directory exists  
✅ No error messages during install  
✅ `verify-setup.js` script passes  
✅ All screens present in `app/(tabs)/`  
✅ All utilities present in `utils/`  
✅ All components present in `components/`  

---

## 🐛 Installation Issues?

### "npm ERR! code EACCES"
```bash
# Fix permissions (Mac/Linux)
sudo chown -R $USER ~/.npm
```

### "npm ERR! ERESOLVE"
```bash
# Force install
npm install --legacy-peer-deps
```

### "Expo SDK version mismatch"
```bash
# Upgrade Expo
expo upgrade
```

### "Command not found: expo"
```bash
# Install Expo CLI globally
npm install -g expo-cli
```

---

## 📱 Running on Device

### iOS (Physical Device)
1. Install **Expo Go** from App Store
2. Run `npm start`
3. Scan QR code with Camera app
4. Opens in Expo Go

### Android (Physical Device)
1. Install **Expo Go** from Play Store
2. Run `npm start`
3. Scan QR code with Expo Go app
4. App loads automatically

---

## 🎓 First Time Setup?

**Complete beginner? Follow this:**

1. Install Node.js from https://nodejs.org/ (LTS version)
2. Open terminal/command prompt
3. Navigate to project:
   ```bash
   cd path/to/Waypoints
   ```
4. Run one-command setup:
   ```bash
   npm install && node verify-setup.js
   ```
5. Add Mapbox tokens (see Step 2-3 above)
6. Start app:
   ```bash
   npm start
   ```
7. Follow on-screen instructions

---

## ✅ You're Ready When...

✅ `npm install` completes without errors  
✅ `verify-setup.js` shows all green checkmarks  
✅ Mapbox tokens are added to all 3 files  
✅ `npm start` opens Expo dev tools  

---

**Next Step**: Run `npm start` and start testing! 🚀

**Need Help?** Check `TROUBLESHOOTING.md`
