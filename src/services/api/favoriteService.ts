import apiClient from './client';
import { Audoji } from './audojiService';

export interface Favorite {
  _id: string;
  audoji: Audoji;
  user: string;
  createdAt: string;
  updatedAt: string;
}

class FavoriteService {
  // Add favorite
  async addFavorite(audojiId: string): Promise<Favorite> {
    try {
      const response = await apiClient.post(`/favorite/${audojiId}`);
      return response.data.data;
    } catch (error) {
      throw error;
    }
  }

  // Remove favorite
  async removeFavorite(audojiId: string): Promise<Favorite> {
    try {
      const response = await apiClient.delete(`/favorite/${audojiId}`);
      return response.data.data;
    } catch (error) {
      throw error;
    }
  }

  // Get all user favorites
  async getFavorites(): Promise<Favorite[]> {
    try {
      const response = await apiClient.get('/favorite');
      return response.data.data;
    } catch (error) {
      throw error;
    }
  }
}

export default new FavoriteService();

