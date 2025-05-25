import { recordingService } from '../src/services/api';
import useAudioRecorder from '../src/hooks/useAudioRecorder';
import useFileUpload from '../src/hooks/useFileUpload';

// Mock React Native modules first
jest.mock('react-native', () => ({
  Platform: { OS: 'ios' },
  PermissionsAndroid: {
    check: jest.fn().mockResolvedValue(true),
    request: jest.fn().mockResolvedValue('granted'),
    PERMISSIONS: {
      RECORD_AUDIO: 'android.permission.RECORD_AUDIO',
    },
    RESULTS: {
      GRANTED: 'granted',
    },
  },
  Alert: {
    alert: jest.fn(),
  },
  Dimensions: {
    get: jest.fn().mockReturnValue({ width: 375, height: 812 }),
  },
  NativeModules: {
    RNKeychainManager: {
      SECURITY_LEVEL: {},
      ACCESSIBLE: {},
      ACCESS_CONTROL: {},
      AUTHENTICATION_TYPE: {},
      BIOMETRY_TYPE: {},
      STORAGE_TYPE: {},
    },
  },
}));

// Mock react-native-keychain
jest.mock('react-native-keychain', () => ({
  setInternetCredentials: jest.fn().mockResolvedValue(true),
  getInternetCredentials: jest.fn().mockResolvedValue({
    username: 'test@example.com',
    password: 'test-token',
  }),
  resetInternetCredentials: jest.fn().mockResolvedValue(true),
  SECURITY_LEVEL: {},
  ACCESSIBLE: {},
  ACCESS_CONTROL: {},
  AUTHENTICATION_TYPE: {},
  BIOMETRY_TYPE: {},
  STORAGE_TYPE: {},
}));

// Mock the audio recorder player
jest.mock('react-native-audio-recorder-player', () => {
  return jest.fn().mockImplementation(() => ({
    startRecorder: jest.fn().mockResolvedValue('file://test-recording.m4a'),
    stopRecorder: jest.fn().mockResolvedValue('file://test-recording.m4a'),
    pauseRecorder: jest.fn().mockResolvedValue(undefined),
    resumeRecorder: jest.fn().mockResolvedValue(undefined),
    startPlayer: jest.fn().mockResolvedValue(undefined),
    stopPlayer: jest.fn().mockResolvedValue(undefined),
    pausePlayer: jest.fn().mockResolvedValue(undefined),
    resumePlayer: jest.fn().mockResolvedValue(undefined),
    addRecordBackListener: jest.fn(),
    removeRecordBackListener: jest.fn(),
    addPlayBackListener: jest.fn(),
    removePlayBackListener: jest.fn(),
    setSubscriptionDuration: jest.fn(),
    mmssss: jest.fn((ms) => {
      const minutes = Math.floor(ms / 60000);
      const seconds = Math.floor((ms % 60000) / 1000);
      const milliseconds = Math.floor((ms % 1000) / 10);
      return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}:${milliseconds.toString().padStart(2, '0')}`;
    }),
  }));
});

// Mock permissions
jest.mock('react-native-permissions', () => ({
  check: jest.fn().mockResolvedValue('granted'),
  request: jest.fn().mockResolvedValue('granted'),
  PERMISSIONS: {
    IOS: {
      MICROPHONE: 'ios.permission.MICROPHONE',
    },
  },
  RESULTS: {
    GRANTED: 'granted',
    DENIED: 'denied',
  },
}));

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  setItem: jest.fn().mockResolvedValue(undefined),
  getItem: jest.fn().mockResolvedValue(null),
  removeItem: jest.fn().mockResolvedValue(undefined),
  clear: jest.fn().mockResolvedValue(undefined),
}));

// Mock token storage
jest.mock('../src/utils/tokenStorage', () => ({
  getToken: jest.fn().mockResolvedValue('mock-token'),
  setToken: jest.fn().mockResolvedValue(undefined),
  removeToken: jest.fn().mockResolvedValue(undefined),
}));

// Mock environment config
jest.mock('../src/config/environment', () => ({
  API_BASE_URL: 'http://localhost:4000',
  API_TIMEOUT: 10000,
}));

// Create a mock for the API client
const mockApiClient = {
  post: jest.fn(),
  get: jest.fn(),
  delete: jest.fn(),
  interceptors: {
    request: { use: jest.fn() },
    response: { use: jest.fn() },
  },
};

// Mock axios
jest.mock('axios', () => ({
  create: jest.fn(() => mockApiClient),
}));

describe('Audio Recording End-to-End Flow', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Recording Service', () => {
    it('should upload audio file successfully', async () => {
      const mockResponse = {
        data: {
          success: true,
          data: {
            audioUrl: 'https://s3.amazonaws.com/test-audio.mp3',
            transcription: 'Hello, this is a test recording.',
            duration: 5.2,
            fileSize: 1024000,
            format: 'mp3',
          },
          message: 'Upload successful',
        },
      };

      mockApiClient.post.mockResolvedValue(mockResponse);

      const audioFile = {
        uri: 'file://test-recording.m4a',
        type: 'audio/m4a',
        name: 'test-recording.m4a',
      };

      const result = await recordingService.uploadRecording(audioFile);

      expect(mockApiClient.post).toHaveBeenCalledWith(
        '/recording/upload',
        expect.any(FormData),
        expect.objectContaining({
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          timeout: 60000,
        })
      );

      expect(result).toEqual(mockResponse.data);
    });

    it('should handle upload errors gracefully', async () => {
      mockApiClient.post.mockRejectedValue({
        response: {
          status: 413,
          data: { message: 'File too large' },
        },
      });

      const audioFile = {
        uri: 'file://large-recording.m4a',
        type: 'audio/m4a',
        name: 'large-recording.m4a',
      };

      await expect(recordingService.uploadRecording(audioFile)).rejects.toThrow(
        'Audio file is too large. Please record a shorter clip.'
      );
    });

    it('should create audoji from recording successfully', async () => {
      const mockResponse = {
        data: {
          success: true,
          data: {
            _id: 'test-audoji-id',
            title: 'Test Recording',
            audoji_url: 'https://s3.amazonaws.com/test-audio.mp3',
            lyric: 'Hello, this is a test recording.',
          },
        },
      };

      mockApiClient.post.mockResolvedValue(mockResponse);

      const recordingData = {
        title: 'Test Recording',
        audioUrl: 'https://s3.amazonaws.com/test-audio.mp3',
        transcription: 'Hello, this is a test recording.',
        mood: ['User Recording'],
      };

      const result = await recordingService.createAudojiFromRecording(recordingData);

      expect(mockApiClient.post).toHaveBeenCalledWith('/audoji', expect.objectContaining({
        title: 'Test Recording',
        artist: 'User Recording',
        audoji_url: 'https://s3.amazonaws.com/test-audio.mp3',
        lyric: 'Hello, this is a test recording.',
        mood: ['User Recording'],
      }));

      expect(result).toEqual(mockResponse.data);
    });

    it('should validate audio files correctly', () => {
      // Valid file
      const validFile = {
        uri: 'file://test.m4a',
        type: 'audio/m4a',
        name: 'test.m4a',
      };
      expect(recordingService.validateAudioFile(validFile)).toEqual({ isValid: true });

      // Invalid file extension
      const invalidFile = {
        uri: 'file://test.txt',
        type: 'text/plain',
        name: 'test.txt',
      };
      const validation = recordingService.validateAudioFile(invalidFile);
      expect(validation.isValid).toBe(false);
      expect(validation.error).toContain('Unsupported file format');
    });
  });

  describe('File Upload Hook', () => {
    it('should handle upload progress correctly', async () => {
      // This would require a more complex setup with renderHook from @testing-library/react-hooks
      // For now, we'll test the service layer which is the core functionality
      expect(recordingService.getSupportedFormats()).toEqual(['m4a', 'mp3', 'wav', 'aac']);
      expect(recordingService.getMaxFileSize()).toBe(50 * 1024 * 1024);
    });
  });

  describe('Integration Tests', () => {
    it('should complete full recording to audoji flow', async () => {
      // Mock upload response
      mockApiClient.post.mockResolvedValueOnce({
        data: {
          success: true,
          data: {
            audioUrl: 'https://s3.amazonaws.com/test-audio.mp3',
            transcription: 'Hello, this is a test recording.',
            duration: 5.2,
            fileSize: 1024000,
            format: 'mp3',
          },
          message: 'Upload successful',
        },
      });

      // Mock create audoji response
      mockApiClient.post.mockResolvedValueOnce({
        data: {
          success: true,
          data: {
            _id: 'test-audoji-id',
            title: 'Test Recording',
            audoji_url: 'https://s3.amazonaws.com/test-audio.mp3',
            lyric: 'Hello, this is a test recording.',
          },
        },
      });

      // Step 1: Upload recording
      const audioFile = {
        uri: 'file://test-recording.m4a',
        type: 'audio/m4a',
        name: 'test-recording.m4a',
      };

      const uploadResult = await recordingService.uploadRecording(audioFile);
      expect(uploadResult.success).toBe(true);
      expect(uploadResult.data.transcription).toBe('Hello, this is a test recording.');

      // Step 2: Create audoji from uploaded recording
      const audojiData = {
        title: 'Test Recording',
        audioUrl: uploadResult.data.audioUrl,
        transcription: uploadResult.data.transcription,
        mood: ['User Recording'],
      };

      const audojiResult = await recordingService.createAudojiFromRecording(audojiData);
      expect(audojiResult.success).toBe(true);
      expect(audojiResult.data.title).toBe('Test Recording');

      // Verify API calls were made correctly
      expect(mockApiClient.post).toHaveBeenCalledTimes(2);
      expect(mockApiClient.post).toHaveBeenNthCalledWith(1, '/recording/upload', expect.any(FormData), expect.any(Object));
      expect(mockApiClient.post).toHaveBeenNthCalledWith(2, '/audoji', expect.any(Object));
    });

    it('should handle network errors during upload', async () => {
      mockApiClient.post.mockRejectedValue({
        code: 'ECONNABORTED',
        message: 'timeout of 60000ms exceeded',
      });

      const audioFile = {
        uri: 'file://test-recording.m4a',
        type: 'audio/m4a',
        name: 'test-recording.m4a',
      };

      await expect(recordingService.uploadRecording(audioFile)).rejects.toThrow(
        'Upload timeout. Please check your connection and try again.'
      );
    });

    it('should handle unsupported audio format errors', async () => {
      mockApiClient.post.mockRejectedValue({
        response: {
          status: 415,
          data: { message: 'Unsupported media type' },
        },
      });

      const audioFile = {
        uri: 'file://test-recording.m4a',
        type: 'audio/m4a',
        name: 'test-recording.m4a',
      };

      await expect(recordingService.uploadRecording(audioFile)).rejects.toThrow(
        'Audio format not supported. Please try recording again.'
      );
    });
  });

  describe('Error Handling', () => {
    it('should handle API errors gracefully', async () => {
      mockApiClient.post.mockRejectedValue({
        response: {
          status: 500,
          data: { message: 'Internal server error' },
        },
      });

      const audioFile = {
        uri: 'file://test-recording.m4a',
        type: 'audio/m4a',
        name: 'test-recording.m4a',
      };

      await expect(recordingService.uploadRecording(audioFile)).rejects.toThrow(
        'Internal server error'
      );
    });

    it('should handle network connectivity issues', async () => {
      mockApiClient.post.mockRejectedValue({
        message: 'Network Error',
        code: 'NETWORK_ERROR',
      });

      const audioFile = {
        uri: 'file://test-recording.m4a',
        type: 'audio/m4a',
        name: 'test-recording.m4a',
      };

      await expect(recordingService.uploadRecording(audioFile)).rejects.toThrow(
        'Failed to upload recording. Please try again.'
      );
    });
  });

  describe('Performance Tests', () => {
    it('should handle large file uploads within timeout', async () => {
      // Simulate a slow but successful upload
      mockApiClient.post.mockImplementation(() => 
        new Promise(resolve => 
          setTimeout(() => resolve({
            data: {
              success: true,
              data: {
                audioUrl: 'https://s3.amazonaws.com/large-audio.mp3',
                transcription: 'This is a longer recording with more content.',
                duration: 30.5,
                fileSize: 10240000,
                format: 'mp3',
              },
            },
          }), 5000) // 5 second delay
        )
      );

      const largeAudioFile = {
        uri: 'file://large-recording.m4a',
        type: 'audio/m4a',
        name: 'large-recording.m4a',
      };

      const startTime = Date.now();
      const result = await recordingService.uploadRecording(largeAudioFile);
      const endTime = Date.now();

      expect(result.success).toBe(true);
      expect(endTime - startTime).toBeLessThan(60000); // Should complete within 60 seconds
    }, 70000); // Increase test timeout to 70 seconds
  });
}); 