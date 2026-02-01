import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, TextInput, ScrollView, ActivityIndicator, Platform } from 'react-native';
import { useNavigation, CommonActions } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import useAudioRecorder from '../hooks/useAudioRecorder';
import AudioWaveform from '../components/AudioWaveform';
import { recordingService } from '../services/api';
import { theme } from '../config/theme';
import { normalizeUrl } from '../utils/urlUtils';
import { useAuth } from '../contexts/AuthContext';

const AudioRecordingScreen: React.FC = () => {
  const navigation = useNavigation();
  const { isAuthenticated } = useAuth();
  const {
    recordingState,
    startRecording,
    stopRecording,
    startPlaying,
    stopPlaying,
    isPermissionGranted,
    requestPermission,
    audioPath,
  } = useAudioRecorder();

  const [transcription, setTranscription] = useState('');
  const [title, setTitle] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [processingError, setProcessingError] = useState<string | null>(null);
  const [hasRecording, setHasRecording] = useState(false);

  const handleClose = () => {
    navigation.goBack();
  };

  useEffect(() => {
    if (!isPermissionGranted) {
      requestPermission();
    }
  }, [isPermissionGranted, requestPermission]);

  const handleStartRecording = async () => {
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
    
    // Reset state when starting new recording
    setTranscription('');
    setProcessingError(null);
    setTitle('');
    setHasRecording(false);
    
    await startRecording();
  };

  const handleStopRecording = async () => {
    const result = await stopRecording();
    if (result) {
      setHasRecording(true);
      // Automatically get transcription and create audoji
      await handleProcessRecording(result);
    }
  };

  const handleDeleteRecording = async () => {
    Alert.alert(
      'Delete Recording',
      'Are you sure you want to delete this recording?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await stopPlaying();
            setIsPlaying(false);
            setHasRecording(false);
            setTranscription('');
            setTitle('');
            setProcessingError(null);
          },
        },
      ]
    );
  };

  const handleProcessRecording = async (audioUri: string) => {
    setIsProcessing(true);
    setProcessingError(null);

    try {
      const audioFile = {
        uri: audioUri,
        type: 'audio/m4a',
        name: `recording_${Date.now()}.m4a`,
      };

      // Step 1: Get transcription
      const transcriptionData = await recordingService.getTranscription(audioFile);
      setTranscription(transcriptionData.transcription);

      // Transcription is now available, user can edit title and save
      setIsProcessing(false);
    } catch (error: any) {
      console.error('Process recording error:', error);
      setProcessingError(error.message || 'Failed to process recording. Please try again.');
      setIsProcessing(false);
      Alert.alert(
        'Processing Failed',
        error.message || 'Failed to process recording. Please try again.'
      );
    }
  };

  const handlePlayPause = async () => {
    if (isPlaying) {
      await stopPlaying();
      setIsPlaying(false);
    } else {
      if (audioPath) {
        await startPlaying();
        setIsPlaying(true);
      } else {
        Alert.alert('No Recording', 'Please record audio first.');
      }
    }
  };

  const handleSave = async () => {
    if (!audioPath) {
      Alert.alert('No Recording', 'Please record audio first.');
      return;
    }

    if (!title.trim()) {
      Alert.alert('Title Required', 'Please enter a title for your audoji.');
      return;
    }

    if (!transcription.trim()) {
      Alert.alert('Transcription Required', 'Please wait for transcription to complete or enter it manually.');
      return;
    }

    setIsSaving(true);

    try {
      const audioFile = {
        uri: audioPath,
        type: 'audio/m4a',
        name: `recording_${Date.now()}.m4a`,
      };

      // Create audoji directly using /audoji endpoint with files
      const response = await recordingService.createAudojiFromRecordingFiles({
        title: title.trim(),
        audioFile,
        transcription: transcription.trim(),
        mood: ['User Recording'],
        artist: 'User Recording',
      });

      // Normalize URLs in the response if they exist
      if (response?.data) {
        const responseData = response.data;
        
        // Normalize coverImage if present
        if (responseData.coverImage) {
          responseData.coverImage = normalizeUrl(responseData.coverImage);
        }
        
        // Normalize audojiUrl if present
        if (responseData.audojiUrl) {
          responseData.audojiUrl = normalizeUrl(responseData.audojiUrl);
        }
      }

      Alert.alert(
        'Success!',
        'Your Audoji has been created successfully!',
        [
          {
            text: 'OK',
            onPress: () => {
              // Reset form
              setTitle('');
              setTranscription('');
              setProcessingError(null);
              setHasRecording(false);
              stopPlaying();
              setIsPlaying(false);
            }
          }
        ]
      );
    } catch (error: any) {
      console.error('Save audoji error:', error);
      Alert.alert(
        'Save Failed',
        error.message || 'Failed to create your Audoji. Please try again.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const formatTime = (timeString: string) => {
    // Convert from mm:ss:ms to mm:ss format
    const parts = timeString.split(':');
    if (parts.length >= 2) {
      return `${parts[0]}:${parts[1]}`;
    }
    return timeString;
  };


  // Calculate playback progress for waveform
  const getPlaybackProgress = (): number => {
    if (recordingState.currentDurationSec > 0) {
      return recordingState.currentPositionSec / recordingState.currentDurationSec;
    }
    return 0;
  };

  const isReadyToSave = audioPath && transcription.trim() && title.trim() && !isProcessing && !isSaving;

  const handleNavigateToAuth = (screen: 'Login' | 'Register') => {
    try {
      navigation.dispatch(
        CommonActions.navigate({
          name: 'Auth',
          params: { screen },
        })
      );
    } catch (error) {
      console.error('Error navigating to Auth:', error);
      // Fallback: try getting root navigator
      try {
        const rootNavigation = navigation.getParent()?.getParent();
        if (rootNavigation) {
          (rootNavigation as any).navigate('Auth', { screen });
        }
      } catch (fallbackError) {
        console.error('Fallback navigation also failed:', fallbackError);
      }
    }
  };

  // Show sign-in/sign-up prompt if not authenticated
  if (!isAuthenticated) {
    return (
      <ScrollView style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerTopRow}>
            <Text style={styles.title}>New Audoji</Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={handleClose}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel="Close"
            >
              <Icon name="close" size={24} color={theme.colors.text.primary} />
            </TouchableOpacity>
          </View>
        </View>
        <View style={styles.emptyState}>
          <Icon name="mic-outline" size={64} color={theme.colors.gray[100]} />
          <Text style={styles.emptyTitle}>Sign In Required</Text>
          <Text style={styles.emptySubtitle}>
            Please sign in or create an account to record and save your Audoji
          </Text>
          <View style={styles.authButtonsContainer}>
            <TouchableOpacity
              style={styles.signInButton}
              onPress={() => handleNavigateToAuth('Login')}
            >
              <Text style={styles.signInButtonText}>Sign In</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.signUpButton}
              onPress={() => handleNavigateToAuth('Register')}
            >
              <Text style={styles.signUpButtonText}>Sign Up</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTopRow}>
          <Text style={styles.title}>New Audoji</Text>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={handleClose}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Close"
          >
            <Icon name="close" size={24} color={theme.colors.text.primary} />
          </TouchableOpacity>
        </View>
        <Text style={styles.subtitle}>
          {isProcessing
            ? 'Processing audio and getting transcription...'
            : recordingState.isRecording
              ? 'Recording in progress...'
              : hasRecording
                ? transcription
                  ? 'Ready to save your Audoji'
                  : 'Recording complete'
                : 'Ready to record'}
        </Text>
      </View>

      <View style={styles.recordingArea}>
        <View style={styles.timeDisplay}>
          <Text style={styles.timeText}>
            {formatTime(recordingState.recordTime)}
          </Text>
        </View>

        {/* Processing Indicator */}
        {isProcessing && (
          <View style={styles.uploadProgress}>
            <ActivityIndicator size="large" color={theme.colors.primary[100]} />
            <Text style={styles.uploadText}>Processing audio and getting transcription...</Text>
            <Text style={styles.progressText}>This may take a moment</Text>
          </View>
        )}

        {/* Processing Error */}
        {processingError && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{processingError}</Text>
            <TouchableOpacity
              style={styles.retryButton}
              onPress={() => audioPath && handleProcessRecording(audioPath)}
            >
              <Text style={styles.retryButtonText}>Retry Processing</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Waveform Visualization */}
        <View style={styles.waveformContainer}>
          <AudioWaveform
            isRecording={recordingState.isRecording}
            isPlaying={isPlaying}
            progress={getPlaybackProgress()}
            height={80}
            activeColor={theme.colors.primary[100]}
            inactiveColor={theme.colors.gray[300]}
            recordingColor={theme.colors.primary[50]}
          />
        </View>

        {!hasRecording ? (
          <View style={styles.controls}>
            <TouchableOpacity
              style={[
                styles.recordButton,
                recordingState.isRecording ? styles.recordButtonActive : styles.recordButtonInactive
              ]}
              onPress={recordingState.isRecording ? handleStopRecording : handleStartRecording}
              disabled={isProcessing || isSaving}
            >
              <View style={[
                styles.recordButtonInner,
                recordingState.isRecording ? styles.recordButtonInnerActive : styles.recordButtonInnerInactive
              ]} />
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.playbackControls}>
            <TouchableOpacity
              style={styles.playButton}
              onPress={handlePlayPause}
              disabled={isProcessing || isSaving}
            >
              <Text style={styles.playButtonText}>
                {isPlaying ? 'Stop Playback' : 'Play Recording'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.deleteButton}
              onPress={handleDeleteRecording}
              disabled={isProcessing || isSaving}
            >
              <Text style={styles.deleteButtonText}>Delete Recording</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      <View style={styles.inputSection}>
        <Text style={styles.inputLabel}>Title</Text>
        <TextInput
          style={styles.titleInput}
          placeholder="Enter a title for your audio..."
          placeholderTextColor={theme.colors.text.muted}
          value={title}
          onChangeText={setTitle}
          maxLength={100}
          editable={!isProcessing && !isSaving}
        />

        <Text style={styles.inputLabel}>Transcription</Text>
        <TextInput
          style={styles.transcriptionInput}
          placeholder={isProcessing ? "Transcribing audio..." : transcription ? "Edit transcription if needed..." : "Transcription will appear here automatically..."}
          placeholderTextColor={theme.colors.text.muted}
          value={transcription}
          onChangeText={setTranscription}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
          editable={!isProcessing && !isSaving}
        />

        <TouchableOpacity
          style={[styles.saveButton, !isReadyToSave && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={!isReadyToSave}
        >
          {isSaving ? (
            <ActivityIndicator color={theme.colors.text.primary} />
          ) : (
            <Text style={styles.saveButtonText}>Save Audoji</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
  },
  closeButton: {
    marginLeft: 12,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.background.card,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.background.border,
  },
  header: {
    paddingVertical: 20,
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'ios' ? 60 : 30,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
  },
  subtitle: {
    fontSize: 16,
    color: theme.colors.text.secondary,
    marginTop: 8,
  },
  recordingArea: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  timeDisplay: {
    marginBottom: 30,
  },
  timeText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: theme.colors.text.primary,
    fontFamily: 'monospace',
  },
  uploadProgress: {
    alignItems: 'center',
    marginBottom: 30,
    paddingHorizontal: 24,
    width: '100%',
  },
  uploadText: {
    fontSize: 16,
    color: theme.colors.primary[100],
    marginBottom: 12,
    marginTop: 12,
  },
  progressBar: {
    width: '100%',
    height: 8,
    backgroundColor: theme.colors.background.surface,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: theme.colors.primary[100],
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    color: theme.colors.text.muted,
  },
  errorContainer: {
    alignItems: 'center',
    marginBottom: 30,
    paddingHorizontal: 24,
  },
  errorText: {
    fontSize: 14,
    color: theme.colors.primary[50],
    textAlign: 'center',
    marginBottom: 12,
  },
  retryButton: {
    backgroundColor: theme.colors.primary[50],
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  retryButtonText: {
    color: theme.colors.text.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  waveformContainer: {
    marginBottom: 30,
    paddingHorizontal: 24,
    width: '100%',
  },
  controls: {
    alignItems: 'center',
    marginBottom: 20,
  },
  recordButton: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
    shadowColor: theme.colors.background.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    marginBottom: 20,
  },
  recordButtonActive: {
    backgroundColor: theme.colors.primary[50],
  },
  recordButtonInactive: {
    backgroundColor: theme.colors.primary[100],
  },
  recordButtonInner: {
    borderRadius: 20,
  },
  recordButtonInnerActive: {
    width: 40,
    height: 40,
    backgroundColor: theme.colors.text.primary,
  },
  recordButtonInnerInactive: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: theme.colors.text.primary,
  },
  playbackControls: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
    paddingHorizontal: 24,
    width: '100%',
  },
  playButton: {
    flex: 1,
    backgroundColor: theme.colors.primary[100],
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playButtonText: {
    color: theme.colors.text.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  deleteButton: {
    flex: 1,
    backgroundColor: theme.colors.primary[50],
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteButtonText: {
    color: theme.colors.text.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  inputSection: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 8,
    marginTop: 16,
  },
  titleInput: {
    borderWidth: 1,
    borderColor: theme.colors.background.border,
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    backgroundColor: theme.colors.background.surface,
    color: theme.colors.text.primary,
  },
  transcriptionInput: {
    borderWidth: 1,
    borderColor: theme.colors.background.border,
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    backgroundColor: theme.colors.background.surface,
    color: theme.colors.text.primary,
    minHeight: 100,
  },
  saveButton: {
    backgroundColor: theme.colors.primary[100],
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  saveButtonDisabled: {
    backgroundColor: theme.colors.gray[300],
    opacity: 0.5,
  },
  saveButtonText: {
    color: theme.colors.text.primary,
    fontSize: 18,
    fontWeight: '600',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginTop: 24,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  authButtonsContainer: {
    width: '100%',
    gap: 12,
  },
  signInButton: {
    backgroundColor: theme.colors.primary[100],
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
  },
  signInButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  signUpButton: {
    backgroundColor: theme.colors.background.surface,
    borderWidth: 1,
    borderColor: theme.colors.primary[100],
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
  },
  signUpButtonText: {
    color: theme.colors.primary[100],
    fontSize: 16,
    fontWeight: '600',
  },
});

export default AudioRecordingScreen; 