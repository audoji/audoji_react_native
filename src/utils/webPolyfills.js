// Web polyfills for React Native components that need special handling
import React from 'react';

// Mock react-native-track-player for web
if (typeof window !== 'undefined') {
  // Mock audio player functionality for web
  const mockTrackPlayer = {
    setupPlayer: () => Promise.resolve(),
    add: () => Promise.resolve(),
    play: () => Promise.resolve(),
    pause: () => Promise.resolve(),
    stop: () => Promise.resolve(),
    reset: () => Promise.resolve(),
    skipToNext: () => Promise.resolve(),
    skipToPrevious: () => Promise.resolve(),
    getState: () => Promise.resolve('stopped'),
    getPosition: () => Promise.resolve(0),
    getDuration: () => Promise.resolve(0),
    seekTo: () => Promise.resolve(),
    setVolume: () => Promise.resolve(),
    setRepeatMode: () => Promise.resolve(),
    addEventListener: () => () => {},
    removeEventListener: () => {},
  };

  // Mock react-native-audio-recorder-player for web
  const mockAudioRecorderPlayer = {
    startRecorder: () => Promise.resolve(''),
    stopRecorder: () => Promise.resolve(''),
    startPlayer: () => Promise.resolve(''),
    stopPlayer: () => Promise.resolve(''),
    pausePlayer: () => Promise.resolve(''),
    resumePlayer: () => Promise.resolve(''),
    addRecordBackListener: () => {},
    addPlayBackListener: () => {},
    removeRecordBackListener: () => {},
    removePlayBackListener: () => {},
  };

  // Mock react-native-permissions for web
  const mockPermissions = {
    request: () => Promise.resolve('granted'),
    check: () => Promise.resolve('granted'),
    PERMISSIONS: {
      ANDROID: { RECORD_AUDIO: 'android.permission.RECORD_AUDIO' },
      IOS: { MICROPHONE: 'ios.permission.MICROPHONE' },
    },
    RESULTS: {
      GRANTED: 'granted',
      DENIED: 'denied',
      BLOCKED: 'blocked',
    },
  };

  // Mock AsyncStorage for web
  const mockAsyncStorage = {
    getItem: (key) => Promise.resolve(localStorage.getItem(key)),
    setItem: (key, value) => Promise.resolve(localStorage.setItem(key, value)),
    removeItem: (key) => Promise.resolve(localStorage.removeItem(key)),
    clear: () => Promise.resolve(localStorage.clear()),
    getAllKeys: () => Promise.resolve(Object.keys(localStorage)),
    multiGet: (keys) => Promise.resolve(keys.map(key => [key, localStorage.getItem(key)])),
    multiSet: (keyValuePairs) => Promise.resolve(keyValuePairs.forEach(([key, value]) => localStorage.setItem(key, value))),
    multiRemove: (keys) => Promise.resolve(keys.forEach(key => localStorage.removeItem(key))),
  };

  // Mock Google Sign-In for web
  const mockGoogleSignIn = {
    GoogleSignin: {
      configure: () => {},
      hasPlayServices: () => Promise.resolve(true),
      signIn: () => Promise.resolve({
        user: {
          id: 'mock-user-id',
          name: 'Mock User',
          email: 'mock@example.com',
          photo: null,
        },
        idToken: 'mock-id-token',
        accessToken: 'mock-access-token',
      }),
      signInSilently: () => Promise.resolve(null),
      signOut: () => Promise.resolve(),
      revokeAccess: () => Promise.resolve(),
      isSignedIn: () => Promise.resolve(false),
      getCurrentUser: () => Promise.resolve(null),
    },
    statusCodes: {
      SIGN_IN_CANCELLED: 'SIGN_IN_CANCELLED',
      IN_PROGRESS: 'IN_PROGRESS',
      PLAY_SERVICES_NOT_AVAILABLE: 'PLAY_SERVICES_NOT_AVAILABLE',
    },
  };

  // Mock Keychain for web - uses localStorage to persist tokens
  const mockKeychain = {
    setInternetCredentials: (server, username, password) => {
      try {
        // Store the token (password) in localStorage using server as the key
        // The tokenStorage uses server=TOKEN_KEY, username=TOKEN_KEY, password=token
        localStorage.setItem(server, password);
        return Promise.resolve();
      } catch (error) {
        console.error('Error storing token in localStorage:', error);
        return Promise.reject(error);
      }
    },
    getInternetCredentials: (server) => {
      try {
        const token = localStorage.getItem(server);
        if (token) {
          // Return in the format expected by react-native-keychain
          // tokenStorage expects { username, password } where password is the token
          return Promise.resolve({ 
            username: server, // Return the key as username for consistency
            password: token 
          });
        }
        return Promise.resolve(false);
      } catch (error) {
        console.error('Error getting token from localStorage:', error);
        return Promise.resolve(false);
      }
    },
    resetInternetCredentials: (server) => {
      try {
        localStorage.removeItem(server);
        return Promise.resolve();
      } catch (error) {
        console.error('Error removing token from localStorage:', error);
        return Promise.reject(error);
      }
    },
    setGenericPassword: (username, password, options) => {
      try {
        const key = options?.service || username;
        localStorage.setItem(key, password);
        return Promise.resolve();
      } catch (error) {
        console.error('Error storing generic password in localStorage:', error);
        return Promise.reject(error);
      }
    },
    getGenericPassword: (options) => {
      try {
        const key = options?.service || 'default';
        const password = localStorage.getItem(key);
        if (password) {
          return Promise.resolve({ username: key, password });
        }
        return Promise.resolve(false);
      } catch (error) {
        console.error('Error getting generic password from localStorage:', error);
        return Promise.resolve(false);
      }
    },
    resetGenericPassword: (options) => {
      try {
        const key = options?.service || 'default';
        localStorage.removeItem(key);
        return Promise.resolve();
      } catch (error) {
        console.error('Error removing generic password from localStorage:', error);
        return Promise.reject(error);
      }
    },
    getAllGenericPasswordServices: () => Promise.resolve([]),
    getSupportedBiometryType: () => Promise.resolve(null),
  };

  // Mock Config for web
  const mockConfig = {
    API_URL: 'http://localhost:3001',
    ENVIRONMENT: 'development',
  };

  // Apply mocks to global scope
  global.TrackPlayer = mockTrackPlayer;
  global.AudioRecorderPlayer = mockAudioRecorderPlayer;
  global.Permissions = mockPermissions;
}

// Export mocks for webpack aliases
// AsyncStorage is exported as named exports below, not as default

// Google Sign-In export
export const GoogleSignin = {
  configure: () => {},
  hasPlayServices: () => Promise.resolve(true),
  signIn: () => Promise.resolve({
    user: {
      id: 'mock-user-id',
      name: 'Mock User',
      email: 'mock@example.com',
      photo: null,
    },
    idToken: 'mock-id-token',
    accessToken: 'mock-access-token',
  }),
  signInSilently: () => Promise.resolve(null),
  signOut: () => Promise.resolve(),
  revokeAccess: () => Promise.resolve(),
  isSignedIn: () => Promise.resolve(false),
  getCurrentUser: () => Promise.resolve(null),
};

export const statusCodes = {
  SIGN_IN_CANCELLED: 'SIGN_IN_CANCELLED',
  IN_PROGRESS: 'IN_PROGRESS',
  PLAY_SERVICES_NOT_AVAILABLE: 'PLAY_SERVICES_NOT_AVAILABLE',
};

// Keychain export - uses localStorage for web
export const setInternetCredentials = (server, username, password) => {
  try {
    if (typeof window !== 'undefined') {
      // Store the token (password) in localStorage using server as the key
      localStorage.setItem(server, password);
      return Promise.resolve();
    }
    return Promise.resolve();
  } catch (error) {
    console.error('Error storing token in localStorage:', error);
    return Promise.reject(error);
  }
};

export const getInternetCredentials = (server) => {
  try {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem(server);
      if (token) {
        // Return in the format expected by react-native-keychain
        return Promise.resolve({ 
          username: server, // Return the key as username for consistency
          password: token 
        });
      }
    }
    return Promise.resolve(false);
  } catch (error) {
    console.error('Error getting token from localStorage:', error);
    return Promise.resolve(false);
  }
};

export const resetInternetCredentials = (server) => {
  try {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(server);
    }
    return Promise.resolve();
  } catch (error) {
    console.error('Error removing token from localStorage:', error);
    return Promise.reject(error);
  }
};

export const setGenericPassword = (username, password, options) => {
  try {
    if (typeof window !== 'undefined') {
      const key = options?.service || username;
      localStorage.setItem(key, password);
    }
    return Promise.resolve();
  } catch (error) {
    console.error('Error storing generic password in localStorage:', error);
    return Promise.reject(error);
  }
};

export const getGenericPassword = (options) => {
  try {
    if (typeof window !== 'undefined') {
      const key = options?.service || 'default';
      const password = localStorage.getItem(key);
      if (password) {
        return Promise.resolve({ username: key, password });
      }
    }
    return Promise.resolve(false);
  } catch (error) {
    console.error('Error getting generic password from localStorage:', error);
    return Promise.resolve(false);
  }
};

export const resetGenericPassword = (options) => {
  try {
    if (typeof window !== 'undefined') {
      const key = options?.service || 'default';
      localStorage.removeItem(key);
    }
    return Promise.resolve();
  } catch (error) {
    console.error('Error removing generic password from localStorage:', error);
    return Promise.reject(error);
  }
};

// Config export
export const API_URL = 'http://localhost:3001';
export const ENVIRONMENT = 'development';

// React Native Track Player exports
export const State = {
  None: 'none',
  Ready: 'ready',
  Playing: 'playing',
  Paused: 'paused',
  Stopped: 'stopped',
  Buffering: 'buffering',
  Loading: 'loading',
  Error: 'error',
};

export const Event = {
  PlaybackState: 'playback-state',
  PlaybackTrackChanged: 'playback-track-changed',
  PlaybackQueueEnded: 'playback-queue-ended',
  PlaybackError: 'playback-error',
  RemotePlay: 'remote-play',
  RemotePause: 'remote-pause',
  RemoteStop: 'remote-stop',
  RemoteNext: 'remote-next',
  RemotePrevious: 'remote-previous',
  RemoteSeek: 'remote-seek',
  RemoteJumpForward: 'remote-jump-forward',
  RemoteJumpBackward: 'remote-jump-backward',
};

// Mock hooks for react-native-track-player
export const usePlaybackState = () => {
  const [state] = React.useState({ state: State.None });
  return state;
};

export const useProgress = (updateInterval = 1000) => {
  const [progress] = React.useState({
    position: 0,
    duration: 0,
    buffered: 0,
  });

  React.useEffect(() => {
    const interval = setInterval(() => {
      // Mock progress - in a real implementation, this would update from the player
    }, updateInterval);

    return () => clearInterval(interval);
  }, [updateInterval]);

  return progress;
};

export const useTrackPlayerEvents = (events, handler) => {
  React.useEffect(() => {
    // Mock event subscription
    return () => {
      // Cleanup
    };
  }, [events, handler]);
};

// Default export (TrackPlayer)
const TrackPlayer = {
  setupPlayer: () => Promise.resolve(),
  add: () => Promise.resolve(),
  play: () => Promise.resolve(),
  pause: () => Promise.resolve(),
  stop: () => Promise.resolve(),
  reset: () => Promise.resolve(),
  skipToNext: () => Promise.resolve(),
  skipToPrevious: () => Promise.resolve(),
  getState: () => Promise.resolve(State.Stopped),
  getPosition: () => Promise.resolve(0),
  getDuration: () => Promise.resolve(0),
  seekTo: () => Promise.resolve(),
  setVolume: () => Promise.resolve(),
  setRepeatMode: () => Promise.resolve(),
  addEventListener: () => () => {},
  removeEventListener: () => {},
};

export default TrackPlayer; 