import apiClient from './client';
import { storeToken, storeRefreshToken, clearAllTokens } from '../../utils/tokenStorage';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  firstName: string;
  lastName?: string;
  email?: string;
  phone_number?: string;
  password?: string;
  role: string;
  year_of_birth?: number;
  terms_privacy: boolean;
}

export interface User {
  id: string;
  userName: string;
  firstName: string;
  lastName: string;
  email: string;
  phone_number?: string;
  year_of_birth?: number;
  role: string;
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  refreshToken?: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  email: string;
  token: string;
  password: string;
}

export interface UpdateProfileRequest {
  userName?: string;
  phone_number?: string;
  year_of_birth?: number;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

class AuthService {
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    try {
      const response = await apiClient.post('/auth/login', credentials);
      const { user, token, refreshToken } = response.data.data;
      
      // Validate token exists before storing
      if (!token) {
        throw new Error('Login successful but no token received from server');
      }
      
      // Store tokens securely
      await storeToken(token);
      if (refreshToken) {
        await storeRefreshToken(refreshToken);
      }
      
      return { user, token, refreshToken };
    } catch (error) {
      throw error;
    }
  }

  async register(userData: RegisterRequest): Promise<AuthResponse> {
    try {
      const response = await apiClient.post('/auth/createUser', userData);
      
      // Log response structure for debugging
      console.log('Registration response:', JSON.stringify(response.data, null, 2));
      
      // Handle different response structures
      const responseData = response.data?.data || response.data;
      const { user, token, refreshToken } = responseData || {};
      
      // If no token in response, user needs to login separately
      // This can happen if the backend createUser endpoint doesn't return tokens
      if (!token) {
        console.warn('No token in registration response, attempting auto-login...');
        
        // Attempt to login automatically if email and password are provided
        if (userData.email && userData.password) {
          try {
            const loginResponse = await this.login({
              email: userData.email,
              password: userData.password,
            });
            return loginResponse;
          } catch (loginError: any) {
            throw new Error(
              'Registration successful, but automatic login failed. Please login manually. ' +
              (loginError.message || '')
            );
          }
        } else {
          throw new Error(
            'Registration successful but no token received. Please login to continue.'
          );
        }
      }
      
      // Validate token exists before storing
      if (!token || typeof token !== 'string') {
        throw new Error('Registration successful but invalid token received from server');
      }
      
      // Store tokens securely
      await storeToken(token);
      if (refreshToken) {
        await storeRefreshToken(refreshToken);
      }
      
      return { user, token, refreshToken };
    } catch (error) {
      throw error;
    }
  }

  async logout(): Promise<void> {
    try {
      // Clear all stored tokens
      await clearAllTokens();
    } catch (error) {
      console.error('Error during logout:', error);
      throw error;
    }
  }

  async getMe(): Promise<User> {
    try {
      const response = await apiClient.get('/auth/getme');
      return response.data.data;
    } catch (error) {
      throw error;
    }
  }

  async forgotPassword(data: ForgotPasswordRequest): Promise<void> {
    try {
      await apiClient.post('/auth/forgotPassword', data);
    } catch (error) {
      throw error;
    }
  }

  async resetPassword(data: ResetPasswordRequest): Promise<void> {
    try {
      await apiClient.patch('/auth/resetPassword', data);
    } catch (error) {
      throw error;
    }
  }

  async updateProfile(data: UpdateProfileRequest): Promise<User> {
    try {
      const response = await apiClient.patch('/auth/updateProfile', data);
      return response.data.data;
    } catch (error) {
      throw error;
    }
  }

  async changePassword(data: ChangePasswordRequest): Promise<void> {
    try {
      await apiClient.patch('/auth/changePassword', data);
    } catch (error) {
      throw error;
    }
  }

  async uploadAvatar(avatarFile: FormData): Promise<User> {
    try {
      const response = await apiClient.post('/auth/upload-avatar', avatarFile, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data.data;
    } catch (error) {
      throw error;
    }
  }

  async deleteAccount(): Promise<void> {
    try {
      await apiClient.delete('/auth/delete-account');
      // Clear tokens after successful account deletion
      await clearAllTokens();
    } catch (error) {
      throw error;
    }
  }

  async resendCode(email: string, type: string = 'password'): Promise<void> {
    try {
      await apiClient.post(`/auth/resendCode?type=${type}`, { email });
    } catch (error) {
      throw error;
    }
  }
}

export default new AuthService(); 