import React, { createContext, useContext, useReducer, useCallback, useEffect } from 'react';
import TrackPlayer, { 
  State, 
  Event, 
  Track, 
  useTrackPlayerEvents,
  useProgress,
  usePlaybackState 
} from 'react-native-track-player';

// Types
export interface AudioTrack {
  id: string;
  url: string;
  title: string;
  artist?: string;
  artwork?: string;
  duration?: number;
}

export interface AudioPlayerState {
  currentTrack: AudioTrack | null;
  queue: AudioTrack[];
  isPlaying: boolean;
  isPaused: boolean;
  isLoading: boolean;
  position: number;
  duration: number;
  bufferedPosition: number;
  volume: number;
  repeatMode: 'off' | 'track' | 'queue';
  shuffleMode: boolean;
  error: string | null;
}

// Actions
type AudioPlayerAction =
  | { type: 'SET_CURRENT_TRACK'; payload: AudioTrack | null }
  | { type: 'SET_QUEUE'; payload: AudioTrack[] }
  | { type: 'ADD_TO_QUEUE'; payload: AudioTrack }
  | { type: 'REMOVE_FROM_QUEUE'; payload: string }
  | { type: 'SET_PLAYING'; payload: boolean }
  | { type: 'SET_PAUSED'; payload: boolean }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_POSITION'; payload: number }
  | { type: 'SET_DURATION'; payload: number }
  | { type: 'SET_BUFFERED_POSITION'; payload: number }
  | { type: 'SET_VOLUME'; payload: number }
  | { type: 'SET_REPEAT_MODE'; payload: 'off' | 'track' | 'queue' }
  | { type: 'SET_SHUFFLE_MODE'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'RESET_PLAYER' };

// Initial state
const initialState: AudioPlayerState = {
  currentTrack: null,
  queue: [],
  isPlaying: false,
  isPaused: false,
  isLoading: false,
  position: 0,
  duration: 0,
  bufferedPosition: 0,
  volume: 1,
  repeatMode: 'off',
  shuffleMode: false,
  error: null,
};

// Reducer
const audioPlayerReducer = (state: AudioPlayerState, action: AudioPlayerAction): AudioPlayerState => {
  switch (action.type) {
    case 'SET_CURRENT_TRACK':
      return { ...state, currentTrack: action.payload };
    case 'SET_QUEUE':
      return { ...state, queue: action.payload };
    case 'ADD_TO_QUEUE':
      return { ...state, queue: [...state.queue, action.payload] };
    case 'REMOVE_FROM_QUEUE':
      return { ...state, queue: state.queue.filter(track => track.id !== action.payload) };
    case 'SET_PLAYING':
      return { ...state, isPlaying: action.payload, isPaused: !action.payload };
    case 'SET_PAUSED':
      return { ...state, isPaused: action.payload, isPlaying: !action.payload };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'SET_POSITION':
      return { ...state, position: action.payload };
    case 'SET_DURATION':
      return { ...state, duration: action.payload };
    case 'SET_BUFFERED_POSITION':
      return { ...state, bufferedPosition: action.payload };
    case 'SET_VOLUME':
      return { ...state, volume: action.payload };
    case 'SET_REPEAT_MODE':
      return { ...state, repeatMode: action.payload };
    case 'SET_SHUFFLE_MODE':
      return { ...state, shuffleMode: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'RESET_PLAYER':
      return { ...initialState };
    default:
      return state;
  }
};

// Context
interface AudioPlayerContextType {
  state: AudioPlayerState;
  // Playback controls
  playTrack: (track: AudioTrack) => Promise<void>;
  pauseTrack: () => Promise<void>;
  resumeTrack: () => Promise<void>;
  stopTrack: () => Promise<void>;
  seekTo: (position: number) => Promise<void>;
  skipToNext: () => Promise<void>;
  skipToPrevious: () => Promise<void>;
  // Queue management
  addToQueue: (track: AudioTrack) => Promise<void>;
  removeFromQueue: (trackId: string) => void;
  setQueue: (tracks: AudioTrack[]) => Promise<void>;
  clearQueue: () => Promise<void>;
  // Settings
  setVolume: (volume: number) => Promise<void>;
  setRepeatMode: (mode: 'off' | 'track' | 'queue') => Promise<void>;
  toggleShuffle: () => Promise<void>;
  // Utilities
  isTrackPlaying: (trackId: string) => boolean;
  formatTime: (seconds: number) => string;
}

const AudioPlayerContext = createContext<AudioPlayerContextType | undefined>(undefined);

// Provider component
export const AudioPlayerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(audioPlayerReducer, initialState);
  const playbackState = usePlaybackState();
  const progress = useProgress();

  // Convert AudioTrack to Track Player Track
  const convertToTrackPlayerTrack = (track: AudioTrack): Track => ({
    id: track.id,
    url: track.url,
    title: track.title,
    artist: track.artist || 'Unknown Artist',
    artwork: track.artwork,
    duration: track.duration,
  });

  // Update state based on Track Player events
  useEffect(() => {
    if (playbackState.state === State.Playing) {
      dispatch({ type: 'SET_PLAYING', payload: true });
    } else if (playbackState.state === State.Paused) {
      dispatch({ type: 'SET_PAUSED', payload: true });
    } else if (playbackState.state === State.Stopped) {
      dispatch({ type: 'SET_PLAYING', payload: false });
      dispatch({ type: 'SET_PAUSED', payload: false });
    } else if (playbackState.state === State.Loading || playbackState.state === State.Buffering) {
      dispatch({ type: 'SET_LOADING', payload: true });
    } else {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, [playbackState.state]);

  // Update progress
  useEffect(() => {
    dispatch({ type: 'SET_POSITION', payload: progress.position });
    dispatch({ type: 'SET_DURATION', payload: progress.duration });
    dispatch({ type: 'SET_BUFFERED_POSITION', payload: progress.buffered });
  }, [progress]);

  // Track Player event listeners
  useTrackPlayerEvents([Event.PlaybackError], (event) => {
    if (event.type === Event.PlaybackError) {
      dispatch({ type: 'SET_ERROR', payload: event.message || 'Playback error occurred' });
    }
  });

  // Playback controls
  const playTrack = useCallback(async (track: AudioTrack) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });

      const trackPlayerTrack = convertToTrackPlayerTrack(track);
      
      // Clear queue and add new track
      await TrackPlayer.reset();
      await TrackPlayer.add(trackPlayerTrack);
      await TrackPlayer.play();

      dispatch({ type: 'SET_CURRENT_TRACK', payload: track });
      dispatch({ type: 'SET_LOADING', payload: false });
    } catch (error) {
      console.error('Error playing track:', error);
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to play track' });
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  const pauseTrack = useCallback(async () => {
    try {
      await TrackPlayer.pause();
    } catch (error) {
      console.error('Error pausing track:', error);
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to pause track' });
    }
  }, []);

  const resumeTrack = useCallback(async () => {
    try {
      await TrackPlayer.play();
    } catch (error) {
      console.error('Error resuming track:', error);
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to resume track' });
    }
  }, []);

  const stopTrack = useCallback(async () => {
    try {
      await TrackPlayer.stop();
      dispatch({ type: 'SET_CURRENT_TRACK', payload: null });
    } catch (error) {
      console.error('Error stopping track:', error);
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to stop track' });
    }
  }, []);

  const seekTo = useCallback(async (position: number) => {
    try {
      await TrackPlayer.seekTo(position);
    } catch (error) {
      console.error('Error seeking:', error);
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to seek' });
    }
  }, []);

  const skipToNext = useCallback(async () => {
    try {
      await TrackPlayer.skipToNext();
    } catch (error) {
      console.error('Error skipping to next:', error);
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to skip to next' });
    }
  }, []);

  const skipToPrevious = useCallback(async () => {
    try {
      await TrackPlayer.skipToPrevious();
    } catch (error) {
      console.error('Error skipping to previous:', error);
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to skip to previous' });
    }
  }, []);

  // Queue management
  const addToQueue = useCallback(async (track: AudioTrack) => {
    try {
      const trackPlayerTrack = convertToTrackPlayerTrack(track);
      await TrackPlayer.add(trackPlayerTrack);
      dispatch({ type: 'ADD_TO_QUEUE', payload: track });
    } catch (error) {
      console.error('Error adding to queue:', error);
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to add to queue' });
    }
  }, []);

  const removeFromQueue = useCallback((trackId: string) => {
    dispatch({ type: 'REMOVE_FROM_QUEUE', payload: trackId });
    // Note: TrackPlayer queue management would need additional implementation
  }, []);

  const setQueue = useCallback(async (tracks: AudioTrack[]) => {
    try {
      const trackPlayerTracks = tracks.map(convertToTrackPlayerTrack);
      await TrackPlayer.reset();
      await TrackPlayer.add(trackPlayerTracks);
      dispatch({ type: 'SET_QUEUE', payload: tracks });
    } catch (error) {
      console.error('Error setting queue:', error);
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to set queue' });
    }
  }, []);

  const clearQueue = useCallback(async () => {
    try {
      await TrackPlayer.reset();
      dispatch({ type: 'SET_QUEUE', payload: [] });
      dispatch({ type: 'SET_CURRENT_TRACK', payload: null });
    } catch (error) {
      console.error('Error clearing queue:', error);
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to clear queue' });
    }
  }, []);

  // Settings
  const setVolume = useCallback(async (volume: number) => {
    try {
      await TrackPlayer.setVolume(volume);
      dispatch({ type: 'SET_VOLUME', payload: volume });
    } catch (error) {
      console.error('Error setting volume:', error);
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to set volume' });
    }
  }, []);

  const setRepeatMode = useCallback(async (mode: 'off' | 'track' | 'queue') => {
    try {
      // Convert to TrackPlayer repeat mode
      const trackPlayerMode = mode === 'off' ? 0 : mode === 'track' ? 1 : 2;
      await TrackPlayer.setRepeatMode(trackPlayerMode);
      dispatch({ type: 'SET_REPEAT_MODE', payload: mode });
    } catch (error) {
      console.error('Error setting repeat mode:', error);
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to set repeat mode' });
    }
  }, []);

  const toggleShuffle = useCallback(async () => {
    try {
      const newShuffleMode = !state.shuffleMode;
      // TrackPlayer doesn't have built-in shuffle, would need custom implementation
      dispatch({ type: 'SET_SHUFFLE_MODE', payload: newShuffleMode });
    } catch (error) {
      console.error('Error toggling shuffle:', error);
      dispatch({ type: 'SET_ERROR', payload: error instanceof Error ? error.message : 'Failed to toggle shuffle' });
    }
  }, [state.shuffleMode]);

  // Utilities
  const isTrackPlaying = useCallback((trackId: string) => {
    return state.currentTrack?.id === trackId && state.isPlaying;
  }, [state.currentTrack, state.isPlaying]);

  const formatTime = useCallback((seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }, []);

  const contextValue: AudioPlayerContextType = {
    state,
    playTrack,
    pauseTrack,
    resumeTrack,
    stopTrack,
    seekTo,
    skipToNext,
    skipToPrevious,
    addToQueue,
    removeFromQueue,
    setQueue,
    clearQueue,
    setVolume,
    setRepeatMode,
    toggleShuffle,
    isTrackPlaying,
    formatTime,
  };

  return (
    <AudioPlayerContext.Provider value={contextValue}>
      {children}
    </AudioPlayerContext.Provider>
  );
};

// Hook to use the context
export const useAudioPlayer = () => {
  const context = useContext(AudioPlayerContext);
  if (context === undefined) {
    throw new Error('useAudioPlayer must be used within an AudioPlayerProvider');
  }
  return context;
};

export default AudioPlayerContext; 