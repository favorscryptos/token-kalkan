// Token Kalkan app config. Static settings live in app.json.
// A test build that talks to a local http:// API (Android emulator → 10.0.2.2) needs cleartext traffic;
// the release build uses the https proxy and keeps cleartext off.
const { withProjectBuildGradle } = require('expo/config-plugins')

// Use an NDK that is already installed instead of downloading RN's default (~2.5 GB).
// Override with ANDROID_NDK_VERSION; leave unset on CI to use React Native's default.
const NDK = process.env.ANDROID_NDK_VERSION
const withNdk = (config) =>
  NDK
    ? withProjectBuildGradle(config, (c) => {
        if (!c.modResults.contents.includes('ext.ndkVersion')) {
          c.modResults.contents = c.modResults.contents.replace('buildscript {', `ext.ndkVersion = "${NDK}"\n\nbuildscript {`)
        }
        return c
      })
    : config

// R8 strips the no-arg constructors Room/WorkManager create by reflection (expo-background-task uses WorkManager).
const KEEP = [
  '-keep class * extends androidx.room.RoomDatabase { <init>(); }',
  '-keep class androidx.work.** { *; }',
].join('\n')

module.exports = ({ config }) => {
  const api = process.env.EXPO_PUBLIC_API_URL || ''
  const cleartext = api.startsWith('http://')
  return withNdk({
    ...config,
    plugins: [...config.plugins, ['expo-build-properties', { android: { usesCleartextTraffic: cleartext, extraProguardRules: KEEP } }]],
  })
}
