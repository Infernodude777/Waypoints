# 📋 Quick Command Reference

## 🚀 Starting the Development Server

```powershell
cd C:\Users\Nikhil\Desktop\Waypoints
npm start
```

Then scan the QR code with:
- **iOS**: Camera app → Tap notification
- **Android**: Expo Go app → Scan QR Code

---

## 🛑 Stopping the Server

Press `Ctrl+C` in the terminal

---

## 🔄 While Server is Running

| Key | Action |
|-----|--------|
| `r` | Reload app |
| `a` | Open on Android emulator |
| `i` | Open on iOS simulator |
| `w` | Open in web browser |
| `m` | Toggle developer menu |
| `j` | Open debugger |
| `?` | Show all commands |

---

## 🌐 GitHub Commands

### First Time Setup (after creating repo on github.com):

```powershell
cd C:\Users\Nikhil\Desktop\Waypoints
git remote add origin https://github.com/YOUR_USERNAME/Waypoints.git
git branch -M main
git push -u origin main
```

**⚠️ Replace `YOUR_USERNAME` with your GitHub username!**

### After Making Changes:

```powershell
cd C:\Users\Nikhil\Desktop\Waypoints
git add .
git commit -m "Your commit message here"
git push
```

---

## 📦 Package Management

### Install/Update Dependencies:
```powershell
cd C:\Users\Nikhil\Desktop\Waypoints
npm install
```

### Update Expo:
```powershell
npx expo install --fix
```

### Clear Cache (if issues):
```powershell
npx expo start -c
```

---

## 🔧 Configuration Files to Update

### Google Maps API Key:
**File**: `app.json` (line 42)
```json
"apiKey": "YOUR_GOOGLE_MAPS_API_KEY"
```

### Mapbox Token:
**File**: `utils/mapUtils.js` (line 2)
```javascript
const MAPBOX_ACCESS_TOKEN = 'YOUR_MAPBOX_ACCESS_TOKEN';
```

---

## 🏗️ Building Standalone App

### Setup EAS Build:
```powershell
npm install -g eas-cli
eas login
eas build:configure
```

### Build Android APK:
```powershell
eas build --platform android --profile preview
```

### Build iOS (requires Mac + Apple Developer):
```powershell
eas build --platform ios --profile preview
```

---

## 🐛 Troubleshooting Commands

### Clear npm cache:
```powershell
npm cache clean --force
```

### Reinstall node_modules:
```powershell
Remove-Item node_modules -Recurse -Force
npm install
```

### Clear Expo cache:
```powershell
npx expo start -c
```

### Check what's using port 8081:
```powershell
netstat -ano | findstr :8081
```

### Kill process on port 8081:
```powershell
Stop-Process -Id PID_NUMBER -Force
```

---

## 📱 Testing Checklist

- ✅ Expo dev server running (`npm start`)
- ✅ Phone on same WiFi as computer
- ✅ Expo Go installed on phone
- ✅ QR code scanned
- ✅ Location permission granted
- ✅ Camera permission granted (for AR)
- ✅ Notification permission granted (optional)

---

## 🔗 Useful URLs

- **Your Project**: `C:\Users\Nikhil\Desktop\Waypoints`
- **Expo Dashboard**: https://expo.dev
- **GitHub**: https://github.com/YOUR_USERNAME/Waypoints
- **Google Cloud Console**: https://console.cloud.google.com
- **Mapbox Account**: https://account.mapbox.com

---

## 💡 Quick Tips

1. **Hot Reload**: Save any file → App reloads automatically
2. **Force Reload**: Press `r` in terminal or shake phone
3. **Developer Menu**: Press `m` or shake phone
4. **View Logs**: All logs appear in the terminal
5. **Multiple Devices**: Multiple phones can scan the same QR code
6. **Tunnel Mode**: Press `?` → Use tunnel if WiFi issues

---

## 🆘 Emergency Commands

### If everything breaks:
```powershell
cd C:\Users\Nikhil\Desktop\Waypoints
Remove-Item node_modules -Recurse -Force
npm cache clean --force
npm install
npx expo start -c
```

### If git gets messed up:
```powershell
# See what changed
git status

# Undo all changes (⚠️ WARNING: loses unsaved work)
git reset --hard HEAD

# Go back one commit
git reset --soft HEAD~1
```

---

**📖 Full Documentation**: See `TESTING_GUIDE.md` for detailed explanations.
