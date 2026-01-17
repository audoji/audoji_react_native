import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import ScreenHeader from '../components/ScreenHeader';
import { theme } from '../config/theme';

// Import navigation - webpack will alias to stubs on web
import { useNavigation } from '@react-navigation/native';
import { CompositeNavigationProp } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MainTabParamList, MainStackParamList } from '../navigation/MainNavigator';

type NavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Soundboards'>,
  NativeStackNavigationProp<MainStackParamList>
>;

const SoundboardsScreen: React.FC = () => {
  // Navigation - returns null on web due to webpack alias
  const navigation = useNavigation<NavigationProp>();

  // Handle navigate to profile
  const handleNavigateToProfile = () => {
    if (!navigation) {
      // On web, navigation is not available
      return;
    }
    const parent = navigation.getParent();
    if (parent) {
      parent.navigate('Profile');
    } else {
      // Fallback: try direct navigation
      (navigation as any).navigate('Profile');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScreenHeader
        title="Soundboard"
        showProfileButton={true}
        onProfilePress={handleNavigateToProfile}
      />
      <View style={styles.content}>
        <Text style={styles.comingSoonText}>Coming Soon</Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  comingSoonText: {
    fontSize: 24,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
});

export default SoundboardsScreen;

