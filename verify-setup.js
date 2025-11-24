#!/usr/bin/env node

/**
 * Waypoints Setup Verification Script
 * Run this to check if everything is configured correctly
 * 
 * Usage: node verify-setup.js
 */

const fs = require('fs');
const path = require('path');

console.log('\n🔍 Waypoints Setup Verification\n');
console.log('='.repeat(50));

let hasErrors = false;
let hasWarnings = false;

// Check 1: Node version
console.log('\n📦 Checking Node.js version...');
const nodeVersion = process.version;
const majorVersion = parseInt(nodeVersion.split('.')[0].substring(1));
if (majorVersion >= 18) {
  console.log(`✅ Node.js ${nodeVersion} (OK)`);
} else {
  console.log(`❌ Node.js ${nodeVersion} (Need 18+)`);
  hasErrors = true;
}

// Check 2: Package.json exists
console.log('\n📄 Checking package.json...');
if (fs.existsSync('./package.json')) {
  console.log('✅ package.json found');
  const pkg = JSON.parse(fs.readFileSync('./package.json', 'utf8'));
  console.log(`   App: ${pkg.name} v${pkg.version}`);
} else {
  console.log('❌ package.json not found');
  hasErrors = true;
}

// Check 3: node_modules installed
console.log('\n📚 Checking dependencies...');
if (fs.existsSync('./node_modules')) {
  console.log('✅ node_modules directory exists');
  
  const requiredPackages = [
    'expo',
    'react',
    'react-native',
    '@rnmapbox/maps',
    'react-viro',
    '@react-native-async-storage/async-storage',
    'expo-location',
    'expo-notifications',
  ];
  
  let missingPackages = [];
  requiredPackages.forEach(pkg => {
    const pkgPath = path.join('./node_modules', pkg);
    if (!fs.existsSync(pkgPath)) {
      missingPackages.push(pkg);
    }
  });
  
  if (missingPackages.length === 0) {
    console.log('✅ All required packages installed');
  } else {
    console.log('⚠️  Some packages missing:');
    missingPackages.forEach(pkg => console.log(`   - ${pkg}`));
    hasWarnings = true;
  }
} else {
  console.log('❌ node_modules not found');
  console.log('   Run: npm install');
  hasErrors = true;
}

// Check 4: App configuration
console.log('\n⚙️  Checking app.json...');
if (fs.existsSync('./app.json')) {
  console.log('✅ app.json found');
  const appConfig = JSON.parse(fs.readFileSync('./app.json', 'utf8'));
  
  // Check Mapbox token
  const plugins = appConfig.expo?.plugins || [];
  const mapboxPlugin = plugins.find(p => 
    Array.isArray(p) && p[0] === '@rnmapbox/maps'
  );
  
  if (mapboxPlugin) {
    const token = mapboxPlugin[1]?.RNMapboxMapsDownloadToken;
    if (token && token !== 'YOUR_MAPBOX_DOWNLOAD_TOKEN') {
      console.log('✅ Mapbox download token configured');
    } else {
      console.log('⚠️  Mapbox download token not set');
      console.log('   Update in app.json');
      hasWarnings = true;
    }
  }
} else {
  console.log('❌ app.json not found');
  hasErrors = true;
}

// Check 5: Required screens
console.log('\n📱 Checking screens...');
const requiredScreens = [
  './app/_layout.js',
  './app/(tabs)/_layout.js',
  './app/(tabs)/index.js',
  './app/(tabs)/waypoints.js',
  './app/(tabs)/ar.js',
  './app/(tabs)/settings.js',
];

let missingScreens = [];
requiredScreens.forEach(screen => {
  if (!fs.existsSync(screen)) {
    missingScreens.push(screen);
  }
});

if (missingScreens.length === 0) {
  console.log('✅ All screens present');
} else {
  console.log('❌ Missing screens:');
  missingScreens.forEach(s => console.log(`   - ${s}`));
  hasErrors = true;
}

// Check 6: Utility files
console.log('\n🔧 Checking utilities...');
const requiredUtils = [
  './utils/geoUtils.js',
  './utils/storage.js',
  './utils/location.js',
  './utils/notifications.js',
  './utils/mapUtils.js',
  './utils/arUtils.js',
];

let missingUtils = [];
requiredUtils.forEach(util => {
  if (!fs.existsSync(util)) {
    missingUtils.push(util);
  }
});

if (missingUtils.length === 0) {
  console.log('✅ All utilities present');
} else {
  console.log('❌ Missing utilities:');
  missingUtils.forEach(u => console.log(`   - ${u}`));
  hasErrors = true;
}

// Check 7: Components
console.log('\n🧩 Checking components...');
const requiredComponents = [
  './components/WaypointCard.js',
  './components/DirectionalArrow.js',
  './components/AddWaypointModal.js',
  './components/IndoorMapView.js',
];

let missingComponents = [];
requiredComponents.forEach(comp => {
  if (!fs.existsSync(comp)) {
    missingComponents.push(comp);
  }
});

if (missingComponents.length === 0) {
  console.log('✅ All components present');
} else {
  console.log('❌ Missing components:');
  missingComponents.forEach(c => console.log(`   - ${c}`));
  hasErrors = true;
}

// Check 8: Mapbox tokens in code
console.log('\n🗺️  Checking Mapbox tokens in code...');
const filesToCheck = [
  './app/(tabs)/index.js',
  './utils/mapUtils.js',
];

filesToCheck.forEach(file => {
  if (fs.existsSync(file)) {
    const content = fs.readFileSync(file, 'utf8');
    if (content.includes('YOUR_MAPBOX_ACCESS_TOKEN')) {
      console.log(`⚠️  ${file}: Token not set`);
      hasWarnings = true;
    } else {
      console.log(`✅ ${file}: Token configured`);
    }
  }
});

// Summary
console.log('\n' + '='.repeat(50));
console.log('\n📊 Summary:\n');

if (!hasErrors && !hasWarnings) {
  console.log('✅ Everything looks good!');
  console.log('\n🚀 Ready to run:');
  console.log('   npm start');
  console.log('\nThen press:');
  console.log('   i - for iOS');
  console.log('   a - for Android');
} else if (hasErrors) {
  console.log('❌ Critical issues found');
  console.log('\n🔧 Fix the errors above, then run this script again.');
} else if (hasWarnings) {
  console.log('⚠️  Warnings detected');
  console.log('\n📝 The app may run, but you should:');
  console.log('   1. Add Mapbox tokens in app.json');
  console.log('   2. Add Mapbox tokens in code files');
  console.log('   3. Install missing packages (if any)');
  console.log('\n🚀 You can still try running:');
  console.log('   npm start');
}

console.log('\n' + '='.repeat(50));
console.log('\n📚 Documentation:');
console.log('   - README.md - Full guide');
console.log('   - QUICKSTART.md - Fast setup');
console.log('   - TROUBLESHOOTING.md - Fix issues');
console.log('\n');

process.exit(hasErrors ? 1 : 0);
