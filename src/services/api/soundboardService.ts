import apiClient from './client';
import { Audoji } from './audojiService';

export interface Soundboard {
  _id: string;
  title: string;
  audojis: Audoji[];
  owner: string;
  isPublic: boolean;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

class SoundboardService {
  // Get all user's soundboards
  async getUserSoundboards(): Promise<Soundboard[]> {
    try {
      const response = await apiClient.get('/soundboard');
      return response.data.data;
    } catch (error) {
      throw error;
    }
  }
}

export default new SoundboardService();

