import React, { useState, useEffect, useCallback } from 'react';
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
import SearchBar from '../components/SearchBar';
import CategoryTabs from '../components/CategoryTabs';
import AudojiCard, { Audoji } from '../components/AudojiCard';
import MiniAudioPlayer from '../components/MiniAudioPlayer';
import { audojiService } from '../services/api';
import { useAudioPlayer } from '../contexts/AudioPlayerContext';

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
  
  // Global audio player context
  const { state, playTrack, isTrackPlaying } = useAudioPlayer();

  // Fetch audojis
  const fetchAudojis = useCallback(async (
    query: string = '',
    category: string = 'All Audojis',
    pageNum: number = 1,
    append: boolean = false
  ) => {
    if (loading && !refreshing) return;

    try {
      setLoading(true);

      const params = {
        search: query,
        mood: category === 'All Audojis' ? undefined : category,
        page: pageNum,
        limit: 20,
      };

      const response = await audojiService.getAllAudojis(params);
      
      if (response.data) {
        const newAudojis = response.data.map((audoji: any) => ({
          id: audoji._id,
          title: audoji.title,
          artist: audoji.artist,
          lyric: audoji.lyric,
          audoji_url: audoji.audoji_url,
          cover_image: audoji.cover_image,
          mood: audoji.mood,
          isFavorite: false, // This would come from user's favorites
          isPlaying: isTrackPlaying(audoji._id),
        }));

        if (append) {
          setAudojis(prev => [...prev, ...newAudojis]);
        } else {
          setAudojis(newAudojis);
        }

        setHasMore(newAudojis.length === 20);
        setPage(pageNum);
      }
    } catch (error) {
      console.error('Error fetching audojis:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [loading, refreshing, isTrackPlaying]);

  // Update playing state when audio player state changes
  useEffect(() => {
    setAudojis(prev => prev.map(audoji => ({
      ...audoji,
      isPlaying: isTrackPlaying(audoji.id),
    })));
  }, [state.currentTrack, isTrackPlaying]);

  // Initial load
  useEffect(() => {
    fetchAudojis();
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
    setRefreshing(true);
    setPage(1);
    fetchAudojis(searchQuery, selectedCategory, 1, false);
  }, [searchQuery, selectedCategory, fetchAudojis]);

  // Handle load more
  const handleLoadMore = useCallback(() => {
    if (hasMore && !loading) {
      const nextPage = page + 1;
      fetchAudojis(searchQuery, selectedCategory, nextPage, true);
    }
  }, [hasMore, loading, page, searchQuery, selectedCategory, fetchAudojis]);

  // Handle play/pause with global audio player
  const handlePlay = useCallback(async (audoji: Audoji) => {
    const audioTrack = {
      id: audoji.id,
      url: audoji.audoji_url,
      title: audoji.title,
      artist: audoji.artist,
      artwork: audoji.cover_image,
    };
    
    await playTrack(audioTrack);
  }, [playTrack]);

  // Handle favorite
  const handleFavorite = useCallback(async (audoji: Audoji) => {
    try {
      // Toggle favorite state optimistically
      setAudojis(prev => prev.map(item => 
        item.id === audoji.id 
          ? { ...item, isFavorite: !item.isFavorite }
          : item
      ));

      // Here you would call the API to update favorites
      // await audojiService.toggleFavorite(audoji.id);
      console.log('Toggled favorite for:', audoji.title);
    } catch (error) {
      console.error('Error toggling favorite:', error);
      // Revert optimistic update on error
      setAudojis(prev => prev.map(item => 
        item.id === audoji.id 
          ? { ...item, isFavorite: !item.isFavorite }
          : item
      ));
    }
  }, []);

  // Handle share
  const handleShare = useCallback((audoji: Audoji) => {
    // Here you would implement sharing functionality
    console.log('Sharing:', audoji.title);
  }, []);

  // Render header
  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.headerTop}>
        <Text style={styles.logoText}>Audoji</Text>
        <TouchableOpacity style={styles.settingsButton}>
          <Icon name="settings-outline" size={24} color="#6b7280" />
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
  );

  // Render audoji item
  const renderAudoji = ({ item, index }: { item: Audoji; index: number }) => (
    <View style={[styles.cardContainer, index % 2 === 1 && styles.cardContainerRight]}>
      <AudojiCard
        audoji={item}
        onPlay={handlePlay}
        onFavorite={handleFavorite}
        onShare={handleShare}
      />
    </View>
  );

  // Render footer
  const renderFooter = () => {
    if (!loading || refreshing) return null;
    return (
      <View style={styles.footer}>
        <ActivityIndicator size="small" color="#ff6b35" />
      </View>
    );
  };

  // Render empty state
  const renderEmpty = () => {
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
  };

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={audojis}
        renderItem={renderAudoji}
        keyExtractor={(item) => item.id}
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
        contentContainerStyle={[
          styles.listContent,
          state.currentTrack ? styles.listWithPlayer : undefined
        ]}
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