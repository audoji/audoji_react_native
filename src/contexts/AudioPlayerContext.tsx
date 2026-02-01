import React, { createContext, useContext, useCallback, useState, useEffect } from 'react';
import TrackPlayer, { 
  State, 
  Event, 
  Track, 
  useTrackPlayerEvents,
  useProgress,
  usePlaybackState,
  useActiveTrack,
  RepeatMode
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
  removeFromQueue: (trackId: string) => Promise<void>;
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

// Helper function to convert AudioTrack to TrackPlayer Track
const convertToTrackPlayerTrack = (track: AudioTrack): Track => ({
  id: track.id,
  url: track.url,
  title: track.title,
  artist: track.artist || 'Unknown Artist',
  artwork: track.artwork,
  duration: track.duration,
});

// Helper function to convert TrackPlayer Track to AudioTrack
const convertToAudioTrack = (track: Track | null): AudioTrack | null => {
  if (!track) return null;
  return {
    id: track.id || '',
    url: track.url || '',
    title: track.title || 'Unknown Title',
    artist: track.artist,
    artwork: typeof track.artwork === 'string' ? track.artwork : undefined,
    duration: track.duration,
  };
};

// Provider component
export const AudioPlayerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Use TrackPlayer hooks for reactive state
  // Use 250ms update interval for smoother progress bar updates
  const activeTrack = useActiveTrack();
  const playbackState = usePlaybackState();
  const progress = useProgress(250);
  
  // Local state for additional features
  const [queue, setQueueState] = useState<AudioTrack[]>([]);
  const [volume, setVolumeState] = useState<number>(1);
  const [repeatMode, setRepeatModeState] = useState<'off' | 'track' | 'queue'>('off');
  const [shuffleMode, setShuffleMode] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isTrackEnded, setIsTrackEnded] = useState<boolean>(false);

  // Derive state from TrackPlayer hooks
  const currentTrack = convertToAudioTrack(activeTrack ?? null);
  const isPlaying = playbackState.state === State.Playing;
  const isPaused = playbackState.state === State.Paused;
  const isLoading = playbackState.state === State.Buffering || playbackState.state === State.Connecting;
  
  // Ensure progress reaches 100% when track ends
  // Calculate display position that ensures progress bar reaches end
  const rawPosition = progress.position;
  const rawDuration = progress.duration;
  const bufferedPosition = progress.buffered;
  
  // If track has ended, use duration as position to show 100%
  // Otherwise, if position is very close to duration (within 0.2s), treat it as complete
  let position = rawPosition;
  let duration = rawDuration;
  
  if (duration > 0) {
    // If track has ended (stopped and not playing/paused), show 100%
    if (isTrackEnded) {
      position = duration;
    } 
    // If position is very close to duration (within 0.2 seconds), treat it as complete
    else if (position >= duration - 0.2) {
      position = duration;
    }
  }

  // Sync queue with TrackPlayer
  useEffect(() => {
    const syncQueue = async () => {
      try {
        const trackPlayerQueue = await TrackPlayer.getQueue();
        const audioTracks = trackPlayerQueue
          .map(track => convertToAudioTrack(track ?? null))
          .filter((track): track is AudioTrack => track !== null);
        setQueueState(audioTracks);
      } catch (err) {
        console.error('Error syncing queue:', err);
      }
    };
    
    syncQueue();
  }, [activeTrack]);

  // Detect when track ends to ensure progress bar reaches 100%
  useEffect(() => {
    if (duration > 0 && position >= duration - 0.1 && !isPlaying && !isPaused) {
      setIsTrackEnded(true);
    } else if (isPlaying || isPaused) {
      setIsTrackEnded(false);
    }
  }, [position, duration, isPlaying, isPaused]);

  // Track Player event listeners
  useTrackPlayerEvents(
    [Event.PlaybackError, Event.PlaybackQueueEnded, Event.PlaybackActiveTrackChanged, Event.PlaybackState],
    async (event) => {
      if (event.type === Event.PlaybackError) {
        const errorMessage = (event as any).message || 'Playback error occurred';
        setError(errorMessage);
        console.error('Playback error:', event);
      } else if (event.type === Event.PlaybackQueueEnded) {
        setError(null);
        // When queue ends, ensure progress shows 100%
        setIsTrackEnded(true);
      } else if (event.type === Event.PlaybackActiveTrackChanged) {
        setError(null);
        setIsTrackEnded(false);
        // Sync queue when track changes
        try {
          const trackPlayerQueue = await TrackPlayer.getQueue();
          const audioTracks = trackPlayerQueue
            .map(track => convertToAudioTrack(track ?? null))
            .filter((track): track is AudioTrack => track !== null);
          setQueueState(audioTracks);
        } catch (err) {
          console.error('Error syncing queue on track change:', err);
        }
      } else if (event.type === Event.PlaybackState) {
        // Reset track ended state when playback starts again
        if (playbackState.state === State.Playing) {
          setIsTrackEnded(false);
        } else if (playbackState.state === State.Stopped && !isPlaying && !isPaused) {
          // Track has stopped - ensure progress shows 100%
          setIsTrackEnded(true);
        }
      }
    }
  );

  // Playback controls
  const playTrack = useCallback(async (track: AudioTrack) => {
    try {
      setError(null);

      // If the user tapped the currently loaded track, toggle play/pause or restart if ended
      if (currentTrack?.id === track.id) {
        if (isPlaying) {
          await TrackPlayer.pause();
        } else {
          // Check if track has ended (position is at or near the end)
          const currentPosition = await TrackPlayer.getPosition();
          const currentDuration = await TrackPlayer.getDuration();
          
          // If track has ended (within 0.5 seconds of end), restart from beginning
          if (currentDuration > 0 && currentPosition >= currentDuration - 0.5) {
            await TrackPlayer.seekTo(0);
          }
          await TrackPlayer.play();
        }
        return;
      }

      const trackPlayerTrack = convertToTrackPlayerTrack(track);

      // Switching tracks: clear queue and add new track
      await TrackPlayer.reset();
      await TrackPlayer.add(trackPlayerTrack);
      await TrackPlayer.play();
    } catch (error) {
      console.error('Error playing track:', error);
      setError(error instanceof Error ? error.message : 'Failed to play track');
    }
  }, [currentTrack?.id, isPlaying]);

  const pauseTrack = useCallback(async () => {
    try {
      await TrackPlayer.pause();
    } catch (error) {
      console.error('Error pausing track:', error);
      setError(error instanceof Error ? error.message : 'Failed to pause track');
    }
  }, []);

  const resumeTrack = useCallback(async () => {
    try {
      // Check if track has ended (position is at or near the end)
      const currentPosition = await TrackPlayer.getPosition();
      const currentDuration = await TrackPlayer.getDuration();
      
      // If track has ended (within 0.5 seconds of end), restart from beginning
      if (currentDuration > 0 && currentPosition >= currentDuration - 0.5) {
        await TrackPlayer.seekTo(0);
      }
      await TrackPlayer.play();
    } catch (error) {
      console.error('Error resuming track:', error);
      setError(error instanceof Error ? error.message : 'Failed to resume track');
    }
  }, []);

  const stopTrack = useCallback(async () => {
    try {
      await TrackPlayer.stop();
    } catch (error) {
      console.error('Error stopping track:', error);
      setError(error instanceof Error ? error.message : 'Failed to stop track');
    }
  }, []);

  const seekTo = useCallback(async (position: number) => {
    try {
      await TrackPlayer.seekTo(position);
    } catch (error) {
      console.error('Error seeking:', error);
      setError(error instanceof Error ? error.message : 'Failed to seek');
    }
  }, []);

  const skipToNext = useCallback(async () => {
    try {
      await TrackPlayer.skipToNext();
    } catch (error) {
      console.error('Error skipping to next:', error);
      setError(error instanceof Error ? error.message : 'Failed to skip to next');
    }
  }, []);

  const skipToPrevious = useCallback(async () => {
    try {
      await TrackPlayer.skipToPrevious();
    } catch (error) {
      console.error('Error skipping to previous:', error);
      setError(error instanceof Error ? error.message : 'Failed to skip to previous');
    }
  }, []);

  // Queue management
  const addToQueue = useCallback(async (track: AudioTrack) => {
    try {
      const trackPlayerTrack = convertToTrackPlayerTrack(track);
      await TrackPlayer.add(trackPlayerTrack);
      // Queue will be synced via useEffect
    } catch (error) {
      console.error('Error adding to queue:', error);
      setError(error instanceof Error ? error.message : 'Failed to add to queue');
    }
  }, []);

  const removeFromQueue = useCallback(async (trackId: string) => {
    try {
      const trackPlayerQueue = await TrackPlayer.getQueue();
      const trackIndex = trackPlayerQueue.findIndex(t => t.id === trackId);
      if (trackIndex !== -1) {
        await TrackPlayer.remove(trackIndex);
        // Queue will be synced via useEffect
      }
    } catch (error) {
      console.error('Error removing from queue:', error);
      setError(error instanceof Error ? error.message : 'Failed to remove from queue');
    }
  }, []);

  const setQueue = useCallback(async (tracks: AudioTrack[]) => {
    try {
      const trackPlayerTracks = tracks.map(convertToTrackPlayerTrack);
      await TrackPlayer.reset();
      if (trackPlayerTracks.length > 0) {
        await TrackPlayer.add(trackPlayerTracks);
      }
      // Queue will be synced via useEffect, but update immediately for responsiveness
      setQueueState(tracks);
    } catch (error) {
      console.error('Error setting queue:', error);
      setError(error instanceof Error ? error.message : 'Failed to set queue');
    }
  }, []);

  const clearQueue = useCallback(async () => {
    try {
      await TrackPlayer.reset();
      // Queue will be synced via useEffect
    } catch (error) {
      console.error('Error clearing queue:', error);
      setError(error instanceof Error ? error.message : 'Failed to clear queue');
    }
  }, []);

  // Settings
  const setVolume = useCallback(async (volumeValue: number) => {
    try {
      await TrackPlayer.setVolume(volumeValue);
      setVolumeState(volumeValue);
    } catch (error) {
      console.error('Error setting volume:', error);
      setError(error instanceof Error ? error.message : 'Failed to set volume');
    }
  }, []);

  const setRepeatMode = useCallback(async (mode: 'off' | 'track' | 'queue') => {
    try {
      // Convert to TrackPlayer repeat mode
      const trackPlayerMode = mode === 'off' ? RepeatMode.Off : mode === 'track' ? RepeatMode.Track : RepeatMode.Queue;
      await TrackPlayer.setRepeatMode(trackPlayerMode);
      setRepeatModeState(mode);
    } catch (error) {
      console.error('Error setting repeat mode:', error);
      setError(error instanceof Error ? error.message : 'Failed to set repeat mode');
    }
  }, []);

  const toggleShuffle = useCallback(async () => {
    try {
      const newShuffleMode = !shuffleMode;
      // TrackPlayer doesn't have built-in shuffle, would need custom implementation
      // For now, we just toggle the state
      setShuffleMode(newShuffleMode);
    } catch (error) {
      console.error('Error toggling shuffle:', error);
      setError(error instanceof Error ? error.message : 'Failed to toggle shuffle');
    }
  }, [shuffleMode]);

  // Utilities
  const isTrackPlaying = useCallback((trackId: string) => {
    return currentTrack?.id === trackId && isPlaying;
  }, [currentTrack, isPlaying]);

  const formatTime = useCallback((seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }, []);

  // Construct state object
  const state: AudioPlayerState = {
    currentTrack,
    queue,
    isPlaying,
    isPaused,
    isLoading,
    position,
    duration,
    bufferedPosition,
    volume,
    repeatMode,
    shuffleMode,
    error,
  };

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