import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Share,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import LinearGradient from 'react-native-linear-gradient';
import { theme } from '../config/theme';
import { SITE_URL } from '../config/environment';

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
  owner?: {
    _id?: string;
    userName?: string;
    name?: string;
    email?: string;
  };
}

interface AudojiCardProps {
  audoji: Audoji;
  onPlay: (audoji: Audoji) => void;
  onFavorite: (audoji: Audoji) => void;
  onShare?: (audoji: Audoji) => void;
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

  const handleSharePress = async () => {
    try {
      // Build the site URL with audoji ID
      const shareUrl = `${SITE_URL}/single-audoji?search=${audoji.id}`;
      
      const shareOptions = Platform.OS === 'ios' 
        ? { url: shareUrl }
        : { message: shareUrl };

      const result = await Share.share(shareOptions);
      
      // Only call onShare callback if share was successful (not dismissed)
      if (result.action === Share.sharedAction && onShare) {
        onShare(audoji);
      }
    } catch (error) {
      console.error('Error sharing audoji:', error);
    }
  };

  return (
    <TouchableOpacity 
      style={styles.container} 
      onPress={handleSharePress} 
      activeOpacity={0.7}
    >
      {/* Content - Title and Lyrics */}
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={1}>
          {audoji.title || ''}
        </Text>
        {audoji.lyric && (
          <Text style={styles.lyric} numberOfLines={1}>
            "{audoji.lyric}"
          </Text>
        )}
        {audoji.mood && typeof audoji.mood === 'string' && audoji.mood.trim().length > 0 && (
          <View style={styles.moodBadge}>
            <Text style={styles.moodText}>{audoji.mood}</Text>
          </View>
        )}
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        <TouchableOpacity 
          onPress={handleFavoritePress} 
          style={styles.actionButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Icon 
            name={audoji.isFavorite ? 'heart' : 'heart-outline'} 
            size={20} 
            color={audoji.isFavorite ? theme.colors.primary[100] : theme.colors.text.secondary} 
          />
        </TouchableOpacity>
        
        <TouchableOpacity 
          onPress={handleSharePress} 
          style={styles.actionButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Icon name="share-outline" size={20} color={theme.colors.text.secondary} />
        </TouchableOpacity>
      </View>

      {/* Play Button and Owner */}
      <View style={styles.playSection}>
        <TouchableOpacity onPress={handlePlayPress} activeOpacity={0.8}>
          <LinearGradient
            colors={['#FF6652', '#CE72FF']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.playButton}
          >
            <Icon 
              name={audoji.isPlaying ? 'pause' : 'play'} 
              size={18} 
              color="#fff" 
            />
          </LinearGradient>
        </TouchableOpacity>
        {audoji.owner?.userName && (
          <Text style={styles.ownerName} numberOfLines={1}>
            {audoji.owner.userName}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background.card,
    borderRadius: 12,
    marginBottom: 12,
    marginHorizontal: 6,
    paddingVertical: 12,
    paddingLeft: 12,
    paddingRight: 8,
    borderWidth: 1,
    borderColor: theme.colors.background.border,
    shadowColor: '#2B2B2B',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3,
    elevation: 4,
  },
  playButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playSection: {
    alignItems: 'center',
    marginLeft: 12,
  },
  content: {
    flex: 1,
    marginRight: 8,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 2,
  },
  ownerName: {
    fontSize: 10,
    color: theme.colors.text.secondary,
    marginTop: 4,
    textAlign: 'center',
  },
  lyric: {
    fontSize: 11,
    color: theme.colors.text.muted,
    fontStyle: 'italic',
    marginBottom: 4,
  },
  moodBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(43, 43, 43, 0.6)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    marginTop: 2,
  },
  moodText: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 10,
    gap: 4,
  },
  actionButton: {
    padding: 6,
  },
});

export default AudojiCard; 