import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  Platform,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import SearchBar from '../components/SearchBar';
import CategoryTabs from '../components/CategoryTabs';
import ScreenHeader from '../components/ScreenHeader';
import AudojiCard, { Audoji } from '../components/AudojiCard';
import MiniAudioPlayer from '../components/MiniAudioPlayer';
import { audojiService, favoriteService } from '../services/api';
import { useAudioPlayer } from '../contexts/AudioPlayerContext';
import { useAuth } from '../contexts/AuthContext';
import { theme } from '../config/theme';
import { normalizeUrl } from '../utils/urlUtils';

// Import navigation - webpack will alias to stubs on web
import { useNavigation } from '@react-navigation/native';
import { CompositeNavigationProp } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MainTabParamList, MainStackParamList } from '../navigation/MainNavigator';

type NavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Library'>,
  NativeStackNavigationProp<MainStackParamList>
>;

const CATEGORIES = [
  'All Audojis',
  'Hello',
  'Sorry',
  'BRB',
  'BREAK-UP',
  'CALL',
  'Goodbye',
  'Yes',
  'No',
  "I'm good",
  'Thank You',
  'Love You',
  'Miss You',
  "I Don't Know",
  'Wanna Hang?',
  'Hook-Up',
  'Looking Good',
  'On My Way',
  'Party Time',
  'OMG',
  'Excited',
  'Stressed Out',
  'Mad',
  'Sad',
  'Who Cares',
  'Where Are You?',
  'Hungover',
];

const LibraryScreen: React.FC = () => {
  const [audojis, setAudojis] = useState<Audoji[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Audojis');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  
  // Navigation - returns null on web due to webpack alias
  const navigation = useNavigation<NavigationProp>();
  
  // Global audio player context
  const { state, playTrack, isTrackPlaying } = useAudioPlayer();
  
  // Auth context to check if user is authenticated
  const { isAuthenticated } = useAuth();

  // Refs to prevent duplicate calls
  const fetchingRef = useRef(false);
  const initialLoadRef = useRef(false);
  const loadMoreRef = useRef(false);
  const loadingRef = useRef(false);
  const refreshingRef = useRef(false);

  // Fetch favorites and create a Set of favorite IDs
  const fetchFavoriteIds = useCallback(async (): Promise<Set<string>> => {
    if (!isAuthenticated) {
      return new Set<string>();
    }

    try {
      const favorites = await favoriteService.getFavorites();
      // Extract audoji IDs from favorites, handling both _id and id fields
      const favoriteIds = new Set<string>();
      favorites.forEach((favorite) => {
        if (favorite.audoji) {
          const audoji = favorite.audoji as any;
          const audojiId = audoji._id || audoji.id;
          if (audojiId) {
            favoriteIds.add(audojiId);
          }
        }
      });
      return favoriteIds;
    } catch (error) {
      console.error('Error fetching favorites:', error);
      return new Set<string>();
    }
  }, [isAuthenticated]);

  // Fetch audojis - stable callback that doesn't depend on state
  const fetchAudojis = useCallback(async (
    query: string = '',
    category: string = 'All Audojis',
    pageNum: number = 1,
    append: boolean = false
  ) => {
    // Prevent duplicate calls
    if (fetchingRef.current) {
      return;
    }
    if (loadingRef.current && !refreshingRef.current) {
      return;
    }

    try {
      fetchingRef.current = true;
      loadingRef.current = true;
      setLoading(true);

      const params = {
        search: query,
        mood: category === 'All Audojis' ? undefined : category,
        page: pageNum,
        limit: 20,
      };

      // Fetch audojis and favorites in parallel
      const [response, favoriteIds] = await Promise.all([
        audojiService.getAllAudojis(params),
        fetchFavoriteIds(),
      ]);

      if (response.data && Array.isArray(response.data)) {
        // Merge favorite status into audojis
        const newAudojis = response.data.map(audoji => ({
          ...audoji,
          isFavorite: favoriteIds.has(audoji.id),
        }));

        if (append) {
          setAudojis(prev => [...prev, ...newAudojis]);
        } else {
          setAudojis(newAudojis);
        }

        setHasMore(newAudojis.length === 20);
        setPage(pageNum);
      } else {
        setHasMore(false);
      }
    } catch (error) {
      console.error('Error fetching audojis:', error);
    } finally {
      loadingRef.current = false;
      refreshingRef.current = false;
      fetchingRef.current = false;
      setLoading(false);
      setRefreshing(false);
    }
  }, [fetchFavoriteIds]); // Include fetchFavoriteIds in dependencies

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

  // Initial load - only once
  useEffect(() => {
    if (!initialLoadRef.current) {
      initialLoadRef.current = true;
      fetchAudojis();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Refresh favorites when authentication status changes
  useEffect(() => {
    // If we have audojis loaded and auth status changes, refresh to update favorite status
    if (audojis.length > 0) {
      fetchAudojis(searchQuery, selectedCategory, page, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  // Handle search - debounced by SearchBar component
  const handleSearch = useCallback((query: string) => {
    setSearchQuery(query);
    setPage(1);
    fetchAudojis(query, selectedCategory, 1, false);
  }, [selectedCategory, fetchAudojis]);

  // Handle category change
  const handleCategoryChange = useCallback((category: string) => {
    setSelectedCategory(category);
    setPage(1);
    fetchAudojis(searchQuery, category, 1, false);
  }, [searchQuery, fetchAudojis]);

  // Handle refresh
  const handleRefresh = useCallback(() => {
    refreshingRef.current = true;
    setRefreshing(true);
    setPage(1);
    fetchAudojis(searchQuery, selectedCategory, 1, false);
  }, [searchQuery, selectedCategory, fetchAudojis]);

  // Handle load more - use refs to avoid dependency on state
  const handleLoadMore = useCallback(() => {
    // Multiple guards to prevent duplicate calls
    if (loadMoreRef.current) {
      return;
    }

    if (fetchingRef.current) {
      return;
    }

    if (loadingRef.current) {
      return;
    }

    if (!hasMore) {
      return;
    }

    loadMoreRef.current = true;
    const nextPage = page + 1;
    
    fetchAudojis(searchQuery, selectedCategory, nextPage, true).finally(() => {
      // Add a small delay before allowing next load more to prevent rapid fire
      setTimeout(() => {
        loadMoreRef.current = false;
      }, 500);
    });
  }, [hasMore, page, searchQuery, selectedCategory, fetchAudojis]);

  // Handle play/pause with global audio player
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
    // Show sign-in prompt if not authenticated
    if (!isAuthenticated) {
      Alert.alert(
        'Sign In Required',
        'Please sign in to add audojis to your favorites.',
        [
          {
            text: 'Cancel',
            style: 'cancel',
          },
          {
            text: 'Sign In',
            onPress: () => {
              // Navigate to Auth screen (Login)
              // Navigation structure: RootStack -> MainNavigator -> MainTabs -> LibraryScreen
              // We need to go up to RootStack to access Auth
              try {
                const rootNavigation = navigation.getParent()?.getParent()?.getParent();
                if (rootNavigation) {
                  (rootNavigation as any).navigate('Auth', { screen: 'Login' });
                }
              } catch (error) {
                console.error('Error navigating to Auth:', error);
              }
            },
          },
        ]
      );
      return;
    }

    try {
      if (audoji.isFavorite) {
        // Remove from favorites
        await favoriteService.removeFavorite(audoji.id);
        // Update local state
        setAudojis(prev => {
          if (!Array.isArray(prev)) return prev;
          return prev.map(item => 
            item.id === audoji.id 
              ? { ...item, isFavorite: false }
              : item
          );
        });
      } else {
        // Add to favorites
        await favoriteService.addFavorite(audoji.id);
        // Update local state
        setAudojis(prev => {
          if (!Array.isArray(prev)) return prev;
          return prev.map(item => 
            item.id === audoji.id 
              ? { ...item, isFavorite: true }
              : item
          );
        });
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
      // Revert optimistic update on error
      setAudojis(prev => {
        if (!Array.isArray(prev)) return prev;
        return prev.map(item => 
          item.id === audoji.id 
            ? { ...item, isFavorite: audoji.isFavorite }
            : item
        );
      });
    }
  }, [isAuthenticated, navigation]);

  // Handle share
  const handleShare = useCallback((audoji: Audoji) => {
    // Here you would implement sharing functionality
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

  // Memoize search and category handlers to prevent SearchBar re-renders
  const memoizedHandleSearch = useCallback((query: string) => {
    handleSearch(query);
  }, [handleSearch]);

  const memoizedHandleCategoryChange = useCallback((category: string) => {
    handleCategoryChange(category);
  }, [handleCategoryChange]);

  // Render audoji item - memoized to prevent re-creation
  const renderAudoji = useCallback(({ item }: { item: Audoji }) => (
    <AudojiCard
      audoji={item}
      onPlay={handlePlay}
      onFavorite={handleFavorite}
      onShare={handleShare}
    />
  ), [handlePlay, handleFavorite, handleShare]);

  // Render footer - memoized to prevent re-creation
  const renderFooter = useCallback(() => {
    if (!loading && !refreshing) return null;
    return (
      <View style={styles.footer}>
        <ActivityIndicator size="small" color={theme.colors.primary[50]} />
      </View>
    );
  }, [loading, refreshing]);

  // Render empty state - memoized to prevent re-creation
  const renderEmpty = useCallback(() => {
    if (loading && !refreshing) return null;
    return (
      <View style={styles.emptyState}>
        <Icon name="musical-notes-outline" size={64} color={theme.colors.gray[100]} />
        <Text style={styles.emptyTitle}>No Audojis Found</Text>
        <Text style={styles.emptySubtitle}>
          {searchQuery ? 'Try a different search term' : 'Check back later for new content'}
        </Text>
      </View>
    );
  }, [loading, refreshing, searchQuery]);

  // Stable key extractor
  const keyExtractor = useCallback((item: Audoji, index: number) => item.id || `audoji-${index}`, []);

  // Stable content container style
  const contentContainerStyle = useMemo(() => [
    styles.listContent,
    state.currentTrack ? styles.listWithPlayer : undefined
  ], [state.currentTrack]);

  return (
    <SafeAreaView style={styles.container}>
      <ScreenHeader
        title="Discover"
        showProfileButton={true}
        onProfilePress={handleNavigateToProfile}
      />
      <View style={styles.searchSection}>
        <SearchBar
          placeholder="Search"
          onSearch={memoizedHandleSearch}
          value={searchQuery}
        />
        <CategoryTabs
          categories={CATEGORIES}
          selectedCategory={selectedCategory}
          onCategorySelect={memoizedHandleCategoryChange}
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
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        showsVerticalScrollIndicator={false}
        style={styles.list}
        contentContainerStyle={contentContainerStyle}
        removeClippedSubviews={true}
        maxToRenderPerBatch={10}
        windowSize={10}
        initialNumToRender={10}
      />
      
      {/* Global mini audio player */}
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
    paddingBottom: 96, // Add padding when mini player is visible
  },
  searchSection: {
    backgroundColor: theme.colors.background.primary,
    paddingBottom: 8,
  },
  instructionBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: theme.colors.primary[500],
    marginHorizontal: 16,
    marginTop: 8,
    borderRadius: 8,
  },
  handIcon: {
    marginRight: 8,
  },
  instructionText: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.primary[50],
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
  },
});

export default LibraryScreen; 