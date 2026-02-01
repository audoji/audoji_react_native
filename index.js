// Reactotron - only in development
if (__DEV__) {
  require('./ReactotronConfig');
}

/**
 * @format
 */

import {AppRegistry} from 'react-native';
import App from './App';
import {name as appName} from './app.json';

AppRegistry.registerComponent(appName, () => App);

// Track Player - wrapped in try/catch to prevent crashes
try {
  const TrackPlayer = require('react-native-track-player').default;
  const trackPlayerService = require('./src/services/trackPlayerService').default;
  TrackPlayer.registerPlaybackService(() => trackPlayerService);
} catch (e) {
  console.warn('Track Player registration failed:', e);
}
