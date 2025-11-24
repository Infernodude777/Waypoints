const { getDefaultConfig } = require('expo/metro-config');

const defaultConfig = getDefaultConfig(__dirname);

// Add support for NativeWind
defaultConfig.resolver.sourceExts.push('css');

module.exports = defaultConfig;
