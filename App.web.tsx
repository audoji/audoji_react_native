import React, { useState, createContext } from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import WebNavigator from './src/navigation/WebNavigator';
import { AuthProvider, useAuth } from './src/contexts/AuthContext';
import { AudioPlayerProvider } from './src/contexts/AudioPlayerContext';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import ForgotPasswordScreen from './src/screens/ForgotPasswordScreen';

type AuthScreen = 'Login' | 'Register' | 'ForgotPassword';

// Global navigation handler for web (set by WebAuthWrapper)
let webAuthNavigationHandler: ((screen: string) => void) | null = null;

// Context for web auth navigation
const WebAuthNavigationContext = createContext<{
  navigate: (screen: AuthScreen) => void;
} | null>(null);

// Web-specific auth wrapper that handles screen switching
const WebAuthWrapper: React.FC = () => {
  const [authScreen, setAuthScreen] = useState<AuthScreen>('Login');

  const navigation = {
    navigate: (screen: AuthScreen) => {
      setAuthScreen(screen);
    },
  };

  // Set global navigation handler for navigation stub to use
  React.useEffect(() => {
    webAuthNavigationHandler = (screen: string) => {
      if (screen === 'Login' || screen === 'Register' || screen === 'ForgotPassword') {
        setAuthScreen(screen as AuthScreen);
      }
    };
    // Also set on global object for the navigation stub (using eval to avoid TS errors)
    try {
      const globalObj = (0, eval)('typeof window !== "undefined" ? window : globalThis');
      if (globalObj) {
        (globalObj as any).__webAuthNavigation = webAuthNavigationHandler;
      }
    } catch (e) {
      // Ignore if window/globalThis not available
    }
    
    return () => {
      webAuthNavigationHandler = null;
      try {
        const globalObj = (0, eval)('typeof window !== "undefined" ? window : globalThis');
        if (globalObj && (globalObj as any).__webAuthNavigation) {
          delete (globalObj as any).__webAuthNavigation;
        }
      } catch (e) {
        // Ignore cleanup errors
      }
    };
  }, []);

  return (
    <WebAuthNavigationContext.Provider value={navigation}>
      <View style={styles.container}>
        {authScreen === 'Login' && <LoginScreen />}
        {authScreen === 'Register' && <RegisterScreen />}
        {authScreen === 'ForgotPassword' && <ForgotPasswordScreen />}
      </View>
    </WebAuthNavigationContext.Provider>
  );
};

const AppContent: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color="#ff6b35" />
      </View>
    );
  }

  if (!isAuthenticated) {
    // Show auth screens when not authenticated
    return <WebAuthWrapper />;
  }

  // Show main app when authenticated
  return (
    <View style={styles.container}>
      <WebNavigator />
    </View>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <AudioPlayerProvider>
        <AppContent />
      </AudioPlayerProvider>
    </AuthProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default App; 