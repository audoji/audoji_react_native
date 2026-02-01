import { useState, useEffect, useRef } from 'react';
import AudioRecorderPlayer, {
  AVEncoderAudioQualityIOSType,
  AVEncodingOption,
  AudioEncoderAndroidType,
  AudioSourceAndroidType,
  OutputFormatAndroidType,
} from 'react-native-audio-recorder-player';
import { Platform, PermissionsAndroid, Alert, Linking } from 'react-native';
import { check, request, PERMISSIONS, RESULTS } from 'react-native-permissions';

export interface RecordingState {
  isRecording: boolean;
  isPaused: boolean;
  recordTime: string;
  recordSecs: number;
  currentPositionSec: number;
  currentDurationSec: number;
  playTime: string;
  duration: string;
}

export interface UseAudioRecorderReturn {
  recordingState: RecordingState;
  startRecording: () => Promise<void>;
  stopRecording: () => Promise<string | undefined>;
  pauseRecording: () => Promise<void>;
  resumeRecording: () => Promise<void>;
  startPlaying: (uri?: string) => Promise<void>;
  stopPlaying: () => Promise<void>;
  pausePlaying: () => Promise<void>;
  resumePlaying: () => Promise<void>;
  isPermissionGranted: boolean;
  requestPermission: () => Promise<boolean>;
  audioPath: string | undefined;
}

const useAudioRecorder = (): UseAudioRecorderReturn => {
  const audioRecorderPlayer = useRef(new AudioRecorderPlayer()).current;
  const [isPermissionGranted, setIsPermissionGranted] = useState(false);
  const [audioPath, setAudioPath] = useState<string | undefined>();
  
  const [recordingState, setRecordingState] = useState<RecordingState>({
    isRecording: false,
    isPaused: false,
    recordTime: '00:00:00',
    recordSecs: 0,
    currentPositionSec: 0,
    currentDurationSec: 0,
    playTime: '00:00:00',
    duration: '00:00:00',
  });

  useEffect(() => {
    checkPermission();
    
    // Set up audio recorder configuration
    audioRecorderPlayer.setSubscriptionDuration(0.1); // Update every 100ms
    
    return () => {
      audioRecorderPlayer.removeRecordBackListener();
      audioRecorderPlayer.removePlayBackListener();
    };
  }, []);

  const checkPermission = async (): Promise<void> => {
    try {
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.check(
          PermissionsAndroid.PERMISSIONS.RECORD_AUDIO
        );
        setIsPermissionGranted(granted);
      } else {
        const result = await check(PERMISSIONS.IOS.MICROPHONE);
        setIsPermissionGranted(result === RESULTS.GRANTED);
      }
    } catch (error) {
      console.error('Permission check error:', error);
      setIsPermissionGranted(false);
    }
  };

  const requestPermission = async (): Promise<boolean> => {
    try {
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
          {
            title: 'Microphone Permission',
            message: 'This app needs access to microphone to record audio clips.',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          }
        );
        const isGranted = granted === PermissionsAndroid.RESULTS.GRANTED;
        setIsPermissionGranted(isGranted);
        return isGranted;
      } else {
        const result = await request(PERMISSIONS.IOS.MICROPHONE);
        const isGranted = result === RESULTS.GRANTED;
        setIsPermissionGranted(isGranted);

        if (!isGranted && (result === RESULTS.BLOCKED || result === RESULTS.UNAVAILABLE)) {
          Alert.alert(
            'Microphone Permission',
            result === RESULTS.UNAVAILABLE
              ? 'Microphone access is not available on this device or is restricted.'
              : 'Microphone access is blocked. Please enable it in Settings.',
            result === RESULTS.BLOCKED
              ? [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Open Settings', onPress: () => Linking.openSettings() },
                ]
              : [{ text: 'OK' }]
          );
        }
        return isGranted;
      }
    } catch (error) {
      console.error('Permission request error:', error);
      setIsPermissionGranted(false);
      return false;
    }
  };

  const startRecording = async (): Promise<void> => {
    if (!isPermissionGranted) {
      const granted = await requestPermission();
      if (!granted) {
        Alert.alert(
          'Permission Required',
          'Microphone permission is required to record audio.'
        );
        return;
      }
    }

    try {
      const audioSet = {
        AudioEncoderAndroid: AudioEncoderAndroidType.AAC,
        AudioSourceAndroid: AudioSourceAndroidType.MIC,
        AVEncoderAudioQualityKeyIOS: AVEncoderAudioQualityIOSType.high,
        AVNumberOfChannelsKeyIOS: 2,
        AVFormatIDKeyIOS: AVEncodingOption.aac,
        OutputFormatAndroid: OutputFormatAndroidType.AAC_ADTS,
      };

      const uri = await audioRecorderPlayer.startRecorder(undefined, audioSet);
      setAudioPath(uri);
      
      audioRecorderPlayer.addRecordBackListener((e) => {
        setRecordingState(prev => ({
          ...prev,
          recordSecs: e.currentPosition,
          recordTime: audioRecorderPlayer.mmssss(Math.floor(e.currentPosition)),
        }));
      });

      setRecordingState(prev => ({
        ...prev,
        isRecording: true,
        isPaused: false,
      }));
    } catch (error) {
      console.error('Start recording error:', error);
      Alert.alert('Recording Error', 'Failed to start recording. Please try again.');
    }
  };

  const stopRecording = async (): Promise<string | undefined> => {
    try {
      const result = await audioRecorderPlayer.stopRecorder();
      audioRecorderPlayer.removeRecordBackListener();
      
      setRecordingState(prev => ({
        ...prev,
        isRecording: false,
        isPaused: false,
        recordTime: '00:00:00',
        recordSecs: 0,
      }));

      return result;
    } catch (error) {
      console.error('Stop recording error:', error);
      Alert.alert('Recording Error', 'Failed to stop recording.');
      return undefined;
    }
  };

  const pauseRecording = async (): Promise<void> => {
    try {
      await audioRecorderPlayer.pauseRecorder();
      setRecordingState(prev => ({
        ...prev,
        isPaused: true,
      }));
    } catch (error) {
      console.error('Pause recording error:', error);
    }
  };

  const resumeRecording = async (): Promise<void> => {
    try {
      await audioRecorderPlayer.resumeRecorder();
      setRecordingState(prev => ({
        ...prev,
        isPaused: false,
      }));
    } catch (error) {
      console.error('Resume recording error:', error);
    }
  };

  const startPlaying = async (uri?: string): Promise<void> => {
    try {
      const playUri = uri || audioPath;
      if (!playUri) {
        Alert.alert('Playback Error', 'No audio file to play.');
        return;
      }

      await audioRecorderPlayer.startPlayer(playUri);
      
      audioRecorderPlayer.addPlayBackListener((e) => {
        setRecordingState(prev => ({
          ...prev,
          currentPositionSec: e.currentPosition,
          currentDurationSec: e.duration,
          playTime: audioRecorderPlayer.mmssss(Math.floor(e.currentPosition)),
          duration: audioRecorderPlayer.mmssss(Math.floor(e.duration)),
        }));
      });
    } catch (error) {
      console.error('Start playing error:', error);
      Alert.alert('Playback Error', 'Failed to start playback.');
    }
  };

  const stopPlaying = async (): Promise<void> => {
    try {
      await audioRecorderPlayer.stopPlayer();
      audioRecorderPlayer.removePlayBackListener();
      
      setRecordingState(prev => ({
        ...prev,
        currentPositionSec: 0,
        currentDurationSec: 0,
        playTime: '00:00:00',
        duration: '00:00:00',
      }));
    } catch (error) {
      console.error('Stop playing error:', error);
    }
  };

  const pausePlaying = async (): Promise<void> => {
    try {
      await audioRecorderPlayer.pausePlayer();
    } catch (error) {
      console.error('Pause playing error:', error);
    }
  };

  const resumePlaying = async (): Promise<void> => {
    try {
      await audioRecorderPlayer.resumePlayer();
    } catch (error) {
      console.error('Resume playing error:', error);
    }
  };

  return {
    recordingState,
    startRecording,
    stopRecording,
    pauseRecording,
    resumeRecording,
    startPlaying,
    stopPlaying,
    pausePlaying,
    resumePlaying,
    isPermissionGranted,
    requestPermission,
    audioPath,
  };
};

export default useAudioRecorder; 