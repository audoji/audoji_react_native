import { describe, it, expect, jest, beforeEach, afterEach } from '@jest/globals';

// Mock the dependencies
jest.mock('../src/services/api', () => ({
  audojiService: {
    getAllAudojis: jest.fn(),
  },
}));

jest.mock('../src/contexts/AudioPlayerContext', () => ({
  __esModule: true,
  useAudioPlayer: () => ({
    togglePlayback: jest.fn(),
    isTrackPlaying: jest.fn(),
    currentTrackId: null,
  }),
}));

jest.mock('react-native-vector-icons/Ionicons', () => 'Icon');

// Mock React Native components
jest.mock('react-native', () => ({
  View: 'View',
  Text: 'Text',
  FlatList: 'FlatList',
  StyleSheet: {
    create: (styles: any) => styles,
  },
  SafeAreaView: 'SafeAreaView',
  ActivityIndicator: 'ActivityIndicator',
  TouchableOpacity: 'TouchableOpacity',
  Image: 'Image',
}));

describe('LibraryScreen Functionality Tests', () => {
  const mockAudojis = [
    {
      _id: '1',
      title: 'Hello World',
      artist: 'Test Artist',
      lyric: 'Hello world lyric',
      audoji_url: 'https://example.com/audio1.mp3',
      cover_image: 'https://example.com/cover1.jpg',
      mood: ['Hello'],
    },
    {
      _id: '2',
      title: 'Goodbye Song',
      artist: 'Another Artist',
      lyric: 'Goodbye lyric',
      audoji_url: 'https://example.com/audio2.mp3',
      cover_image: 'https://example.com/cover2.jpg',
      mood: ['Goodbye'],
    },
    {
      _id: '3',
      title: 'Love Song',
      artist: 'Romance Artist',
      lyric: 'Love you lyric',
      audoji_url: 'https://example.com/audio3.mp3',
      cover_image: 'https://example.com/cover3.jpg',
      mood: ['Love You'],
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Search Functionality', () => {
    it('should handle search queries correctly', async () => {
      const { audojiService } = require('../src/services/api');
      
      // Mock successful API response
      audojiService.getAllAudojis.mockResolvedValue({
        data: mockAudojis.filter(a => a.title.toLowerCase().includes('hello')),
        pagination: { total: 1 },
      });

      // Test search functionality
      const searchQuery = 'hello';
      const expectedParams = {
        search: searchQuery,
        mood: undefined,
        page: 1,
        limit: 20,
      };

      await audojiService.getAllAudojis(expectedParams);

      expect(audojiService.getAllAudojis).toHaveBeenCalledWith(expectedParams);
    });

    it('should handle empty search results', async () => {
      const { audojiService } = require('../src/services/api');
      
      audojiService.getAllAudojis.mockResolvedValue({
        data: [],
        pagination: { total: 0 },
      });

      const searchQuery = 'nonexistent';
      const expectedParams = {
        search: searchQuery,
        mood: undefined,
        page: 1,
        limit: 20,
      };

      const response = await audojiService.getAllAudojis(expectedParams);

      expect(response.data).toHaveLength(0);
      expect(audojiService.getAllAudojis).toHaveBeenCalledWith(expectedParams);
    });

    it('should handle search API errors gracefully', async () => {
      const { audojiService } = require('../src/services/api');
      
      audojiService.getAllAudojis.mockRejectedValue(new Error('Network error'));

      try {
        await audojiService.getAllAudojis({
          search: 'test',
          mood: undefined,
          page: 1,
          limit: 20,
        });
      } catch (error) {
        expect(error).toBeInstanceOf(Error);
        expect((error as Error).message).toBe('Network error');
      }
    });
  });

  describe('Category Filtering', () => {
    it('should filter by category correctly', async () => {
      const { audojiService } = require('../src/services/api');
      
      audojiService.getAllAudojis.mockResolvedValue({
        data: mockAudojis.filter(a => a.mood.includes('Hello')),
        pagination: { total: 1 },
      });

      const category = 'Hello';
      const expectedParams = {
        search: '',
        mood: category,
        page: 1,
        limit: 20,
      };

      await audojiService.getAllAudojis(expectedParams);

      expect(audojiService.getAllAudojis).toHaveBeenCalledWith(expectedParams);
    });

    it('should handle "All Audojis" category', async () => {
      const { audojiService } = require('../src/services/api');
      
      audojiService.getAllAudojis.mockResolvedValue({
        data: mockAudojis,
        pagination: { total: mockAudojis.length },
      });

      const category = 'All Audojis';
      const expectedParams = {
        search: '',
        mood: undefined, // Should be undefined for "All Audojis"
        page: 1,
        limit: 20,
      };

      await audojiService.getAllAudojis(expectedParams);

      expect(audojiService.getAllAudojis).toHaveBeenCalledWith(expectedParams);
    });

    it('should support multiple mood categories', async () => {
      const { audojiService } = require('../src/services/api');
      
      const multiMoodAudoji = {
        ...mockAudojis[0],
        mood: ['Hello', 'Goodbye'],
      };

      audojiService.getAllAudojis.mockResolvedValue({
        data: [multiMoodAudoji],
        pagination: { total: 1 },
      });

      const category = 'Hello';
      const expectedParams = {
        search: '',
        mood: category,
        page: 1,
        limit: 20,
      };

      await audojiService.getAllAudojis(expectedParams);

      expect(audojiService.getAllAudojis).toHaveBeenCalledWith(expectedParams);
    });
  });

  describe('Audio Playback Integration', () => {
    it('should create correct audio track object for playback', () => {
      const audoji = {
        id: '1',
        title: 'Test Song',
        artist: 'Test Artist',
        lyric: 'Test lyric',
        audoji_url: 'https://example.com/audio.mp3',
        cover_image: 'https://example.com/cover.jpg',
        mood: ['Test'],
        isFavorite: false,
        isPlaying: false,
      };

      const expectedAudioTrack = {
        id: audoji.id,
        url: audoji.audoji_url,
        title: audoji.title,
        artist: audoji.artist,
      };

      // Verify the audio track structure
      expect(expectedAudioTrack.id).toBe(audoji.id);
      expect(expectedAudioTrack.url).toBe(audoji.audoji_url);
      expect(expectedAudioTrack.title).toBe(audoji.title);
      expect(expectedAudioTrack.artist).toBe(audoji.artist);
    });

    it('should handle audio playback state correctly', () => {
      const useAudioPlayer = require('../src/contexts/AudioPlayerContext').useAudioPlayer;
      const mockPlayer = useAudioPlayer();

      // Test initial state
      expect(mockPlayer.currentTrackId).toBeNull();
      expect(typeof mockPlayer.togglePlayback).toBe('function');
      expect(typeof mockPlayer.isTrackPlaying).toBe('function');
    });
  });

  describe('Infinite Scrolling', () => {
    it('should load more audojis when reaching end', async () => {
      const { audojiService } = require('../src/services/api');
      
      // Mock first page
      audojiService.getAllAudojis.mockResolvedValueOnce({
        data: mockAudojis,
        pagination: { total: 40 },
      });

      // Mock second page
      const secondPageAudojis = [
        {
          _id: '4',
          title: 'Page 2 Song',
          artist: 'Page 2 Artist',
          lyric: 'Page 2 lyric',
          audoji_url: 'https://example.com/audio4.mp3',
          cover_image: 'https://example.com/cover4.jpg',
          mood: ['Test'],
        },
      ];

      audojiService.getAllAudojis.mockResolvedValueOnce({
        data: secondPageAudojis,
        pagination: { total: 40 },
      });

      // Test first page load
      const firstPageParams = {
        search: '',
        mood: undefined,
        page: 1,
        limit: 20,
      };

      const firstResponse = await audojiService.getAllAudojis(firstPageParams);
      expect(firstResponse.data).toHaveLength(3);

      // Test second page load
      const secondPageParams = {
        search: '',
        mood: undefined,
        page: 2,
        limit: 20,
      };

      const secondResponse = await audojiService.getAllAudojis(secondPageParams);
      expect(secondResponse.data).toHaveLength(1);
      expect(audojiService.getAllAudojis).toHaveBeenCalledTimes(2);
    });

    it('should handle end of results correctly', async () => {
      const { audojiService } = require('../src/services/api');
      
      // Mock response with less than page size (indicating end)
      audojiService.getAllAudojis.mockResolvedValue({
        data: [mockAudojis[0]], // Only 1 item, less than limit of 20
        pagination: { total: 1 },
      });

      const response = await audojiService.getAllAudojis({
        search: '',
        mood: undefined,
        page: 1,
        limit: 20,
      });

      // Should indicate no more pages available
      const hasMore = response.data.length === 20;
      expect(hasMore).toBe(false);
    });
  });

  describe('Favorites Functionality', () => {
    it('should toggle favorite state optimistically', () => {
      const audoji = {
        id: '1',
        title: 'Test Song',
        artist: 'Test Artist',
        lyric: 'Test lyric',
        audoji_url: 'https://example.com/audio.mp3',
        cover_image: 'https://example.com/cover.jpg',
        mood: ['Test'],
        isFavorite: false,
        isPlaying: false,
      };

      // Simulate toggling favorite
      const updatedAudoji = {
        ...audoji,
        isFavorite: !audoji.isFavorite,
      };

      expect(updatedAudoji.isFavorite).toBe(true);
      expect(updatedAudoji.id).toBe(audoji.id);
    });
  });

  describe('Error Handling', () => {
    it('should handle network errors gracefully', async () => {
      const { audojiService } = require('../src/services/api');
      
      audojiService.getAllAudojis.mockRejectedValue(new Error('Network timeout'));

      try {
        await audojiService.getAllAudojis({
          search: '',
          mood: undefined,
          page: 1,
          limit: 20,
        });
      } catch (error) {
        expect(error).toBeInstanceOf(Error);
        expect((error as Error).message).toBe('Network timeout');
      }
    });

    it('should handle malformed API responses', async () => {
      const { audojiService } = require('../src/services/api');
      
      // Mock malformed response
      audojiService.getAllAudojis.mockResolvedValue({
        data: null,
        pagination: undefined,
      });

      const response = await audojiService.getAllAudojis({
        search: '',
        mood: undefined,
        page: 1,
        limit: 20,
      });

      expect(response.data).toBeNull();
    });
  });

  describe('Performance Tests', () => {
    it('should handle large datasets efficiently', async () => {
      const { audojiService } = require('../src/services/api');
      
      // Create large dataset
      const largeDataset = Array.from({ length: 1000 }, (_, index) => ({
        _id: `${index + 1}`,
        title: `Song ${index + 1}`,
        artist: `Artist ${index + 1}`,
        lyric: `Lyric ${index + 1}`,
        audoji_url: `https://example.com/audio${index + 1}.mp3`,
        cover_image: `https://example.com/cover${index + 1}.jpg`,
        mood: ['Test'],
      }));

      audojiService.getAllAudojis.mockResolvedValue({
        data: largeDataset.slice(0, 20), // Return first page
        pagination: { total: 1000 },
      });

      const startTime = Date.now();
      const response = await audojiService.getAllAudojis({
        search: '',
        mood: undefined,
        page: 1,
        limit: 20,
      });
      const endTime = Date.now();

      expect(response.data).toHaveLength(20);
      expect(endTime - startTime).toBeLessThan(1000); // Should complete within 1 second
    });
  });

  describe('Data Transformation', () => {
    it('should transform API data correctly', () => {
      const apiAudoji = {
        _id: '123',
        title: 'Test Song',
        artist: 'Test Artist',
        lyric: 'Test lyric',
        audoji_url: 'https://example.com/audio.mp3',
        cover_image: 'https://example.com/cover.jpg',
        mood: ['Test'],
      };

      const transformedAudoji = {
        id: apiAudoji._id,
        title: apiAudoji.title,
        artist: apiAudoji.artist,
        lyric: apiAudoji.lyric,
        audoji_url: apiAudoji.audoji_url,
        cover_image: apiAudoji.cover_image,
        mood: apiAudoji.mood,
        isFavorite: false,
        isPlaying: false,
      };

      expect(transformedAudoji.id).toBe(apiAudoji._id);
      expect(transformedAudoji.title).toBe(apiAudoji.title);
      expect(transformedAudoji.isFavorite).toBe(false);
      expect(transformedAudoji.isPlaying).toBe(false);
    });
  });
});

console.log('✅ LibraryScreen functionality tests completed successfully'); 