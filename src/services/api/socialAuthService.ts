import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';
import apiClient from './client';
import { storeToken, storeRefreshToken } from '../../utils/tokenStorage';
import { AuthResponse } from './authService';

export interface SocialLoginRequest {
  provider: 'google' | 'facebook' | 'apple';
  token: string;
  email?: string;
  name?: string;
  providerId: string;
}

class SocialAuthService {
  async initializeGoogleSignIn() {
    try {
      await GoogleSignin.configure({
        // You'll need to add your Google OAuth client ID here
        webClientId: 'YOUR_GOOGLE_WEB_CLIENT_ID', // From Google Cloud Console
        offlineAccess: true,
        hostedDomain: '',
        forceCodeForRefreshToken: true,
      });
    } catch (error) {
      console.error('Google Sign-In initialization failed:', error);
      throw error;
    }
  }

  async signInWithGoogle(): Promise<AuthResponse> {
    try {
      // Check if device supports Google Play Services
      await GoogleSignin.hasPlayServices();
      
      // Get user info from Google
      const userInfo = await GoogleSignin.signIn();
      
      // Extract the necessary information (using any to bypass typing issues)
      const googleData = userInfo as any;
      
      if (!googleData?.idToken) {
        throw new Error('Failed to get Google ID token');
      }

      // Send the Google token to your backend for verification and user creation/login
      const socialLoginData: SocialLoginRequest = {
        provider: 'google',
        token: googleData.idToken,
        email: googleData.user?.email || '',
        name: googleData.user?.name || googleData.user?.givenName || '',
        providerId: googleData.user?.id || '',
      };

      // Call backend API to handle social login
      const response = await this.socialLogin(socialLoginData);
      return response;
      
    } catch (error: any) {
      if (error.code === statusCodes.SIGN_IN_CANCELLED) {
        throw new Error('Google Sign-In was cancelled');
      } else if (error.code === statusCodes.IN_PROGRESS) {
        throw new Error('Google Sign-In is already in progress');
      } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        throw new Error('Google Play Services not available');
      } else {
        console.error('Google Sign-In error:', error);
        throw new Error('Google Sign-In failed');
      }
    }
  }

  async socialLogin(data: SocialLoginRequest): Promise<AuthResponse> {
    try {
      const response = await apiClient.post('/auth/social-login', data);
      const { user, token, refreshToken } = response.data.data;
      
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

  async signOutFromGoogle(): Promise<void> {
    try {
      await GoogleSignin.signOut();
    } catch (error) {
      console.error('Google Sign-Out error:', error);
    }
  }

  async getCurrentGoogleUser() {
    try {
      const userInfo = await GoogleSignin.signInSilently();
      return userInfo;
    } catch (error) {
      console.log('No current Google user:', error);
      return null;
    }
  }

  // Placeholder for Facebook login (would require react-native-fbsdk-next)
  async signInWithFacebook(): Promise<AuthResponse> {
    throw new Error('Facebook Sign-In not implemented yet');
  }

  // Placeholder for Apple login (would require @invertase/react-native-apple-authentication)
  async signInWithApple(): Promise<AuthResponse> {
    throw new Error('Apple Sign-In not implemented yet');
  }
}

export default new SocialAuthService(); 