import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import ScreenHeader from '../components/ScreenHeader';
import SearchBar from '../components/SearchBar';
import AudojiCard, { Audoji } from '../components/AudojiCard';
import MiniAudioPlayer from '../components/MiniAudioPlayer';
import { favoriteService } from '../services/api';
import { useAudioPlayer } from '../contexts/AudioPlayerContext';
import { useAuth } from '../contexts/AuthContext';
import { theme } from '../config/theme';
import { normalizeUrl } from '../utils/urlUtils';
// Import navigation - webpack will alias to stubs on web
import { useNavigation, CommonActions } from '@react-navigation/native';
import { CompositeNavigationProp } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MainTabParamList, MainStackParamList } from '../navigation/MainNavigator';

type NavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Favorites'>,
  NativeStackNavigationProp<MainStackParamList>
>;

const FavoritesScreen: React.FC = () => {
  const [audojis, setAudojis] = useState<Audoji[]>([]);
  const [allAudojis, setAllAudojis] = useState<Audoji[]>([]); // Store all favorites for client-side search
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Global audio player context
  const { state, playTrack, isTrackPlaying } = useAudioPlayer();
  
  // Auth context
  const { isAuthenticated } = useAuth();

  // Navigation - returns null on web due to webpack alias
  const navigation = useNavigation<NavigationProp>();

  // Refs to prevent duplicate calls
  const fetchingRef = useRef(false);
  const initialLoadRef = useRef(false);
  const loadingRef = useRef(false);
  const refreshingRef = useRef(false);

  // Fetch favorite audojis
  const fetchFavorites = useCallback(async () => {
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

      const favorites = await favoriteService.getFavorites();
      
      // Map favorites to audojis (extract audoji from each favorite)
      // Filter out any favorites where the audoji was deleted (null)
      const mappedAudojis: Audoji[] = favorites
        .filter((favorite) => favorite.audoji != null) // Filter out null/undefined audojis
        .map((favorite) => {
          const audoji = favorite.audoji as any; // Backend returns _id
          return {
            ...audoji,
            id: audoji._id || audoji.id,
            isFavorite: true, // All items in favorites are favorited
          };
        });

      setAllAudojis(mappedAudojis);
      // Apply search filter if any
      applySearchFilter(mappedAudojis, searchQuery);
    } catch (error) {
      console.error('Error fetching favorites:', error);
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
      fetchFavorites();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  
  // Refetch when authentication status changes
  useEffect(() => {
    if (isAuthenticated && initialLoadRef.current) {
      fetchFavorites();
    } else if (!isAuthenticated) {
      setAudojis([]);
      setAllAudojis([]);
    }
  }, [isAuthenticated, fetchFavorites]);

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
    fetchFavorites();
  }, [fetchFavorites]);

  // Handle play/pause
  const handlePlay = useCallback(async (audoji: Audoji) => {
    const audioTrack = {
      id: audoji.id,
      url: normalizeUrl(audoji.audojiUrl),
      title: audoji.title,
      artist: audoji.artist,
      artwork: normalizeUrl(audoji.coverImage),
    };
    
    await playTrack(audioTrack);
  }, [playTrack]);

  // Handle favorite
  const handleFavorite = useCallback(async (audoji: Audoji) => {
    try {
      if (audoji.isFavorite) {
        // Remove from favorites
        await favoriteService.removeFavorite(audoji.id);
        // Update local state
        setAllAudojis(prev => prev.filter(item => item.id !== audoji.id));
        setAudojis(prev => prev.filter(item => item.id !== audoji.id));
      } else {
        // Add to favorites
        await favoriteService.addFavorite(audoji.id);
        // Update local state
        const updatedAudoji = { ...audoji, isFavorite: true };
        setAllAudojis(prev => [...prev, updatedAudoji]);
        setAudojis(prev => [...prev, updatedAudoji]);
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

  // Handle navigate to sign in
  const handleNavigateToSignIn = useCallback(() => {
    try {
      // Use CommonActions to navigate to root level Auth screen
      // This works across nested navigators
      navigation.dispatch(
        CommonActions.navigate({
          name: 'Auth',
          params: { screen: 'Login' },
        })
      );
    } catch (error) {
      console.error('Error navigating to Auth:', error);
      // Fallback: try getting root navigator
      try {
        const rootNavigation = navigation.getParent()?.getParent()?.getParent();
        if (rootNavigation) {
          (rootNavigation as any).navigate('Auth', { screen: 'Login' });
        }
      } catch (fallbackError) {
        console.error('Fallback navigation also failed:', fallbackError);
      }
    }
  }, [navigation]);

  // Memoize search handler to prevent SearchBar re-renders
  const memoizedHandleSearch = useCallback((query: string) => {
    handleSearch(query);
  }, [handleSearch]);

  // Render audoji item
  const renderAudoji = useCallback(({ item }: { item: Audoji }) => (
    <AudojiCard
      audoji={item}
      onPlay={handlePlay}
      onFavorite={handleFavorite}
      onShare={handleShare}
    />
  ), [handlePlay, handleFavorite, handleShare]);

  // Render footer
  const renderFooter = useCallback(() => {
    if (!loading && !refreshing) return null;
    return (
      <View style={styles.footer}>
        <ActivityIndicator size="small" color={theme.colors.primary[50]} />
      </View>
    );
  }, [loading, refreshing]);

  // Render empty state
  const renderEmpty = useCallback(() => {
    if (loading && !refreshing) return null;
    return (
      <View style={styles.emptyState}>
        <Icon name="heart-outline" size={64} color={theme.colors.gray[100]} />
        <Text style={styles.emptyTitle}>
          {!isAuthenticated ? 'Please Sign In' : 'No Favorites Yet'}
        </Text>
        <Text style={styles.emptySubtitle}>
          {!isAuthenticated 
            ? 'Sign in to view and manage your favorites'
            : searchQuery 
              ? 'Try a different search term' 
              : 'Tap the heart icon on any Audoji to add it to your favorites'}
        </Text>
        {!isAuthenticated && (
          <TouchableOpacity
            style={styles.signInButton}
            onPress={handleNavigateToSignIn}
          >
            <Text style={styles.signInButtonText}>Sign In</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  }, [loading, refreshing, searchQuery, isAuthenticated, handleNavigateToSignIn]);

  const keyExtractor = useCallback((item: Audoji, index: number) => item.id || `audoji-${index}`, []);

  const contentContainerStyle = useMemo(() => [
    styles.listContent,
    state.currentTrack ? styles.listWithPlayer : undefined
  ], [state.currentTrack]);

  return (
    <SafeAreaView style={styles.container}>
      <ScreenHeader
        title="Favorites"
        showProfileButton={true}
        onProfilePress={handleNavigateToProfile}
      />
      <View style={styles.searchSection}>
        <SearchBar
          placeholder="Search favorites"
          onSearch={memoizedHandleSearch}
          value={searchQuery}
        />
      </View>
      <FlatList
        data={audojis}
        renderItem={renderAudoji}
        keyExtractor={keyExtractor}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={renderEmpty}
        onRefresh={handleRefresh}
        refreshing={refreshing}
        showsVerticalScrollIndicator={false}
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
    backgroundColor: theme.colors.background.primary,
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
  searchSection: {
    backgroundColor: theme.colors.background.primary,
    paddingBottom: 8,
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
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  signInButton: {
    backgroundColor: theme.colors.primary[100],
    borderRadius: 8,
    padding: 16,
    paddingHorizontal: 32,
    alignItems: 'center',
    marginTop: 8,
  },
  signInButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default FavoritesScreen;

