#!/bin/bash

echo "Clearing React Native caches..."

# Kill Metro bundler
pkill -f "react-native start" || true
pkill -f "metro" || true

# Clear Metro bundler cache
rm -rf /tmp/metro-* 2>/dev/null || true
rm -rf /tmp/haste-* 2>/dev/null || true
rm -rf $TMPDIR/react-* 2>/dev/null || true

# Clear watchman
watchman watch-del-all 2>/dev/null || true

# Clear build folders
rm -rf ios/build
rm -rf android/build
rm -rf android/app/build

# Clear node_modules/.cache
rm -rf node_modules/.cache

echo "Cache cleared! Now run: npm start -- --reset-cache"

