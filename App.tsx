import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './src/contexts/AuthContext';
import { AudioPlayerProvider } from './src/contexts/AudioPlayerContext';
import AppNavigator from './src/navigation/AppNavigator';
import { setupTrackPlayer } from './src/services/trackPlayerService';

const App = () => {
  useEffect(() => {
    const initializeTrackPlayer = async () => {
      try {
        await setupTrackPlayer();
      } catch (error) {
        console.error('Failed to initialize Track Player:', error);
      }
    };

    initializeTrackPlayer();
  }, []);

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <AudioPlayerProvider>
          <NavigationContainer>
            <AppNavigator />
          </NavigationContainer>
        </AudioPlayerProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
};

export default App; 