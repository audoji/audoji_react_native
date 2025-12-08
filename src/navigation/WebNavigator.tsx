import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';

// Import screens
import LibraryScreen from '../screens/LibraryScreen';
import FavoritesScreen from '../screens/FavoritesScreen';
import SoundboardsScreen from '../screens/SoundboardsScreen';
import AudioRecordingScreen from '../screens/AudioRecordingScreen';

type TabName = 'Library' | 'Favorites' | 'Soundboards' | 'Record';

interface Tab {
  name: TabName;
  icon: string;
  component: React.ComponentType;
  label: string;
}

const tabs: Tab[] = [
  { name: 'Library', icon: 'library-outline', component: LibraryScreen, label: 'Library' },
  { name: 'Favorites', icon: 'heart-outline', component: FavoritesScreen, label: 'Favorites' },
  { name: 'Soundboards', icon: 'disc-outline', component: SoundboardsScreen, label: 'Soundboards' },
  { name: 'Record', icon: 'mic-outline', component: AudioRecordingScreen, label: 'Record' },
];

const WebNavigator: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabName>('Library');

  const ActiveComponent = tabs.find(tab => tab.name === activeTab)?.component || LibraryScreen;

  return (
    <View style={styles.container}>
      {/* Main Content */}
      <View style={styles.content}>
        <ActiveComponent />
      </View>

      {/* Bottom Tab Bar */}
      <View style={styles.tabBar}>
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab.name}
            style={[
              styles.tabItem,
              activeTab === tab.name && styles.activeTabItem
            ]}
            onPress={() => setActiveTab(tab.name)}
          >
            <Icon
              name={tab.icon as any}
              size={24}
              color={activeTab === tab.name ? '#ff6b35' : '#9ca3af'}
            />
            <Text
              style={[
                styles.tabLabel,
                activeTab === tab.name && styles.activeTabLabel
              ]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  content: {
    flex: 1,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    paddingVertical: 8,
    paddingHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 5,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
  },
  activeTabItem: {
    // Additional styling for active tab if needed
  },
  tabLabel: {
    fontSize: 12,
    marginTop: 4,
    color: '#9ca3af',
    fontWeight: '500',
  },
  activeTabLabel: {
    color: '#ff6b35',
    fontWeight: '600',
  },
});

export default WebNavigator; 