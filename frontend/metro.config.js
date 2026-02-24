const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Support CSS imports (web only — Metro will ignore on native)
config.resolver.sourceExts.push('css');

module.exports = config;
