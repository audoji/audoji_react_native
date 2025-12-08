import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  TouchableOpacity,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import SearchBar from '../components/SearchBar';
import AudojiCard, { Audoji } from '../components/AudojiCard';
import MiniAudioPlayer from '../components/MiniAudioPlayer';
import { soundboardService, favoriteService } from '../services/api';
import { useAudioPlayer } from '../contexts/AudioPlayerContext';
import { useAuth } from '../contexts/AuthContext';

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
  const [audojis, setAudojis] = useState<Audoji[]>([]);
  const [allAudojis, setAllAudojis] = useState<Audoji[]>([]); // Store all audojis for client-side search
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Navigation - returns null on web due to webpack alias
  const navigation = useNavigation<NavigationProp>();
  
  // Global audio player context
  const { state, playTrack, isTrackPlaying } = useAudioPlayer();
  
  // Auth context
  const { isAuthenticated } = useAuth();

  // Refs to prevent duplicate calls
  const fetchingRef = useRef(false);
  const initialLoadRef = useRef(false);
  const loadingRef = useRef(false);
  const refreshingRef = useRef(false);

  // Fetch soundboard audojis
  const fetchSoundboard = useCallback(async () => {
    if (fetchingRef.current) return;
    if (loadingRef.current && !refreshingRef.current) return;
    
    // Don't fetch if user is not authenticated
    if (!isAuthenticated) {
      setAudojis([]);
      setAllAudojis([]);
      setLoading(false);
      return;
    }

    try {
      fetchingRef.current = true;
      loadingRef.current = true;
      setLoading(true);

      const soundboards = await soundboardService.getUserSoundboards();
      
      // Flatten all audojis from all soundboards into a single array
      const flattenedAudojis: Audoji[] = [];
      soundboards.forEach((soundboard) => {
        if (soundboard.audojis && Array.isArray(soundboard.audojis)) {
          soundboard.audojis.forEach((audoji: any) => {
            // Map audoji to the expected format (backend returns _id)
            flattenedAudojis.push({
              ...audoji,
              id: audoji._id || audoji.id,
              isFavorite: true, // All items in soundboard are favorited
            });
          });
        }
      });

      // Remove duplicates based on id
      const uniqueAudojis = flattenedAudojis.filter(
        (audoji, index, self) => index === self.findIndex((a) => a.id === audoji.id)
      );

      setAllAudojis(uniqueAudojis);
      // Apply search filter if any
      applySearchFilter(uniqueAudojis, searchQuery);
    } catch (error) {
      console.error('Error fetching soundboard:', error);
    } finally {
      loadingRef.current = false;
      refreshingRef.current = false;
      fetchingRef.current = false;
      setLoading(false);
      setRefreshing(false);
    }
  }, [searchQuery, isAuthenticated]);

  // Client-side search filter
  const applySearchFilter = useCallback((audojisToFilter: Audoji[], query: string) => {
    if (!query.trim()) {
      setAudojis(audojisToFilter);
      return;
    }

    const filtered = audojisToFilter.filter((audoji) => {
      const searchLower = query.toLowerCase();
      return (
        audoji.title?.toLowerCase().includes(searchLower) ||
        audoji.artist?.toLowerCase().includes(searchLower) ||
        audoji.mood?.toLowerCase().includes(searchLower) ||
        audoji.lyric?.toLowerCase().includes(searchLower)
      );
    });

    setAudojis(filtered);
  }, []);

  // Update playing state when audio player state changes
  useEffect(() => {
    setAudojis(prev => {
      if (!Array.isArray(prev)) return prev;
      return prev.map(audoji => ({
        ...audoji,
        isPlaying: isTrackPlaying(audoji.id),
      }));
    });
  }, [state.currentTrack, isTrackPlaying]);

  // Initial load
  useEffect(() => {
    if (!initialLoadRef.current) {
      initialLoadRef.current = true;
      fetchSoundboard();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  
  // Refetch when authentication status changes
  useEffect(() => {
    if (isAuthenticated && initialLoadRef.current) {
      fetchSoundboard();
    } else if (!isAuthenticated) {
      setAudojis([]);
      setAllAudojis([]);
    }
  }, [isAuthenticated, fetchSoundboard]);

  // Apply search filter when search query changes
  useEffect(() => {
    applySearchFilter(allAudojis, searchQuery);
  }, [searchQuery, allAudojis, applySearchFilter]);

  // Handle search
  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
  }, []);

  // Handle refresh
  const handleRefresh = useCallback(() => {
    refreshingRef.current = true;
    setRefreshing(true);
    fetchSoundboard();
  }, [fetchSoundboard]);

  // Handle play/pause
  const handlePlay = useCallback(async (audoji: Audoji) => {
    const audioTrack = {
      id: audoji.id,
      url: audoji.audojiUrl,
      title: audoji.title,
      artist: audoji.artist,
      artwork: audoji.coverImage,
    };
    
    await playTrack(audioTrack);
  }, [playTrack]);

  // Handle favorite
  const handleFavorite = useCallback(async (audoji: Audoji) => {
    try {
      if (audoji.isFavorite) {
        // Remove from favorites
        await favoriteService.removeFavorite(audoji.id);
        // Remove from soundboard view (since it's no longer favorited)
        setAudojis(prev => prev.filter(item => item.id !== audoji.id));
        setAllAudojis(prev => prev.filter(item => item.id !== audoji.id));
      } else {
        // Add to favorites
        await favoriteService.addFavorite(audoji.id);
        // Update local state
        const updatedAudoji = { ...audoji, isFavorite: true };
        setAudojis(prev => [...prev, updatedAudoji]);
        setAllAudojis(prev => [...prev, updatedAudoji]);
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  }, []);

  // Handle share
  const handleShare = useCallback((audoji: Audoji) => {
    // Implement sharing functionality
  }, []);

  // Handle navigate to profile
  const handleNavigateToProfile = useCallback(() => {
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
  }, [navigation]);

  // Render header
  const renderHeader = useCallback(() => (
    <View style={styles.header}>
      <View style={styles.headerTop}>
        <Text style={styles.logoText}>Soundboard</Text>
        <TouchableOpacity style={styles.settingsButton} onPress={handleNavigateToProfile}>
          <Icon name="person-circle-outline" size={24} color="#6b7280" />
        </TouchableOpacity>
      </View>
      
      <SearchBar
        placeholder="Search your soundboard"
        onSearch={handleSearch}
        value={searchQuery}
      />
    </View>
  ), [handleSearch, searchQuery, handleNavigateToProfile]);

  // Render audoji item
  const renderAudoji = useCallback(({ item, index }: { item: Audoji; index: number }) => (
    <View style={[styles.cardContainer, index % 2 === 1 && styles.cardContainerRight]}>
      <AudojiCard
        audoji={item}
        onPlay={handlePlay}
        onFavorite={handleFavorite}
        onShare={handleShare}
      />
    </View>
  ), [handlePlay, handleFavorite, handleShare]);

  // Render footer
  const renderFooter = useCallback(() => {
    if (!loading && !refreshing) return null;
    return (
      <View style={styles.footer}>
        <ActivityIndicator size="small" color="#ff6b35" />
      </View>
    );
  }, [loading, refreshing]);

  // Render empty state
  const renderEmpty = useCallback(() => {
    if (loading && !refreshing) return null;
    return (
      <View style={styles.emptyState}>
        <Icon name="disc-outline" size={80} color="#d1d5db" />
        <Text style={styles.emptyTitle}>
          {!isAuthenticated ? 'Please Sign In' : 'Start building your Audoji Soundboard!'}
        </Text>
        <Text style={styles.emptySubtitle}>
          {!isAuthenticated 
            ? 'Sign in to view and manage your soundboards'
            : 'Tap the heart icon on any Audoji in the Library to add it to your soundboard'}
        </Text>
        {isAuthenticated && (
          <TouchableOpacity style={styles.createButton}>
            <Text style={styles.createButtonText}>CREATE YOUR OWN AUDOJI</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }, [loading, refreshing, isAuthenticated]);

  const keyExtractor = useCallback((item: Audoji) => item.id, []);

  const contentContainerStyle = useMemo(() => [
    styles.listContent,
    state.currentTrack ? styles.listWithPlayer : undefined
  ], [state.currentTrack]);

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={audojis}
        renderItem={renderAudoji}
        keyExtractor={keyExtractor}
        ListHeaderComponent={renderHeader}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={renderEmpty}
        onRefresh={handleRefresh}
        refreshing={refreshing}
        showsVerticalScrollIndicator={false}
        numColumns={2}
        columnWrapperStyle={styles.row}
        style={styles.list}
        contentContainerStyle={contentContainerStyle}
        removeClippedSubviews={true}
        maxToRenderPerBatch={10}
        windowSize={10}
        initialNumToRender={10}
      />
      
      <MiniAudioPlayer />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 16,
  },
  listWithPlayer: {
    paddingBottom: 96,
  },
  row: {
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  cardContainer: {
    flex: 0.48,
  },
  cardContainerRight: {
    marginLeft: 8,
  },
  header: {
    backgroundColor: '#ffffff',
    paddingBottom: 8,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  logoText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ff6b35',
  },
  settingsButton: {
    padding: 8,
  },
  footer: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#374151',
    marginTop: 24,
    marginBottom: 12,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 32,
  },
  createButton: {
    backgroundColor: '#ff6b35',
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 8,
  },
  createButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default SoundboardsScreen;

