import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { theme } from '../config/theme';

const { width } = Dimensions.get('window');
const cardWidth = (width - 48) / 2; // 2 columns with 16px margins and 16px gap

export interface Audoji {
  id: string;
  title: string;
  artist: string;
  lyric?: string;
  audojiUrl: string;
  coverImage?: string;
  mood?: string;
  isFavorite?: boolean;
  isPlaying?: boolean;
  link?: string;
}

interface AudojiCardProps {
  audoji: Audoji;
  onPlay: (audoji: Audoji) => void;
  onFavorite: (audoji: Audoji) => void;
  onShare: (audoji: Audoji) => void;
}

const AudojiCard: React.FC<AudojiCardProps> = ({
  audoji,
  onPlay,
  onFavorite,
  onShare,
}) => {
  const handlePlayPress = () => {
    onPlay(audoji);
  };

  const handleFavoritePress = () => {
    onFavorite(audoji);
  };

  const handleSharePress = () => {
    onShare(audoji);
  };
  return (
    <View style={styles.container}>
      {/* Cover Image */}
      <TouchableOpacity onPress={handlePlayPress} activeOpacity={0.8}>
        <View style={styles.imageContainer}>
          {audoji.coverImage ? (
            <Image source={{ uri: audoji.coverImage }} style={styles.image} />
          ) : (
            <View style={styles.placeholderImage}>
              <Icon name="musical-notes" size={32} color={theme.colors.text.muted} />
            </View>
          )}
          
          {/* Play overlay */}
          <View style={styles.playOverlay}>
            <View style={styles.playButton}>
              <Icon 
                name={audoji.isPlaying ? 'pause' : 'play'} 
                size={20} 
                color="#fff" 
              />
            </View>
          </View>
          
          {/* Mood badge */}
          {audoji.mood && typeof audoji.mood === 'string' && audoji.mood.trim().length > 0 && (
            <View style={styles.moodBadge}>
              <Text style={styles.moodText}>{audoji.mood}</Text>
            </View>
          )}
        </View>
      </TouchableOpacity>

      {/* Content */}
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>
          {audoji.title || ''}
        </Text>
        <Text style={styles.artist} numberOfLines={1}>
          {audoji.artist || ''}
        </Text>
        
        {audoji.lyric && (
          <Text style={styles.lyric} numberOfLines={2}>
            "{audoji.lyric}"
          </Text>
        )}
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        <TouchableOpacity 
          onPress={handleFavoritePress} 
          style={styles.actionButton}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Icon 
            name={audoji.isFavorite ? 'heart' : 'heart-outline'} 
            size={20} 
            color={audoji.isFavorite ? theme.colors.primary[50] : theme.colors.text.secondary} 
          />
        </TouchableOpacity>
        
        <TouchableOpacity 
          onPress={handleSharePress} 
          style={styles.actionButton}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Icon name="share-outline" size={20} color={theme.colors.text.secondary} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: cardWidth,
    backgroundColor: theme.colors.background.card,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: theme.colors.background.border,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 5,
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: cardWidth,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  placeholderImage: {
    width: '100%',
    height: '100%',
    backgroundColor: theme.colors.background.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  playButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.colors.primary[50],
    justifyContent: 'center',
    alignItems: 'center',
  },
  moodBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  moodText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  content: {
    padding: 12,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 4,
    lineHeight: 18,
  },
  artist: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    marginBottom: 6,
  },
  lyric: {
    fontSize: 11,
    color: theme.colors.text.muted,
    fontStyle: 'italic',
    lineHeight: 14,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingBottom: 12,
  },
  actionButton: {
    padding: 4,
  },
});

export default AudojiCard; 