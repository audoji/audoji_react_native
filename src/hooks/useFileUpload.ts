import { useState, useCallback } from 'react';
import { recordingService, UploadRecordingResponse } from '../services/api';

export interface UploadState {
  isUploading: boolean;
  progress: number;
  error: string | null;
  uploadedData: UploadRecordingResponse | null;
}

export interface UseFileUploadReturn {
  uploadState: UploadState;
  uploadAudioFile: (audioFile: { uri: string; type: string; name: string }) => Promise<UploadRecordingResponse | null>;
  resetUpload: () => void;
  validateFile: (audioFile: { uri: string; type: string; name: string }) => { isValid: boolean; error?: string };
}

const useFileUpload = (): UseFileUploadReturn => {
  const [uploadState, setUploadState] = useState<UploadState>({
    isUploading: false,
    progress: 0,
    error: null,
    uploadedData: null,
  });

  const resetUpload = useCallback(() => {
    setUploadState({
      isUploading: false,
      progress: 0,
      error: null,
      uploadedData: null,
    });
  }, []);

  const validateFile = useCallback((audioFile: { uri: string; type: string; name: string }) => {
    return recordingService.validateAudioFile(audioFile);
  }, []);

  const uploadAudioFile = useCallback(async (audioFile: { uri: string; type: string; name: string }): Promise<UploadRecordingResponse | null> => {
    // Validate file first
    const validation = validateFile(audioFile);
    if (!validation.isValid) {
      setUploadState(prev => ({
        ...prev,
        error: validation.error || 'Invalid file',
      }));
      return null;
    }

    setUploadState({
      isUploading: true,
      progress: 0,
      error: null,
      uploadedData: null,
    });

    try {
      // Simulate progress updates during upload
      const progressInterval = setInterval(() => {
        setUploadState(prev => {
          if (prev.progress < 90) {
            return { ...prev, progress: prev.progress + 10 };
          }
          return prev;
        });
      }, 500);

      // Use the new transcription endpoint (/audoji/transcribe) via getTranscription().
      // Keep returning UploadRecordingResponse for compatibility with existing callers.
      const transcriptionData = await recordingService.getTranscription(audioFile);
      const response: UploadRecordingResponse = {
        success: true,
        data: {
          audioUrl: transcriptionData.file || '',
          transcription: transcriptionData.transcription,
          duration: 0,
          fileSize: 0,
          format: 'm4a',
        },
        message: 'Recording transcribed successfully',
      };

      // Clear progress interval and set to 100%
      clearInterval(progressInterval);
      
      setUploadState({
        isUploading: false,
        progress: 100,
        error: null,
        uploadedData: response,
      });

      return response;
    } catch (error: any) {
      setUploadState({
        isUploading: false,
        progress: 0,
        error: error.message || 'Upload failed',
        uploadedData: null,
      });
      return null;
    }
  }, [validateFile]);

  return {
    uploadState,
    uploadAudioFile,
    resetUpload,
    validateFile,
  };
};

export default useFileUpload; 