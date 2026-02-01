import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform, ImageBackground } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { theme } from '../config/theme';

const backgroundImage = require('../assets/images/LoadScreen-1920px-1.jpg');

interface ScreenHeaderProps {
  title: string;
  showProfileButton?: boolean;
  onProfilePress?: () => void;
}

const ScreenHeader: React.FC<ScreenHeaderProps> = ({
  title,
  showProfileButton = false,
  onProfilePress,
}) => {
  return (
    <ImageBackground source={backgroundImage} style={styles.headerBackground} resizeMode="cover">
      <View style={styles.overlay} />
      <View style={styles.header}>
        <Text style={styles.title}>{title}</Text>
        {showProfileButton && (
          <TouchableOpacity style={styles.profileButton} onPress={onProfilePress}>
            <Icon name="person-circle-outline" size={28} color={theme.colors.text.primary} />
          </TouchableOpacity>
        )}
      </View>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  headerBackground: {
    width: '100%',
    ...Platform.select({
      ios: {
        shadowColor: '#2B2B2B',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(6, 6, 8, 0.75)',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    minHeight: 56,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    textShadowColor: 'rgba(43, 43, 43, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  profileButton: {
    padding: 4,
  },
});

export default ScreenHeader;

