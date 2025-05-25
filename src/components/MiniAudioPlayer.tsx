import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
} from 'react-native';
import { useAudioPlayer } from '../contexts/AudioPlayerContext';
import ProgressBar from './ProgressBar';
import Icon from 'react-native-vector-icons/Ionicons';

interface MiniAudioPlayerProps {
  onPress?: () => void;
}

const MiniAudioPlayer: React.FC<MiniAudioPlayerProps> = ({ onPress }) => {
  const {
    state,
    pauseTrack,
    resumeTrack,
    seekTo,
  } = useAudioPlayer();

  const { currentTrack, isPlaying, position, duration } = state;

  // Don't render if no track is loaded
  if (!currentTrack) {
    return null;
  }

  const handlePlayPause = () => {
    if (isPlaying) {
      pauseTrack();
    } else {
      resumeTrack();
    }
  };

  const handleSeek = (value: number) => {
    const seekPosition = (value / 100) * duration;
    seekTo(seekPosition);
  };

  const progress = duration > 0 ? (position / duration) * 100 : 0;

  return (
    <View style={styles.container}>
      <ProgressBar
        progress={progress}
        onSeek={handleSeek}
        height={2}
        showThumb={false}
        trackColor="#333"
        progressColor="#ff6b35"
      />
      
      <TouchableOpacity 
        style={styles.content} 
        onPress={onPress}
        activeOpacity={0.8}
      >
        <View style={styles.trackInfo}>
          {currentTrack.artwork && (
            <Image source={{ uri: currentTrack.artwork }} style={styles.artwork} />
          )}
          <View style={styles.textContainer}>
            <Text style={styles.title} numberOfLines={1}>
              {currentTrack.title}
            </Text>
            <Text style={styles.artist} numberOfLines={1}>
              {currentTrack.artist || 'Unknown Artist'}
            </Text>
          </View>
        </View>
        
        <TouchableOpacity 
          onPress={handlePlayPause} 
          style={styles.playButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Icon 
            name={isPlaying ? 'pause' : 'play'} 
            size={24} 
            color="#fff" 
          />
        </TouchableOpacity>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1a1a1a',
    borderTopWidth: 1,
    borderTopColor: '#333',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  trackInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  artwork: {
    width: 40,
    height: 40,
    borderRadius: 4,
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  artist: {
    color: '#999',
    fontSize: 12,
    marginTop: 2,
  },
  playButton: {
    padding: 8,
  },
});

export default MiniAudioPlayer; 