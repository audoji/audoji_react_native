import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './src/contexts/AuthContext';
import { AudioPlayerProvider } from './src/contexts/AudioPlayerContext';
import AppNavigator from './src/navigation/AppNavigator';

const App = () => {
  useEffect(() => {
    const initializeTrackPlayer = async () => {
      try {
        const { setupTrackPlayer } = await import('./src/services/trackPlayerService');
        await setupTrackPlayer();
      } catch (error) {
        console.warn('Track Player initialization skipped:', error);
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