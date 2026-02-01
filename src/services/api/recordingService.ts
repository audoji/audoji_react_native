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

export interface TranscriptionResponse {
  file: string; // S3 URL of converted audio
  transcription: string;
}

export interface CreateAudojiFromRecordingRequest {
  title: string;
  audioUrl: string;
  transcription: string;
  mood?: string[];
  personal_message?: string;
}

export interface CreateAudojiFromRecordingFilesRequest {
  title: string;
  audioFile: {
    uri: string;
    type: string;
    name: string;
  };
  transcription: string;
  mood?: string[];
  artist?: string;
  personalMessage?: string;
  coverImage?: {
    uri: string;
    type: string;
    name: string;
  };
}

class RecordingService {
  /**
   * Upload audio file to get transcription from OpenAI
   * POST /audoji/transcribe - Upload audio and transcribe with OpenAI (no file is stored server-side)
   * This endpoint expects field name 'recording'
   */
  async getTranscription(audioFile: UploadRecordingRequest['audioFile']): Promise<TranscriptionResponse> {
    try {
      const formData = new FormData();
      
      // Backend expects field name 'recording' (see recording.route.js)
      formData.append('recording', {
        uri: audioFile.uri,
        type: audioFile.type || 'audio/mp4', // Backend expects audio/mp4 (m4a)
        name: audioFile.name || 'recording.m4a',
      } as any);

      // Use the new Audoji-scoped transcription endpoint.
      // This endpoint ONLY transcribes and does not upload the file anywhere.
      const response = await apiClient.post('/audoji/transcribe', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        // Increase timeout for file upload and transcription
        timeout: 120000, // 120 seconds (transcription can take time)
      });

      // Backend returns: { transcription: string }
      const responseData = response.data?.data || response.data;
      return {
        // No file is uploaded/stored for this endpoint; keep field for backwards compatibility.
        file: responseData.file || responseData.audioUrl,
        transcription: responseData.transcription || '',
      };
    } catch (error: any) {
      console.error('Get transcription error:', error);
      
      // Handle specific error cases
      if (error.response?.status === 413) {
        throw new Error('Audio file is too large. Please record a shorter clip.');
      } else if (error.response?.status === 415) {
        throw new Error('Audio format not supported. Please try recording again.');
      } else if (error.code === 'ECONNABORTED') {
        throw new Error('Upload timeout. Please check your connection and try again.');
      }
      
      throw new Error(error.response?.data?.message || 'Failed to get transcription. Please try again.');
    }
  }

  /**
   * @deprecated Use getTranscription instead
   * Legacy wrapper maintained for backward compatibility.
   */
  async uploadRecording(audioFile: UploadRecordingRequest['audioFile']): Promise<UploadRecordingResponse> {
    try {
      const transcriptionData = await this.getTranscription(audioFile);
      
      // Map to old response format for backward compatibility
      return {
        success: true,
        data: {
          // /audoji/transcribe does not upload/store the audio anywhere.
          // Keep audioUrl empty to avoid implying persistence.
          audioUrl: transcriptionData.file || '',
          transcription: transcriptionData.transcription,
          duration: 0,
          fileSize: 0,
          format: 'm4a',
        },
        message: 'Recording transcribed successfully',
      };
    } catch (error: any) {
      throw error;
    }
  }

  /**
   * Create an Audoji directly from recording files using /audoji endpoint
   * This method handles the complete flow: audio file + cover image (optional) + metadata
   * Backend requires: audojiUrl (file) + body fields. coverImage is optional.
   */
  async createAudojiFromRecordingFiles(data: CreateAudojiFromRecordingFilesRequest): Promise<any> {
    try {
      const formData = new FormData();

      // Add cover image (optional)
      if (data.coverImage) {
        formData.append('coverImage', {
          uri: data.coverImage.uri,
          type: data.coverImage.type || 'image/png',
          name: data.coverImage.name || 'cover.png',
        } as any);
      }

      // Add audio file (backend expects 'audojiUrl' field name)
      // Note: Backend /audoji endpoint expects audio/wav, but recordings produce audio/m4a
      // We'll try with the original format first. If backend rejects it, we'll need to:
      // 1. Convert M4A to WAV client-side (requires additional library), OR
      // 2. Modify backend to accept M4A/MP3 formats
      // For now, we'll send M4A and handle the error gracefully
      // Our backend /audoji route accepts WAV + common M4A/MP4 mimetypes.
      // React Native recorders frequently produce .m4a but report mimetype as audio/mp4.
      const audioType = data.audioFile.type || 'audio/mp4';
      formData.append('audojiUrl', {
        uri: data.audioFile.uri,
        type: audioType,
        name: data.audioFile.name || 'recording.m4a',
      } as any);

      // Add body fields
      formData.append('title', data.title);
      formData.append('artist', data.artist || 'User Recording');
      formData.append('lyric', data.transcription || '');
      
      const moodArray = data.mood && data.mood.length > 0 ? data.mood : ['User Recording'];
      // Backend accepts either:
      // - an array (multipart can send repeated keys), or
      // - a comma-separated string (which it splits and trims)
      // Use comma-separated string for compatibility.
      formData.append('mood', moodArray.join(','));

      if (data.personalMessage) {
        formData.append('personalMessage', data.personalMessage);
      }

      const response = await apiClient.post('/audoji', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 120000, // 120 seconds for file upload
      });

      return response.data;
    } catch (error: any) {
      console.error('Create audoji from files error:', error);
      
      // Handle specific error cases
      if (error.response?.status === 400) {
        const errorMessage = error.response?.data?.message || '';
        // Check if it's an audio format error
        if (errorMessage.includes('wav') || errorMessage.includes('wave') || errorMessage.includes('format')) {
          throw new Error('Audio format not supported. The backend requires WAV format. Please contact support or try a different recording method.');
        }
        throw new Error(errorMessage || 'Invalid request. Please check your audio format.');
      } else if (error.response?.status === 413) {
        throw new Error('File is too large. Please record a shorter clip.');
      } else if (error.response?.status === 415) {
        throw new Error('Audio format not supported. The backend requires WAV format for audoji creation.');
      }
      
      throw new Error(error.response?.data?.message || 'Failed to create audoji. Please try again.');
    }
  }

  /**
   * @deprecated Use createAudojiFromRecordingFiles instead
   * Create an Audoji from uploaded recording (old method using URL)
   */
  async createAudojiFromRecording(data: CreateAudojiFromRecordingRequest): Promise<any> {
    try {
      const audojiData = {
        title: data.title,
        artist: 'User Recording',
        cover_image: '',
        audoji_url: data.audioUrl,
        mood: data.mood || ['User Recording'],
        lyric: data.transcription,
        songId: '',
        generatedAudojiId: `user_${Date.now()}`,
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
   * @deprecated This was tied to /recording/upload. /audoji/transcribe does not support progress polling.
   */
  async getUploadProgress(uploadId: string): Promise<{ progress: number; status: string }> {
    try {
      throw new Error('Upload progress is not supported for /audoji/transcribe');
    } catch (error) {
      console.warn('Failed to get upload progress:', error);
      return { progress: 0, status: 'unknown' };
    }
  }

  /**
   * @deprecated This was tied to /recording/upload. /audoji/transcribe does not support cancel.
   */
  async cancelUpload(uploadId: string): Promise<void> {
    try {
      throw new Error('Cancel is not supported for /audoji/transcribe');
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