import apiClient from './client';

export interface UploadRecordingRequest {
  audioFile: {
    uri: string;
    type: string;
    name: string;
  };
}

export interface UploadRecordingResponse {
  success: boolean;
  data: {
    audioUrl: string;
    transcription: string;
    duration: number;
    fileSize: number;
    format: string;
  };
  message: string;
}

export interface CreateAudojiFromRecordingRequest {
  title: string;
  audioUrl: string;
  transcription: string;
  mood?: string[];
  personal_message?: string;
}

class RecordingService {
  /**
   * Upload audio file to S3 and get transcription from OpenAI
   * Based on PRD: POST /recording/upload - Upload audio, convert to MP3, transcribe with OpenAI
   */
  async uploadRecording(audioFile: UploadRecordingRequest['audioFile']): Promise<UploadRecordingResponse> {
    try {
      const formData = new FormData();
      
      // Append the audio file to FormData
      formData.append('audio', {
        uri: audioFile.uri,
        type: audioFile.type || 'audio/m4a',
        name: audioFile.name || 'recording.m4a',
      } as any);

      const response = await apiClient.post('/recording/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        // Increase timeout for file upload
        timeout: 60000, // 60 seconds
      });

      return response.data;
    } catch (error: any) {
      console.error('Upload recording error:', error);
      
      // Handle specific error cases
      if (error.response?.status === 413) {
        throw new Error('Audio file is too large. Please record a shorter clip.');
      } else if (error.response?.status === 415) {
        throw new Error('Audio format not supported. Please try recording again.');
      } else if (error.code === 'ECONNABORTED') {
        throw new Error('Upload timeout. Please check your connection and try again.');
      }
      
      throw new Error(error.response?.data?.message || 'Failed to upload recording. Please try again.');
    }
  }

  /**
   * Create an Audoji from uploaded recording
   * Based on PRD: POST /audoji - Create new audoji
   */
  async createAudojiFromRecording(data: CreateAudojiFromRecordingRequest): Promise<any> {
    try {
      const audojiData = {
        title: data.title,
        artist: 'User Recording', // Default for user recordings
        cover_image: '', // Will be handled by backend or use default
        audoji_url: data.audioUrl,
        mood: data.mood || ['User Recording'],
        lyric: data.transcription,
        songId: '', // Not applicable for user recordings
        generatedAudojiId: `user_${Date.now()}`, // Generate unique ID
        personal_message: data.personal_message,
      };

      const response = await apiClient.post('/audoji', audojiData);
      return response.data;
    } catch (error: any) {
      console.error('Create audoji error:', error);
      throw new Error(error.response?.data?.message || 'Failed to save audoji. Please try again.');
    }
  }

  /**
   * Get upload progress (if supported by backend)
   */
  async getUploadProgress(uploadId: string): Promise<{ progress: number; status: string }> {
    try {
      const response = await apiClient.get(`/recording/upload/progress/${uploadId}`);
      return response.data;
    } catch (error) {
      console.warn('Failed to get upload progress:', error);
      return { progress: 0, status: 'unknown' };
    }
  }

  /**
   * Cancel ongoing upload (if supported by backend)
   */
  async cancelUpload(uploadId: string): Promise<void> {
    try {
      await apiClient.delete(`/recording/upload/${uploadId}`);
    } catch (error) {
      console.warn('Failed to cancel upload:', error);
    }
  }

  /**
   * Validate audio file before upload
   */
  validateAudioFile(audioFile: UploadRecordingRequest['audioFile']): { isValid: boolean; error?: string } {
    // Check file extension
    const validExtensions = ['.m4a', '.mp3', '.wav', '.aac'];
    const fileExtension = audioFile.name.toLowerCase().substring(audioFile.name.lastIndexOf('.'));
    
    if (!validExtensions.includes(fileExtension)) {
      return {
        isValid: false,
        error: `Unsupported file format. Supported formats: ${validExtensions.join(', ')}`
      };
    }

    // Check file size (assuming we can get it from the URI)
    // Note: In React Native, file size checking might need additional implementation
    // This is a placeholder for future enhancement
    
    return { isValid: true };
  }

  /**
   * Get supported audio formats
   */
  getSupportedFormats(): string[] {
    return ['m4a', 'mp3', 'wav', 'aac'];
  }

  /**
   * Get maximum file size (in bytes)
   */
  getMaxFileSize(): number {
    return 50 * 1024 * 1024; // 50MB
  }
}

export default new RecordingService(); 