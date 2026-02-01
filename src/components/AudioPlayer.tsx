import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Image,
} from 'react-native';
import { useAudioPlayer } from '../contexts/AudioPlayerContext';
import ProgressBar from './ProgressBar';
import Icon from 'react-native-vector-icons/Ionicons';

const { width } = Dimensions.get('window');

interface AudioPlayerProps {
  isMinimized?: boolean;
  onToggleMinimize?: () => void;
}

const AudioPlayer: React.FC<AudioPlayerProps> = ({ 
  isMinimized = false, 
  onToggleMinimize 
}) => {
  const {
    state,
    pauseTrack,
    resumeTrack,
    stopTrack,
    skipToNext,
    skipToPrevious,
    seekTo,
    formatTime,
  } = useAudioPlayer();

  const { currentTrack, isPlaying, isLoading, position, duration, error } = state;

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

  // Calculate progress percentage, ensuring it reaches 100% when track ends
  // Clamp to 0-100 range and handle edge cases
  const progress = duration > 0 
    ? Math.min(100, Math.max(0, (position / duration) * 100))
    : 0;

  if (isMinimized) {
    return (
      <TouchableOpacity 
        style={styles.minimizedContainer} 
        onPress={onToggleMinimize}
        activeOpacity={0.8}
      >
        <View style={styles.minimizedContent}>
          <View style={styles.minimizedTrackInfo}>
            {currentTrack.artwork && (
              <Image source={{ uri: currentTrack.artwork }} style={styles.minimizedArtwork} />
            )}
            <View style={styles.minimizedTextContainer}>
              <Text style={styles.minimizedTitle} numberOfLines={1}>
                {currentTrack.title}
              </Text>
              <Text style={styles.minimizedArtist} numberOfLines={1}>
                {currentTrack.artist || 'Unknown Artist'}
              </Text>
            </View>
          </View>
          
          <TouchableOpacity 
            onPress={handlePlayPause} 
            style={styles.minimizedPlayButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Icon 
              name={isPlaying ? 'pause' : 'play'} 
              size={24} 
              color="#fff" 
            />
          </TouchableOpacity>
        </View>
        
        <ProgressBar
          progress={progress}
          onSeek={handleSeek}
          height={2}
          showThumb={false}
        />
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.container}>
      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onToggleMinimize} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Icon name="chevron-down" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Now Playing</Text>
        <TouchableOpacity onPress={stopTrack} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Icon name="close" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Artwork */}
      <View style={styles.artworkContainer}>
        {currentTrack.artwork ? (
          <Image source={{ uri: currentTrack.artwork }} style={styles.artwork} />
        ) : (
          <View style={styles.placeholderArtwork}>
            <Icon name="musical-notes" size={80} color="#666" />
          </View>
        )}
      </View>

      {/* Track Info */}
      <View style={styles.trackInfo}>
        <Text style={styles.title} numberOfLines={2}>
          {currentTrack.title}
        </Text>
        <Text style={styles.artist} numberOfLines={1}>
          {currentTrack.artist || 'Unknown Artist'}
        </Text>
      </View>

      {/* Progress */}
      <View style={styles.progressContainer}>
        <ProgressBar
          progress={progress}
          onSeek={handleSeek}
          height={4}
          showThumb={true}
        />
        <View style={styles.timeContainer}>
          <Text style={styles.timeText}>{formatTime(position)}</Text>
          <Text style={styles.timeText}>{formatTime(duration)}</Text>
        </View>
      </View>

      {/* Controls */}
      <View style={styles.controls}>
        <TouchableOpacity 
          onPress={skipToPrevious} 
          style={styles.controlButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Icon name="play-skip-back" size={32} color="#fff" />
        </TouchableOpacity>

        <TouchableOpacity 
          onPress={handlePlayPause} 
          style={[styles.controlButton, styles.playButton]}
          disabled={isLoading}
        >
          {isLoading ? (
            <Icon name="hourglass" size={40} color="#fff" />
          ) : (
            <Icon 
              name={isPlaying ? 'pause' : 'play'} 
              size={40} 
              color="#fff" 
            />
          )}
        </TouchableOpacity>

        <TouchableOpacity 
          onPress={skipToNext} 
          style={styles.controlButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Icon name="play-skip-forward" size={32} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1a1a1a',
    padding: 20,
    paddingTop: 40,
    height: '100%',
  },
  minimizedContainer: {
    backgroundColor: '#1a1a1a',
    borderTopWidth: 1,
    borderTopColor: '#333',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
  },
  minimizedContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  minimizedTrackInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  minimizedArtwork: {
    width: 40,
    height: 40,
    borderRadius: 4,
    marginRight: 12,
  },
  minimizedTextContainer: {
    flex: 1,
  },
  minimizedTitle: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  minimizedArtist: {
    color: '#999',
    fontSize: 12,
    marginTop: 2,
  },
  minimizedPlayButton: {
    padding: 8,
  },
  errorContainer: {
    backgroundColor: '#ff4444',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  errorText: {
    color: '#fff',
    textAlign: 'center',
    fontSize: 14,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 40,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  artworkContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  artwork: {
    width: width * 0.7,
    height: width * 0.7,
    borderRadius: 12,
  },
  placeholderArtwork: {
    width: width * 0.7,
    height: width * 0.7,
    borderRadius: 12,
    backgroundColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
  },
  trackInfo: {
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  artist: {
    color: '#999',
    fontSize: 16,
    textAlign: 'center',
  },
  progressContainer: {
    marginBottom: 40,
  },
  timeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  timeText: {
    color: '#999',
    fontSize: 12,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 40,
  },
  controlButton: {
    padding: 12,
  },
  playButton: {
    backgroundColor: '#ff6b35',
    borderRadius: 40,
    padding: 20,
  },
});

export default AudioPlayer; 