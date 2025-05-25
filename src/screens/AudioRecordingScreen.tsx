import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, TextInput, ScrollView, ActivityIndicator } from 'react-native';
import useAudioRecorder from '../hooks/useAudioRecorder';
import useFileUpload from '../hooks/useFileUpload';
import AudioWaveform from '../components/AudioWaveform';
import { recordingService } from '../services/api';

const AudioRecordingScreen: React.FC = () => {
  const {
    recordingState,
    startRecording,
    stopRecording,
    pauseRecording,
    resumeRecording,
    startPlaying,
    stopPlaying,
    isPermissionGranted,
    requestPermission,
    audioPath,
  } = useAudioRecorder();

  const {
    uploadState,
    uploadAudioFile,
    resetUpload,
  } = useFileUpload();

  const [transcription, setTranscription] = useState('');
  const [title, setTitle] = useState('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isPermissionGranted) {
      requestPermission();
    }
  }, [isPermissionGranted, requestPermission]);

  // Update transcription when upload completes
  useEffect(() => {
    if (uploadState.uploadedData?.data?.transcription) {
      setTranscription(uploadState.uploadedData.data.transcription);
    }
  }, [uploadState.uploadedData]);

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
    
    // Reset upload state when starting new recording
    resetUpload();
    setTranscription('');
    
    await startRecording();
  };

  const handleStopRecording = async () => {
    const result = await stopRecording();
    if (result) {
      // Automatically upload and transcribe the recording
      await handleUploadAndTranscribe(result);
    }
  };

  const handleUploadAndTranscribe = async (audioUri: string) => {
    try {
      const audioFile = {
        uri: audioUri,
        type: 'audio/m4a',
        name: `recording_${Date.now()}.m4a`,
      };

      const response = await uploadAudioFile(audioFile);
      
      if (response?.success) {
        Alert.alert(
          'Recording Processed',
          'Your audio has been uploaded and transcribed successfully!'
        );
      }
    } catch (error: any) {
      Alert.alert(
        'Upload Failed',
        error.message || 'Failed to upload and transcribe audio. Please try again.'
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
    if (!uploadState.uploadedData?.data?.audioUrl) {
      Alert.alert('No Recording', 'Please record and upload audio first.');
      return;
    }

    if (!title.trim()) {
      Alert.alert('Title Required', 'Please enter a title for your audio.');
      return;
    }

    setIsSaving(true);

    try {
      await recordingService.createAudojiFromRecording({
        title: title.trim(),
        audioUrl: uploadState.uploadedData.data.audioUrl,
        transcription: transcription,
        mood: ['User Recording'],
      });

      Alert.alert(
        'Success!',
        'Your Audoji has been saved successfully!',
        [
          {
            text: 'OK',
            onPress: () => {
              // Reset form
              setTitle('');
              setTranscription('');
              resetUpload();
            }
          }
        ]
      );
    } catch (error: any) {
      Alert.alert(
        'Save Failed',
        error.message || 'Failed to save your Audoji. Please try again.'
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

  const getRecordButtonStyle = () => {
    if (recordingState.isRecording) {
      return recordingState.isPaused ? styles.recordButtonPaused : styles.recordButtonActive;
    }
    return styles.recordButtonInactive;
  };

  const getRecordButtonText = () => {
    if (recordingState.isRecording) {
      return recordingState.isPaused ? 'Resume' : 'Stop';
    }
    return 'Start Recording';
  };

  // Calculate playback progress for waveform
  const getPlaybackProgress = (): number => {
    if (recordingState.currentDurationSec > 0) {
      return recordingState.currentPositionSec / recordingState.currentDurationSec;
    }
    return 0;
  };

  const isReadyToSave = uploadState.uploadedData?.success && title.trim() && !isSaving;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>New Audoji</Text>
        <Text style={styles.subtitle}>
          {uploadState.isUploading 
            ? 'Processing audio...' 
            : recordingState.isRecording 
              ? (recordingState.isPaused ? 'Recording paused...' : 'Recording in progress...') 
              : 'Ready to record'}
        </Text>
      </View>

      <View style={styles.recordingArea}>
        <View style={styles.timeDisplay}>
          <Text style={styles.timeText}>
            {formatTime(recordingState.recordTime)}
          </Text>
        </View>

        {/* Upload Progress */}
        {uploadState.isUploading && (
          <View style={styles.uploadProgress}>
            <Text style={styles.uploadText}>Uploading and transcribing...</Text>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${uploadState.progress}%` }]} />
            </View>
            <Text style={styles.progressText}>{uploadState.progress}%</Text>
          </View>
        )}

        {/* Upload Error */}
        {uploadState.error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{uploadState.error}</Text>
            <TouchableOpacity
              style={styles.retryButton}
              onPress={() => audioPath && handleUploadAndTranscribe(audioPath)}
            >
              <Text style={styles.retryButtonText}>Retry Upload</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Waveform Visualization */}
        <View style={styles.waveformContainer}>
          <AudioWaveform
            isRecording={recordingState.isRecording && !recordingState.isPaused}
            isPlaying={isPlaying}
            progress={getPlaybackProgress()}
            height={80}
            activeColor="#6366f1"
            inactiveColor="#d1d5db"
            recordingColor="#ef4444"
          />
        </View>

        <View style={styles.controls}>
          <TouchableOpacity
            style={[styles.recordButton, getRecordButtonStyle()]}
            onPress={recordingState.isRecording ? handleStopRecording : handleStartRecording}
            disabled={uploadState.isUploading}
          >
            <View style={[
              styles.recordButtonInner,
              recordingState.isRecording ? styles.recordButtonInnerActive : styles.recordButtonInnerInactive
            ]} />
          </TouchableOpacity>

          {recordingState.isRecording && (
            <TouchableOpacity
              style={styles.pauseButton}
              onPress={recordingState.isPaused ? resumeRecording : pauseRecording}
            >
              <Text style={styles.pauseButtonText}>
                {recordingState.isPaused ? 'Resume' : 'Pause'}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        <Text style={styles.instruction}>
          {uploadState.isUploading ? 'Processing...' : getRecordButtonText()}
        </Text>

        {audioPath && !uploadState.isUploading && (
          <TouchableOpacity
            style={styles.playButton}
            onPress={handlePlayPause}
          >
            <Text style={styles.playButtonText}>
              {isPlaying ? 'Stop Playback' : 'Play Recording'}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.inputSection}>
        <Text style={styles.inputLabel}>Title</Text>
        <TextInput
          style={styles.titleInput}
          placeholder="Enter a title for your audio..."
          value={title}
          onChangeText={setTitle}
          maxLength={100}
          editable={!uploadState.isUploading && !isSaving}
        />

        <Text style={styles.inputLabel}>Transcription</Text>
        <TextInput
          style={styles.transcriptionInput}
          placeholder={uploadState.isUploading ? "Transcribing audio..." : "Transcription will appear here automatically..."}
          value={transcription}
          onChangeText={setTranscription}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
          editable={!uploadState.isUploading && !isSaving}
        />

        <TouchableOpacity
          style={[styles.saveButton, !isReadyToSave && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={!isReadyToSave}
        >
          {isSaving ? (
            <ActivityIndicator color="#fff" />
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
    backgroundColor: '#fff',
  },
  header: {
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6b7280',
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
    color: '#1f2937',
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
    color: '#6366f1',
    marginBottom: 12,
  },
  progressBar: {
    width: '100%',
    height: 8,
    backgroundColor: '#e5e7eb',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#6366f1',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 14,
    color: '#6b7280',
  },
  errorContainer: {
    alignItems: 'center',
    marginBottom: 30,
    paddingHorizontal: 24,
  },
  errorText: {
    fontSize: 14,
    color: '#ef4444',
    textAlign: 'center',
    marginBottom: 12,
  },
  retryButton: {
    backgroundColor: '#ef4444',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  retryButtonText: {
    color: '#fff',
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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    marginBottom: 20,
  },
  recordButtonActive: {
    backgroundColor: '#ef4444',
  },
  recordButtonPaused: {
    backgroundColor: '#f59e0b',
  },
  recordButtonInactive: {
    backgroundColor: '#6366f1',
  },
  recordButtonInner: {
    borderRadius: 20,
  },
  recordButtonInnerActive: {
    width: 40,
    height: 40,
    backgroundColor: '#fff',
  },
  recordButtonInnerInactive: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#fff',
  },
  pauseButton: {
    backgroundColor: '#f59e0b',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  pauseButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  instruction: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 20,
  },
  playButton: {
    backgroundColor: '#10b981',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  playButtonText: {
    color: '#fff',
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
    color: '#1f2937',
    marginBottom: 8,
    marginTop: 16,
  },
  titleInput: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    backgroundColor: '#f9fafb',
  },
  transcriptionInput: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    backgroundColor: '#f9fafb',
    minHeight: 100,
  },
  saveButton: {
    backgroundColor: '#6366f1',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 24,
  },
  saveButtonDisabled: {
    backgroundColor: '#9ca3af',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});

export default AudioRecordingScreen; 