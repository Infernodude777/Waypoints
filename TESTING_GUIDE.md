# 📱 Step-by-Step Guide: Testing on Your Phone

## ✅ Current Status
Your Expo dev server is running! You can see the QR code in your terminal.

## 📲 Step 1: Install Expo Go on Your Phone

### For iPhone (iOS):
1. Open the **App Store**
2. Search for "Expo Go"
3. Install the app
4. Open Expo Go

### For Android:
1. Open the **Google Play Store**
2. Search for "Expo Go"
3. Install the app
4. Open Expo Go

## 📷 Step 2: Scan the QR Code

### On iPhone:
1. Open the default **Camera app** (not Expo Go)
2. Point your camera at the QR code in your terminal
3. A notification will appear - tap it
4. This will open Expo Go and start loading your app

### On Android:
1. Open the **Expo Go app**
2. Tap "Scan QR Code" in the app
3. Point your camera at the QR code in your terminal
4. The app will start loading automatically

**Note:** Make sure your phone and computer are on the **same WiFi network**!

## ⚙️ Step 3: Grant Permissions

When the app first loads, it will ask for several permissions:

1. **Location Access** ✅ Required
   - Tap "Allow" or "Allow While Using App"
   - This lets the app track your position and create waypoints

2. **Camera Access** ✅ Required for AR mode
   - Tap "Allow"
   - This enables AR waypoint beacons

3. **Notifications** ✅ Optional
   - Recommended for proximity alerts
   - Tap "Allow"

## 🧪 Step 4: Test the App

### Test Basic Features:
1. **Map View**: You should see a map with your current location
2. **Add Waypoint**: Tap anywhere on the map, then tap "Add" and give it a name
3. **Navigate**: Tap a waypoint to see distance and direction
4. **AR Mode**: Tap the AR tab at the bottom to see waypoints in augmented reality

### Known Limitations in Expo Go:
- **AR Mode**: May not work perfectly in Expo Go (works better in standalone build)
- **ViroReact**: AR features require additional setup for full functionality
- **Maps**: Using Google Maps (works in Expo Go)

## 🔄 Step 5: Making Changes

While testing, you can make changes to the code:

1. Edit any file in your project
2. Save the file
3. The app will automatically reload on your phone (Hot Reload)
4. If it doesn't reload, press `r` in the terminal to force reload

## 🚨 Troubleshooting

### "Unable to connect to development server"
- **Solution**: Make sure your phone and computer are on the same WiFi
- **Alternative**: Connect your phone via USB and use tunnel mode:
  ```
  Press ? in the terminal, then select "Use tunnel"
  ```

### QR code not scanning
- **Solution**: You can manually type the URL shown in the terminal:
  - In Expo Go, tap "Enter URL manually"
  - Type: `exp://192.168.242.89:8081`

### App crashes on startup
- **Check**: Did you grant all permissions?
- **Fix**: Close the app completely, reopen it, and grant permissions

### Map not showing
- **Note**: Google Maps API key is not configured yet
- **Fix**: The map will show once you add a Google Maps API key (see below)

## 🔑 Step 6: Configure API Keys (Optional but Recommended)

### Get Google Maps API Key (for better maps):
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable "Maps SDK for Android" and "Maps SDK for iOS"
4. Create API credentials → API Key
5. Copy your API key
6. Open `app.json` in your project
7. Replace `YOUR_GOOGLE_MAPS_API_KEY` on line 42 with your actual key
8. Save and the app will reload

### Get Mapbox Token (for routing):
1. Go to [Mapbox Account](https://account.mapbox.com/)
2. Sign up for free account
3. Copy your default public token (starts with `pk.`)
4. Open `utils/mapUtils.js`
5. Replace `YOUR_MAPBOX_ACCESS_TOKEN` on line 2
6. Save the file

## 🌐 GitHub Setup

### Step 1: Create GitHub Repository
1. A browser window should have opened to https://github.com/new
2. If not, go to [GitHub](https://github.com/new) and sign in
3. Fill in the form:
   - **Repository name**: `Waypoints`
   - **Description**: `Cross-platform GPS navigation app with AR waypoints`
   - **Visibility**: Choose Public or Private
   - **DO NOT** check "Initialize with README" (we already have one)
4. Click "Create repository"

### Step 2: Push Your Code to GitHub

After creating the repository, GitHub will show you commands. Run these in a NEW terminal:

```powershell
cd C:\Users\Nikhil\Desktop\Waypoints

# Add GitHub as remote (replace USERNAME with your GitHub username)
git remote add origin https://github.com/USERNAME/Waypoints.git

# Push your code
git branch -M main
git push -u origin main
```

**Replace `USERNAME` with your actual GitHub username!**

### Step 3: Verify Upload
1. Refresh your GitHub repository page
2. You should see all 40 files uploaded
3. README.md will display automatically

## 📝 Making Updates and Pushing to GitHub

Every time you make changes:

```powershell
cd C:\Users\Nikhil\Desktop\Waypoints

# Stage all changes
git add .

# Commit with a message
git commit -m "Description of your changes"

# Push to GitHub
git push
```

## 🚀 Next Steps

### To Stop Testing:
- Press `Ctrl+C` in the terminal to stop the Expo dev server
- Close Expo Go on your phone

### To Start Testing Again:
```powershell
cd C:\Users\Nikhil\Desktop\Waypoints
npm start
```
Then scan the QR code again.

### To Build a Standalone App (Advanced):
Once you're ready to build a standalone APK/IPA (not using Expo Go):

```powershell
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Configure project
eas build:configure

# Build for Android
eas build --platform android

# Build for iOS (requires Mac)
eas build --platform ios
```

This will create a real app you can install without Expo Go!

## 📚 Additional Resources

- **Expo Documentation**: https://docs.expo.dev
- **React Native Maps**: https://github.com/react-native-maps/react-native-maps
- **ViroReact (AR)**: https://github.com/ViroCommunity/viro
- **Troubleshooting Guide**: See `TROUBLESHOOTING.md` in your project

## ❓ Common Questions

**Q: Do I need to keep the terminal open?**
A: Yes, while testing. The terminal is running the dev server.

**Q: Can others test my app?**
A: Yes! They need Expo Go installed, then they can scan your QR code (must be on same WiFi).

**Q: How do I test the AR features?**
A: AR works best in a standalone build. In Expo Go, AR features are limited.

**Q: Can I test on multiple phones?**
A: Yes! Any phone on the same WiFi can scan the QR code.

**Q: What if I close the terminal?**
A: The app will stop working. Just run `npm start` again to restart.

## 🎉 You're All Set!

Your app is now running on your phone! Try adding some waypoints and testing the navigation features.

**Need Help?** Check `TROUBLESHOOTING.md` or `README.md` for more information.
