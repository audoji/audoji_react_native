import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { UploadRecordingResponse } from '../services/api';

// Types
export interface AudioRecordingState {
  // Recording state
  isRecording: boolean;
  isPaused: boolean;
  recordTime: string;
  recordSecs: number;
  audioPath: string | null;
  
  // Playback state
  isPlaying: boolean;
  currentPositionSec: number;
  currentDurationSec: number;
  playTime: string;
  duration: string;
  
  // Upload state
  isUploading: boolean;
  uploadProgress: number;
  uploadError: string | null;
  uploadedData: UploadRecordingResponse | null;
  
  // Form state
  title: string;
  transcription: string;
  
  // UI state
  isSaving: boolean;
  saveError: string | null;
  
  // Permission state
  hasPermission: boolean;
}

export type AudioRecordingAction =
  | { type: 'SET_RECORDING'; payload: { isRecording: boolean; isPaused?: boolean } }
  | { type: 'SET_RECORD_TIME'; payload: { recordTime: string; recordSecs: number } }
  | { type: 'SET_AUDIO_PATH'; payload: string | null }
  | { type: 'SET_PLAYING'; payload: boolean }
  | { type: 'SET_PLAYBACK_TIME'; payload: { currentPositionSec: number; currentDurationSec: number; playTime: string; duration: string } }
  | { type: 'SET_UPLOAD_STATE'; payload: { isUploading: boolean; progress?: number; error?: string | null } }
  | { type: 'SET_UPLOADED_DATA'; payload: UploadRecordingResponse | null }
  | { type: 'SET_TITLE'; payload: string }
  | { type: 'SET_TRANSCRIPTION'; payload: string }
  | { type: 'SET_SAVING'; payload: { isSaving: boolean; error?: string | null } }
  | { type: 'SET_PERMISSION'; payload: boolean }
  | { type: 'RESET_RECORDING' }
  | { type: 'RESET_UPLOAD' }
  | { type: 'RESET_FORM' };

// Initial state
const initialState: AudioRecordingState = {
  // Recording state
  isRecording: false,
  isPaused: false,
  recordTime: '00:00:00',
  recordSecs: 0,
  audioPath: null,
  
  // Playback state
  isPlaying: false,
  currentPositionSec: 0,
  currentDurationSec: 0,
  playTime: '00:00:00',
  duration: '00:00:00',
  
  // Upload state
  isUploading: false,
  uploadProgress: 0,
  uploadError: null,
  uploadedData: null,
  
  // Form state
  title: '',
  transcription: '',
  
  // UI state
  isSaving: false,
  saveError: null,
  
  // Permission state
  hasPermission: false,
};

// Reducer
function audioRecordingReducer(state: AudioRecordingState, action: AudioRecordingAction): AudioRecordingState {
  switch (action.type) {
    case 'SET_RECORDING':
      return {
        ...state,
        isRecording: action.payload.isRecording,
        isPaused: action.payload.isPaused ?? state.isPaused,
      };
    
    case 'SET_RECORD_TIME':
      return {
        ...state,
        recordTime: action.payload.recordTime,
        recordSecs: action.payload.recordSecs,
      };
    
    case 'SET_AUDIO_PATH':
      return {
        ...state,
        audioPath: action.payload,
      };
    
    case 'SET_PLAYING':
      return {
        ...state,
        isPlaying: action.payload,
      };
    
    case 'SET_PLAYBACK_TIME':
      return {
        ...state,
        currentPositionSec: action.payload.currentPositionSec,
        currentDurationSec: action.payload.currentDurationSec,
        playTime: action.payload.playTime,
        duration: action.payload.duration,
      };
    
    case 'SET_UPLOAD_STATE':
      return {
        ...state,
        isUploading: action.payload.isUploading,
        uploadProgress: action.payload.progress ?? state.uploadProgress,
        uploadError: action.payload.error !== undefined ? action.payload.error : state.uploadError,
      };
    
    case 'SET_UPLOADED_DATA':
      return {
        ...state,
        uploadedData: action.payload,
        transcription: action.payload?.data?.transcription || state.transcription,
      };
    
    case 'SET_TITLE':
      return {
        ...state,
        title: action.payload,
      };
    
    case 'SET_TRANSCRIPTION':
      return {
        ...state,
        transcription: action.payload,
      };
    
    case 'SET_SAVING':
      return {
        ...state,
        isSaving: action.payload.isSaving,
        saveError: action.payload.error !== undefined ? action.payload.error : state.saveError,
      };
    
    case 'SET_PERMISSION':
      return {
        ...state,
        hasPermission: action.payload,
      };
    
    case 'RESET_RECORDING':
      return {
        ...state,
        isRecording: false,
        isPaused: false,
        recordTime: '00:00:00',
        recordSecs: 0,
        audioPath: null,
        isPlaying: false,
        currentPositionSec: 0,
        currentDurationSec: 0,
        playTime: '00:00:00',
        duration: '00:00:00',
      };
    
    case 'RESET_UPLOAD':
      return {
        ...state,
        isUploading: false,
        uploadProgress: 0,
        uploadError: null,
        uploadedData: null,
      };
    
    case 'RESET_FORM':
      return {
        ...state,
        title: '',
        transcription: '',
        isSaving: false,
        saveError: null,
      };
    
    default:
      return state;
  }
}

// Context
interface AudioRecordingContextType {
  state: AudioRecordingState;
  dispatch: React.Dispatch<AudioRecordingAction>;
  
  // Computed values
  isReadyToSave: boolean;
  playbackProgress: number;
  canRecord: boolean;
  canPlay: boolean;
}

const AudioRecordingContext = createContext<AudioRecordingContextType | undefined>(undefined);

// Provider
interface AudioRecordingProviderProps {
  children: ReactNode;
}

export const AudioRecordingProvider: React.FC<AudioRecordingProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(audioRecordingReducer, initialState);
  
  // Computed values
  const isReadyToSave = Boolean(
    state.uploadedData?.success && 
    state.title.trim() && 
    !state.isSaving && 
    !state.isUploading
  );
  
  const playbackProgress = state.currentDurationSec > 0 
    ? state.currentPositionSec / state.currentDurationSec 
    : 0;
  
  const canRecord = state.hasPermission && !state.isUploading && !state.isSaving;
  
  const canPlay = Boolean(state.audioPath && !state.isRecording && !state.isUploading);
  
  const value: AudioRecordingContextType = {
    state,
    dispatch,
    isReadyToSave,
    playbackProgress,
    canRecord,
    canPlay,
  };
  
  return (
    <AudioRecordingContext.Provider value={value}>
      {children}
    </AudioRecordingContext.Provider>
  );
};

// Hook
export const useAudioRecording = (): AudioRecordingContextType => {
  const context = useContext(AudioRecordingContext);
  if (context === undefined) {
    throw new Error('useAudioRecording must be used within an AudioRecordingProvider');
  }
  return context;
};

// Action creators for convenience
export const audioRecordingActions = {
  setRecording: (isRecording: boolean, isPaused?: boolean): AudioRecordingAction => ({
    type: 'SET_RECORDING',
    payload: { isRecording, isPaused },
  }),
  
  setRecordTime: (recordTime: string, recordSecs: number): AudioRecordingAction => ({
    type: 'SET_RECORD_TIME',
    payload: { recordTime, recordSecs },
  }),
  
  setAudioPath: (audioPath: string | null): AudioRecordingAction => ({
    type: 'SET_AUDIO_PATH',
    payload: audioPath,
  }),
  
  setPlaying: (isPlaying: boolean): AudioRecordingAction => ({
    type: 'SET_PLAYING',
    payload: isPlaying,
  }),
  
  setPlaybackTime: (currentPositionSec: number, currentDurationSec: number, playTime: string, duration: string): AudioRecordingAction => ({
    type: 'SET_PLAYBACK_TIME',
    payload: { currentPositionSec, currentDurationSec, playTime, duration },
  }),
  
  setUploadState: (isUploading: boolean, progress?: number, error?: string | null): AudioRecordingAction => ({
    type: 'SET_UPLOAD_STATE',
    payload: { isUploading, progress, error },
  }),
  
  setUploadedData: (data: UploadRecordingResponse | null): AudioRecordingAction => ({
    type: 'SET_UPLOADED_DATA',
    payload: data,
  }),
  
  setTitle: (title: string): AudioRecordingAction => ({
    type: 'SET_TITLE',
    payload: title,
  }),
  
  setTranscription: (transcription: string): AudioRecordingAction => ({
    type: 'SET_TRANSCRIPTION',
    payload: transcription,
  }),
  
  setSaving: (isSaving: boolean, error?: string | null): AudioRecordingAction => ({
    type: 'SET_SAVING',
    payload: { isSaving, error },
  }),
  
  setPermission: (hasPermission: boolean): AudioRecordingAction => ({
    type: 'SET_PERMISSION',
    payload: hasPermission,
  }),
  
  resetRecording: (): AudioRecordingAction => ({
    type: 'RESET_RECORDING',
  }),
  
  resetUpload: (): AudioRecordingAction => ({
    type: 'RESET_UPLOAD',
  }),
  
  resetForm: (): AudioRecordingAction => ({
    type: 'RESET_FORM',
  }),
}; 