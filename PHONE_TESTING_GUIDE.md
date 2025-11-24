# 📱 Complete Guide: Testing on Your Phone

## 🎯 What You're About to Do

You built this app on your **computer** (Windows), and now you want to test it on your **phone** (completely separate device). Here's how it works:

1. Your **computer** runs a development server
2. Your **phone** connects to that server over WiFi
3. The app code streams from computer → phone in real-time
4. Changes you make on computer instantly appear on phone!

---

## ✅ What's Been Fixed

### 🆓 No Credit Cards Needed!
- ✅ **OpenStreetMap Routing**: FREE routing service (was Mapbox)
- ✅ **No API keys required** for routing - works out of the box!
- ✅ Google Maps API key is optional (app works without it)

### 📷 AR Mode Fixed!
- ✅ **New Camera-Based AR**: Uses Expo Camera (works in Expo Go!)
- ✅ **Real AR overlays**: Waypoint beacons appear on live camera view
- ✅ **Compass integration**: Beacons positioned based on real direction
- ✅ **Distance-based rendering**: Closer waypoints appear larger

### 📍 Background Location Enabled!
- ✅ **Background tracking**: App tracks location even when closed
- ✅ **Proximity alerts**: Get notified when near waypoints
- ✅ **Toggle in settings**: Enable/disable background location
- ✅ **Works in Expo Go**: All features functional!

---

## 📋 Prerequisites

### On Your Phone:
- [ ] iPhone (iOS 13+) OR Android (9+)
- [ ] Connected to **same WiFi network** as your computer
- [ ] At least 100MB free space

### On Your Computer:
- [x] Node.js installed ✓
- [x] Project downloaded ✓
- [x] Dependencies installed ✓
- [ ] Development server running (we'll start it)

---

## 🚀 Step-by-Step Testing Guide

### STEP 1: Install Expo Go on Your Phone

#### 📱 iPhone (iOS):
1. Open **App Store**
2. Search: `Expo Go`
3. Download and install
4. Open the app (just to make sure it works)

#### 🤖 Android:
1. Open **Google Play Store**
2. Search: `Expo Go`
3. Download and install
4. Open the app

**⏱️ Time: 2 minutes**

---

### STEP 2: Start the Development Server

On your computer, you should already have a terminal open with the QR code. If not:

1. Open **PowerShell** or **Command Prompt**
2. Run these commands:
   ```powershell
   cd C:\Users\Nikhil\Desktop\Waypoints
   npm start
   ```
3. Wait for the **QR code** to appear (about 10-20 seconds)

**You should see:**
```
Starting project at C:\Users\Nikhil\Desktop\Waypoints
Starting Metro Bundler

█████████████████
█ QR CODE HERE █
█████████████████

› Metro waiting on exp://192.168.x.x:8081
› Scan the QR code above with Expo Go (Android) or the Camera app (iOS)
```

**⏱️ Time: 30 seconds**

---

### STEP 3: Connect Your Phone to the App

#### 📱 On iPhone:
1. Open the default **Camera app** (NOT Expo Go!)
2. Point camera at QR code on your computer screen
3. A notification will pop up: **"Open in Expo Go"**
4. Tap the notification
5. Expo Go will open and start loading the app

#### 🤖 On Android:
1. Open **Expo Go app**
2. Tap **"Scan QR Code"** button
3. Point camera at QR code on your computer screen
4. App will start loading automatically

**⏱️ Time: 10 seconds**

---

### STEP 4: Grant Permissions

The app will ask for several permissions. **Grant ALL of them** for full functionality:

#### 1️⃣ Location Permission
**Prompt:** "Allow Waypoints to access your location?"
- ✅ **Tap: "Allow While Using App"** (iOS) or **"Allow"** (Android)
- 📍 **Why:** Core feature - creates waypoints at your location

#### 2️⃣ Background Location (iOS only)
**Prompt:** "Allow Waypoints to access location in background?"
- ✅ **Tap: "Allow"** or **"Change to Always Allow"**
- 🔔 **Why:** Proximity alerts when near waypoints

#### 3️⃣ Camera Permission (when using AR)
**Prompt:** "Allow Waypoints to access camera?"
- ✅ **Tap: "OK"** or **"Allow"**
- 📷 **Why:** AR mode needs camera to overlay waypoint beacons

#### 4️⃣ Notifications
**Prompt:** "Allow Waypoints to send notifications?"
- ✅ **Tap: "Allow"**
- 🔔 **Why:** Alerts when approaching waypoints

**⏱️ Time: 30 seconds**

---

### STEP 5: Test Basic Features

Now your app is running! Let's test it:

#### Test 1: Map View ✅
1. You should see a **map** with your current location
2. The blue dot = your location
3. Try pinching to zoom in/out

**✅ Working:** Map loads and shows your position
**❌ Not working:** See troubleshooting below

#### Test 2: Add a Waypoint ✅
1. **Tap anywhere** on the map
2. A dialog appears: "Add Waypoint?"
3. Tap **"Add"**
4. Enter a name: `Test Waypoint 1`
5. Tap **"Save"**
6. You should see a red marker appear!

**✅ Working:** Red pin appears on map
**❌ Not working:** Try tapping on an empty area of the map

#### Test 3: Navigate to Waypoint ✅
1. **Tap the red marker** you just created
2. You'll see:
   - Waypoint name at bottom
   - Distance to waypoint
   - Blue arrow pointing direction
3. **Walk around** and watch the arrow rotate!

**✅ Working:** Arrow rotates as you move
**❌ Not working:** Make sure location permission was granted

#### Test 4: AR Mode 🔥
1. Tap the **"AR"** tab at the bottom
2. Tap **"Start AR Mode"**
3. Grant camera permission if asked
4. **Point your camera** in different directions
5. You should see:
   - **Floating beacons** where waypoints are located
   - **Distance labels** under each beacon
   - **Compass** showing direction

**✅ Working:** Beacons appear on camera overlay
**❌ Not working:** Make sure you added waypoints first (must be within 1km)

#### Test 5: Background Location 📍
1. Tap the **"Settings"** tab
2. Scroll to **"Background Location"**
3. Toggle it **ON**
4. Grant background permission if asked
5. You'll see: "Background location tracking started"

**✅ Working:** Confirmation message appears
**❌ Not working:** You may need to enable in phone settings (see troubleshooting)

**⏱️ Time: 5 minutes**

---

### STEP 6: Test Hot Reload (Code Changes)

This is where the magic happens! Changes on your computer instantly appear on your phone:

1. **On your computer**: Open `app/(tabs)/index.js` in any text editor
2. Find line ~90 (anywhere in the file)
3. Add a comment: `// Testing hot reload!`
4. **Save the file** (Ctrl+S)
5. **Watch your phone**: The app will reload automatically!
6. You should see a white "Reloading..." indicator

**If it doesn't auto-reload:**
- Shake your phone
- OR press `r` in the terminal on your computer

**⏱️ Time: 1 minute**

---

## 🧪 Full Feature Test Checklist

Go through this checklist to test everything:

### Map Features:
- [ ] Map loads and shows your location
- [ ] Pinch to zoom in/out works
- [ ] Tap map to add waypoint
- [ ] Waypoint markers appear
- [ ] Tap marker to activate waypoint
- [ ] Distance updates as you move
- [ ] Directional arrow rotates correctly
- [ ] Route line appears (if routing enabled)

### AR Features:
- [ ] AR tab opens
- [ ] Camera permission granted
- [ ] Camera view loads
- [ ] Waypoint beacons visible in AR
- [ ] Beacons positioned correctly based on direction
- [ ] Distance labels visible
- [ ] Compass shows correct heading
- [ ] Beacons pulse/animate

### Waypoints:
- [ ] Can add new waypoints
- [ ] Can view list of waypoints
- [ ] Can edit waypoint names
- [ ] Can delete waypoints
- [ ] Can activate/deactivate waypoints
- [ ] Waypoint data persists after app restart

### Settings:
- [ ] Can change distance unit (meters/km/miles)
- [ ] Notifications toggle works
- [ ] Background location toggle works
- [ ] Proximity radius adjustable
- [ ] Settings persist after app restart

### Background Features:
- [ ] Background location tracking starts
- [ ] App continues tracking when minimized
- [ ] Proximity notifications work
- [ ] Can disable background tracking

---

## 🚨 Troubleshooting

### Problem: "Unable to connect to development server"

**Cause:** Phone and computer not on same WiFi

**Solutions:**
1. **Check WiFi:**
   - Computer: Open WiFi settings → Note the network name
   - Phone: Open WiFi settings → Connect to **same network**
   
2. **Try Tunnel Mode:**
   - On computer: Press `?` in terminal
   - Select: "Use tunnel"
   - Scan the new QR code
   - ⚠️ Slower, but works anywhere!

3. **Firewall Issue:**
   - Windows: Search "Firewall" → Allow Node.js through firewall
   
4. **Manual URL Entry:**
   - Look at terminal: `exp://192.168.x.x:8081`
   - In Expo Go: Tap "Enter URL manually"
   - Type the URL exactly

---

### Problem: QR code won't scan

**Solutions:**
1. **Make terminal full screen** - QR code needs to be large
2. **Increase brightness** on both screens
3. **Try manual URL** (see above)
4. **Take screenshot** of QR code, open on phone, scan from photo app

---

### Problem: App crashes on startup

**Causes & Solutions:**

1. **Permissions denied:**
   - Go to Phone Settings → Apps → Expo Go → Permissions
   - Enable: Location, Camera, Notifications
   
2. **Old app data:**
   - Close Expo Go completely
   - Reopen and scan QR again
   
3. **Expo Go outdated:**
   - Update Expo Go in App Store/Play Store

---

### Problem: Map not showing / blank screen

**Solutions:**

1. **Google Maps API key not set:**
   - This is NORMAL - map still works!
   - Optional: Add Google Maps API key in `app.json`
   
2. **Location permission denied:**
   - Phone Settings → Apps → Expo Go → Location → Allow
   
3. **Internet connection:**
   - Maps need internet to load tiles
   - Check phone has data/WiFi

---

### Problem: AR mode not working

**Solutions:**

1. **No waypoints nearby:**
   - AR only shows waypoints within 1km
   - Add waypoints closer to your current location
   
2. **Camera permission denied:**
   - Phone Settings → Apps → Expo Go → Camera → Allow
   
3. **Camera in use:**
   - Close other apps using camera
   - Restart Expo Go

---

### Problem: Background location not working

**Solutions:**

1. **Background permission not granted:**
   - **iOS**: Settings → Waypoints → Location → Always
   - **Android**: Settings → Apps → Expo Go → Location → Allow all the time
   
2. **Battery optimization:**
   - **Android**: Settings → Apps → Expo Go → Battery → Unrestricted
   
3. **Not supported in some countries:**
   - Background location has regional restrictions

---

### Problem: App won't reload after code change

**Solutions:**

1. **Press `r` in terminal** (force reload)
2. **Shake phone** → Tap "Reload"
3. **Restart Metro**: Ctrl+C in terminal, then `npm start`

---

### Problem: Terminal shows errors

**Common Errors & Fixes:**

```
ERROR: Cannot find module '@viro-community/react-viro'
```
**Fix:** We removed this! Run: `npm install`

```
ERROR: Port 8081 already in use
```
**Fix:** Close other terminals, then run `npm start`

```
ERROR: Metro bundler has encountered an error
```
**Fix:** Clear cache: `npx expo start -c`

---

## 🔧 Advanced: If Nothing Works

### Nuclear Option (Fixes 99% of issues):

```powershell
cd C:\Users\Nikhil\Desktop\Waypoints

# Stop all running terminals (Ctrl+C)

# Delete cache
Remove-Item node_modules -Recurse -Force
Remove-Item .expo -Recurse -Force

# Reinstall
npm cache clean --force
npm install

# Start fresh
npx expo start -c
```

Then scan QR code again!

---

## 📱 Testing on Multiple Devices

Want to test on multiple phones?

1. **Start server once** on computer
2. **Scan QR code** on all phones
3. All devices show the same app!
4. Changes sync to all devices simultaneously

Perfect for testing with friends/family!

---

## 🎯 What to Test After Each Code Change

When you edit code on your computer:

1. **Save file** → App reloads on phone
2. **Check terminal** → Watch for errors
3. **Test feature** → Make sure it works
4. **If broken** → Press `r` to reload or check terminal for error messages

---

## ⚡ Pro Tips

1. **Keep terminal visible** - Shows errors and logs
2. **Shake phone often** - Opens developer menu (useful!)
3. **Enable "Fast Refresh"** - Auto-reload is faster
4. **Use `console.log()`** - Output shows in terminal
5. **Screenshot errors** - Easy to debug later

---

## 🌐 GitHub Integration (Optional)

Want to save your code to GitHub?

### Create Repository:
1. Go to: https://github.com/new
2. Name: `Waypoints`
3. Click: **"Create repository"**

### Push Your Code:
```powershell
cd C:\Users\Nikhil\Desktop\Waypoints

git remote add origin https://github.com/YOUR_USERNAME/Waypoints.git
git branch -M main
git push -u origin main
```

Replace `YOUR_USERNAME` with your GitHub username!

### After Making Changes:
```powershell
git add .
git commit -m "Description of changes"
git push
```

---

## 🚀 Building a Standalone App (Advanced)

Once testing is complete, build a real app:

```powershell
# Install EAS CLI
npm install -g eas-cli

# Login
eas login

# Configure
eas build:configure

# Build APK (Android)
eas build --platform android --profile preview

# Build IPA (iOS - requires Mac + Apple Developer account)
eas build --platform ios --profile preview
```

This creates an `.apk` or `.ipa` you can install directly!

---

## ✅ You're Done!

Your app is now:
- ✅ Running on your phone
- ✅ Using FREE OpenStreetMap routing (no credit card!)
- ✅ AR mode working with camera overlay
- ✅ Background location tracking enabled
- ✅ All features functional in Expo Go
- ✅ Hot reload working (code changes → phone instantly)

**Congratulations!** 🎉

Need help? Check:
- **TROUBLESHOOTING.md** - Detailed error solutions
- **README.md** - Full app documentation  
- **QUICK_REFERENCE.md** - Command cheatsheet

---

## 📞 Quick Help Reference

**Computer and phone on same WiFi?** ✓ Most important!
**Expo Go installed on phone?** ✓
**QR code visible in terminal?** ✓
**Permissions granted on phone?** ✓

**Still stuck?**
- Try tunnel mode: Press `?` in terminal → Use tunnel
- Clear cache: `npx expo start -c`
- Restart everything: Phone, Expo Go, Terminal

Good luck! 🚀
