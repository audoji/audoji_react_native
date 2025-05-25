import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// API Configuration
const API_BASE_URL = __DEV__ ? 'http://localhost:4000' : 'https://api.audoji.com';

// Create axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Error getting auth token:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid, clear storage and redirect to login
      await AsyncStorage.removeItem('authToken');
      await AsyncStorage.removeItem('user');
      // You might want to emit an event here to trigger logout in your app
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: async (email: string, password: string) => {
    const response = await apiClient.post('/login', { email, password });
    return response.data;
  },

  register: async (userData: {
    userName: string;
    email: string;
    password: string;
    role?: string;
    terms_privacy: boolean;
  }) => {
    const response = await apiClient.post('/register', userData);
    return response.data;
  },

  logout: async () => {
    await AsyncStorage.removeItem('authToken');
    await AsyncStorage.removeItem('user');
  },

  getProfile: async () => {
    const response = await apiClient.get('/profile');
    return response.data;
  },
};

// Audoji API
export const audojiService = {
  getAllAudojis: async (params?: {
    search?: string;
    mood?: string;
    page?: number;
    limit?: number;
  }) => {
    const response = await apiClient.get('/audojis', { params });
    return response.data;
  },

  getAudojiById: async (id: string) => {
    const response = await apiClient.get(`/audojis/${id}`);
    return response.data;
  },

  createAudoji: async (audojiData: {
    title: string;
    artist: string;
    lyric?: string;
    mood?: string;
    audio_file: any; // File or FormData
    cover_image?: any; // File or FormData
  }) => {
    const formData = new FormData();
    
    Object.entries(audojiData).forEach(([key, value]) => {
      if (value !== undefined) {
        formData.append(key, value);
      }
    });

    const response = await apiClient.post('/audojis', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  updateAudoji: async (id: string, audojiData: Partial<{
    title: string;
    artist: string;
    lyric: string;
    mood: string;
  }>) => {
    const response = await apiClient.put(`/audojis/${id}`, audojiData);
    return response.data;
  },

  deleteAudoji: async (id: string) => {
    const response = await apiClient.delete(`/audojis/${id}`);
    return response.data;
  },

  toggleFavorite: async (id: string) => {
    const response = await apiClient.post(`/audojis/${id}/favorite`);
    return response.data;
  },

  getFavorites: async () => {
    const response = await apiClient.get('/audojis/favorites');
    return response.data;
  },
};

// User API
export const userAPI = {
  updateProfile: async (userData: {
    userName?: string;
    email?: string;
    bio?: string;
    avatar?: any; // File or FormData
  }) => {
    const formData = new FormData();
    
    Object.entries(userData).forEach(([key, value]) => {
      if (value !== undefined) {
        formData.append(key, value);
      }
    });

    const response = await apiClient.put('/user/profile', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  changePassword: async (currentPassword: string, newPassword: string) => {
    const response = await apiClient.put('/user/password', {
      currentPassword,
      newPassword,
    });
    return response.data;
  },

  deleteAccount: async () => {
    const response = await apiClient.delete('/user/account');
    return response.data;
  },
};

export default apiClient; 