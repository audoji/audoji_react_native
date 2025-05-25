import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../screens/HomeScreen';
import ProfileScreen from '../screens/ProfileScreen';
import SettingsScreen from '../screens/SettingsScreen';
import AudioRecordingScreen from '../screens/AudioRecordingScreen';

export type MainTabParamList = {
  Home: undefined;
  Record: undefined;
  Profile: undefined;
  Settings: undefined;
};

export type HomeStackParamList = {
  HomeMain: undefined;
  AudioRecording: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();
const HomeStack = createNativeStackNavigator<HomeStackParamList>();

const HomeStackNavigator: React.FC = () => {
  return (
    <HomeStack.Navigator>
      <HomeStack.Screen 
        name="HomeMain" 
        component={HomeScreen} 
        options={{ title: 'Audoji' }}
      />
      <HomeStack.Screen 
        name="AudioRecording" 
        component={AudioRecordingScreen} 
        options={{ title: 'Record Audio' }}
      />
    </HomeStack.Navigator>
  );
};

const MainNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#6366f1',
        tabBarInactiveTintColor: '#9ca3af',
        tabBarStyle: {
          backgroundColor: '#fff',
          borderTopWidth: 1,
          borderTopColor: '#e5e7eb',
        },
        headerStyle: {
          backgroundColor: '#6366f1',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeStackNavigator}
        options={{
          headerShown: false,
          tabBarLabel: 'Home',
          // TODO: Add icon when react-native-vector-icons is installed
        }}
      />
      <Tab.Screen 
        name="Record" 
        component={AudioRecordingScreen}
        options={{
          tabBarLabel: 'Record',
          title: 'Record Audio',
          // TODO: Add icon when react-native-vector-icons is installed
        }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Profile',
          title: 'Profile',
          // TODO: Add icon when react-native-vector-icons is installed
        }}
      />
      <Tab.Screen 
        name="Settings" 
        component={SettingsScreen}
        options={{
          tabBarLabel: 'Settings',
          title: 'Settings',
          // TODO: Add icon when react-native-vector-icons is installed
        }}
      />
    </Tab.Navigator>
  );
};

export default MainNavigator; 