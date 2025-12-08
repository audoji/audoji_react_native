// Navigation stub for web platform
// This file provides empty implementations of navigation hooks and types for web builds
import { useMemo } from 'react';

// Create a safe navigation object that won't throw errors
// On web, this can use a global navigation handler if available (for auth screens)
const createSafeNavigation = () => ({
  navigate: (screen, params) => {
    // Check if there's a global web navigation handler (set by App.web.tsx)
    if (typeof window !== 'undefined' && window.__webAuthNavigation) {
      try {
        window.__webAuthNavigation(screen, params);
      } catch (e) {
        // Silently fail if navigation handler errors
      }
    }
    // Otherwise silently fail on web - navigation not available
  },
  goBack: () => {
    // Silently fail on web
  },
  canGoBack: () => false,
  reset: () => {
    // Silently fail on web
  },
  setParams: () => {
    // Silently fail on web
  },
  dispatch: () => {
    // Silently fail on web
  },
  setOptions: () => {
    // Silently fail on web
  },
  isFocused: () => false,
  addListener: () => () => {},
  removeListener: () => {},
  getParent: () => null,
  getState: () => null,
  getId: () => undefined,
});

// Export as a React hook that returns a safe navigation object
export const useNavigation = () => {
  return useMemo(() => createSafeNavigation(), []);
};

export const CompositeNavigationProp = () => null;

export const BottomTabNavigationProp = () => null;

export const NativeStackNavigationProp = () => null;

// Export types as empty objects for web
export const MainTabParamList = {};
export const MainStackParamList = {};

export default {
  useNavigation: () => createSafeNavigation(),
  CompositeNavigationProp: () => null,
  BottomTabNavigationProp: () => null,
  NativeStackNavigationProp: () => null,
};

