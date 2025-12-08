if (__DEV__) {
  require('./ReactotronConfig');
}

/**
 * @format
 */

import {AppRegistry} from 'react-native';
import TrackPlayer from 'react-native-track-player';
import App from './App';
import {name as appName} from './app.json';
import trackPlayerService from './src/services/trackPlayerService';

AppRegistry.registerComponent(appName, () => App);

// Register the Track Player service for background playback
TrackPlayer.registerPlaybackService(() => trackPlayerService);
