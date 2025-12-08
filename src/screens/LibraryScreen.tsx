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
import CategoryTabs from '../components/CategoryTabs';
import AudojiCard, { Audoji } from '../components/AudojiCard';
import MiniAudioPlayer from '../components/MiniAudioPlayer';
import { audojiService, favoriteService } from '../services/api';
import { useAudioPlayer } from '../contexts/AudioPlayerContext';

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
  'BRB',
  'BREAK-UP',
  'CALL',
  'Hello',
  'Goodbye',
  'Yes',
  'No',
  "I'm good",
  'Thank You',
  'Sorry',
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

  // Refs to prevent duplicate calls
  const fetchingRef = useRef(false);
  const initialLoadRef = useRef(false);
  const loadMoreRef = useRef(false);
  const loadingRef = useRef(false);
  const refreshingRef = useRef(false);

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

      const response = await audojiService.getAllAudojis(params);

      if (response.data && Array.isArray(response.data)) {
        const newAudojis = response.data;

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
  }, []); // No dependencies - stable callback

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

  // Handle search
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
  }, []);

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

  // Render header - memoized to prevent re-creation
  const renderHeader = useCallback(() => (
    <View style={styles.header}>
      <View style={styles.headerTop}>
        <Text style={styles.logoText}>Audoji</Text>
        <TouchableOpacity style={styles.settingsButton} onPress={handleNavigateToProfile}>
          <Icon name="person-circle-outline" size={24} color="#6b7280" />
        </TouchableOpacity>
      </View>
      
      <SearchBar
        placeholder="Search"
        onSearch={handleSearch}
        value={searchQuery}
      />
      
      <CategoryTabs
        categories={CATEGORIES}
        selectedCategory={selectedCategory}
        onCategorySelect={handleCategoryChange}
      />
      
      <View style={styles.instructionBanner}>
        <Icon name="hand-left-outline" size={20} color="#ff6b35" style={styles.handIcon} />
        <Text style={styles.instructionText}>Tap on any Audoji to share!</Text>
      </View>
    </View>
  ), [handleSearch, handleCategoryChange, selectedCategory, searchQuery, handleNavigateToProfile]);

  // Render audoji item - memoized to prevent re-creation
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

  // Render footer - memoized to prevent re-creation
  const renderFooter = useCallback(() => {
    if (!loading && !refreshing) return null;
    return (
      <View style={styles.footer}>
        <ActivityIndicator size="small" color="#ff6b35" />
      </View>
    );
  }, [loading, refreshing]);

  // Render empty state - memoized to prevent re-creation
  const renderEmpty = useCallback(() => {
    if (loading && !refreshing) return null;
    return (
      <View style={styles.emptyState}>
        <Icon name="musical-notes-outline" size={64} color="#d1d5db" />
        <Text style={styles.emptyTitle}>No Audojis Found</Text>
        <Text style={styles.emptySubtitle}>
          {searchQuery ? 'Try a different search term' : 'Check back later for new content'}
        </Text>
      </View>
    );
  }, [loading, refreshing, searchQuery]);

  // Stable key extractor
  const keyExtractor = useCallback((item: Audoji) => item.id, []);

  // Stable content container style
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
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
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
      
      {/* Global mini audio player */}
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
    paddingBottom: 96, // Add padding when mini player is visible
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
  instructionBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#fef3f2',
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
    color: '#ff6b35',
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
    color: '#374151',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default LibraryScreen; 