import TrackPlayer, { Event, RepeatMode } from 'react-native-track-player';

// Track Player service for handling background events
const trackPlayerService = async () => {
  // Remote control events (lock screen, notification controls, etc.)
  TrackPlayer.addEventListener(Event.RemotePlay, async () => {
    try {
      await TrackPlayer.play();
    } catch (error) {
      console.error('Error handling remote play:', error);
    }
  });

  TrackPlayer.addEventListener(Event.RemotePause, async () => {
    try {
      await TrackPlayer.pause();
    } catch (error) {
      console.error('Error handling remote pause:', error);
    }
  });

  TrackPlayer.addEventListener(Event.RemoteStop, async () => {
    try {
      await TrackPlayer.stop();
    } catch (error) {
      console.error('Error handling remote stop:', error);
    }
  });

  TrackPlayer.addEventListener(Event.RemoteNext, async () => {
    try {
      await TrackPlayer.skipToNext();
    } catch (error) {
      console.error('Error handling remote next:', error);
    }
  });

  TrackPlayer.addEventListener(Event.RemotePrevious, async () => {
    try {
      await TrackPlayer.skipToPrevious();
    } catch (error) {
      console.error('Error handling remote previous:', error);
    }
  });

  TrackPlayer.addEventListener(Event.RemoteSeek, async (event: any) => {
    try {
      await TrackPlayer.seekTo(event.position);
    } catch (error) {
      console.error('Error handling remote seek:', error);
    }
  });

  // Handle audio ducking (when other apps interrupt playback)
  TrackPlayer.addEventListener(Event.RemoteDuck, async (event: any) => {
    try {
      if (event.paused) {
        // Another app started playing audio - pause our playback
        await TrackPlayer.pause();
      } else if (event.permanent) {
        // Permanent interruption - stop playback
        await TrackPlayer.stop();
      } else {
        // Temporary interruption ended - resume playback
        await TrackPlayer.play();
      }
    } catch (error) {
      console.error('Error handling remote duck:', error);
    }
  });

  // Playback events
  TrackPlayer.addEventListener(Event.PlaybackQueueEnded, (event: any) => {
    if (event.track) {
      console.log('Playback queue ended');
    }
  });

  TrackPlayer.addEventListener(Event.PlaybackError, (event: any) => {
    // Extract error message for cleaner logging
    const errorData = event?.error;
    const errorMessage = typeof errorData === 'string' 
      ? errorData 
      : errorData?.message || event?.message || 'Unknown playback error';
    
    // Log error details without the full event object to reduce noise
    console.error('Playback error:', errorMessage);
    // Optionally retry playback on error
    // TrackPlayer.retry();
  });

  TrackPlayer.addEventListener(Event.PlaybackActiveTrackChanged, (event: any) => {
    if (event.track) {
      console.log('Active track changed:', event.track.title);
    }
  });
};

// Setup Track Player with capabilities
export const setupTrackPlayer = async () => {
  try {
    await TrackPlayer.setupPlayer({
      maxCacheSize: 1024 * 10, // 10MB cache
    });

    await TrackPlayer.updateOptions({
      capabilities: [
        TrackPlayer.CAPABILITY_PLAY,
        TrackPlayer.CAPABILITY_PAUSE,
        TrackPlayer.CAPABILITY_STOP,
        TrackPlayer.CAPABILITY_SEEK_TO,
        TrackPlayer.CAPABILITY_SKIP_TO_NEXT,
        TrackPlayer.CAPABILITY_SKIP_TO_PREVIOUS,
      ],
      compactCapabilities: [
        TrackPlayer.CAPABILITY_PLAY,
        TrackPlayer.CAPABILITY_PAUSE,
        TrackPlayer.CAPABILITY_SKIP_TO_NEXT,
        TrackPlayer.CAPABILITY_SKIP_TO_PREVIOUS,
      ],
      progressUpdateEventInterval: 1,
    });

    await TrackPlayer.setRepeatMode(RepeatMode.Off);
    
    console.log('Track Player setup completed');
  } catch (error) {
    console.error('Error setting up Track Player:', error);
    throw error;
  }
};

export default trackPlayerService; 