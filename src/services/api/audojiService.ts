import apiClient from './client';

export interface Audoji {
  _id: string;
  title: string;
  artist: string;
  cover_image: string;
  audoji_url: string;
  mood: string[];
  lyric: string;
  songId: string;
  generatedAudojiId: string;
  spotify_url?: string;
  personal_message?: string;
  direct_link?: string;
  link_content?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAudojiRequest {
  title: string;
  artist: string;
  cover_image: string;
  audoji_url: string;
  mood: string[];
  lyric: string;
  songId: string;
  generatedAudojiId: string;
  spotify_url?: string;
  personal_message?: string;
  direct_link?: string;
  link_content?: string;
}

export interface AudojiListResponse {
  data: Audoji[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface GetAudojisParams {
  search?: string;
  userId?: string;
  page?: number;
  limit?: number;
  mood?: string;
}

class AudojiService {
  async getAllAudojis(params: GetAudojisParams = {}): Promise<AudojiListResponse> {
    try {
      const queryParams = new URLSearchParams();
      
      if (params.search) queryParams.append('search', params.search);
      if (params.userId) queryParams.append('userId', params.userId);
      if (params.page) queryParams.append('page', params.page.toString());
      if (params.limit) queryParams.append('limit', params.limit.toString());
      if (params.mood) queryParams.append('mood', params.mood);

      const response = await apiClient.get(`/soundboard/all-audojis?${queryParams.toString()}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async getMyAudojis(params: { search?: string; page?: number; limit?: number } = {}): Promise<AudojiListResponse> {
    try {
      const queryParams = new URLSearchParams();
      
      if (params.search) queryParams.append('search', params.search);
      if (params.page) queryParams.append('page', params.page.toString());
      if (params.limit) queryParams.append('limit', params.limit.toString());

      const response = await apiClient.get(`/soundboard/my-audojis?${queryParams.toString()}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async getAudoji(soundboardId: string): Promise<Audoji> {
    try {
      const response = await apiClient.get(`/soundboard/audoji/${soundboardId}`);
      return response.data.data;
    } catch (error) {
      throw error;
    }
  }

  async createAudoji(audojiData: CreateAudojiRequest): Promise<Audoji> {
    try {
      const response = await apiClient.post('/soundboard/create', audojiData);
      return response.data.data;
    } catch (error) {
      throw error;
    }
  }

  async removeAudoji(soundboardId: string): Promise<void> {
    try {
      await apiClient.delete(`/soundboard/audoji/${soundboardId}`);
    } catch (error) {
      throw error;
    }
  }

  async getCategories(): Promise<string[]> {
    try {
      const response = await apiClient.get('/soundboard/categories');
      return response.data.data;
    } catch (error) {
      throw error;
    }
  }

  // Favorites functionality
  async addToFavorites(userId: string, audojiId: string): Promise<void> {
    try {
      await apiClient.post(`/favorite/${userId}/${audojiId}`);
    } catch (error) {
      throw error;
    }
  }

  async removeFromFavorites(userId: string, audojiId: string): Promise<void> {
    try {
      await apiClient.delete(`/favorite/${userId}/${audojiId}`);
    } catch (error) {
      throw error;
    }
  }

  // Analytics tracking
  async trackListen(userId: string, audojiId: string): Promise<void> {
    try {
      await apiClient.post(`/listen/${userId}/${audojiId}`);
    } catch (error) {
      // Don't throw error for analytics tracking failures
      console.warn('Failed to track listen event:', error);
    }
  }

  async trackShare(userId: string, audojiId: string): Promise<void> {
    try {
      await apiClient.post(`/share/${userId}/${audojiId}`);
    } catch (error) {
      // Don't throw error for analytics tracking failures
      console.warn('Failed to track share event:', error);
    }
  }
}

export default new AudojiService(); 