import * as Keychain from 'react-native-keychain';

const TOKEN_KEY = 'audoji_auth_token';
const REFRESH_TOKEN_KEY = 'audoji_refresh_token';

export const storeToken = async (token: string): Promise<void> => {
  try {
    await Keychain.setInternetCredentials(TOKEN_KEY, TOKEN_KEY, token);
  } catch (error) {
    console.error('Error storing token:', error);
    throw error;
  }
};

export const getToken = async (): Promise<string | null> => {
  try {
    const credentials = await Keychain.getInternetCredentials(TOKEN_KEY);
    if (credentials && credentials.password) {
      return credentials.password;
    }
    return null;
  } catch (error) {
    console.error('Error getting token:', error);
    return null;
  }
};

export const removeToken = async (): Promise<void> => {
  try {
    await Keychain.resetInternetCredentials({ service: TOKEN_KEY });
  } catch (error) {
    console.error('Error removing token:', error);
    throw error;
  }
};

export const storeRefreshToken = async (refreshToken: string): Promise<void> => {
  try {
    await Keychain.setInternetCredentials(REFRESH_TOKEN_KEY, REFRESH_TOKEN_KEY, refreshToken);
  } catch (error) {
    console.error('Error storing refresh token:', error);
    throw error;
  }
};

export const getRefreshToken = async (): Promise<string | null> => {
  try {
    const credentials = await Keychain.getInternetCredentials(REFRESH_TOKEN_KEY);
    if (credentials && credentials.password) {
      return credentials.password;
    }
    return null;
  } catch (error) {
    console.error('Error getting refresh token:', error);
    return null;
  }
};

export const removeRefreshToken = async (): Promise<void> => {
  try {
    await Keychain.resetInternetCredentials({ service: REFRESH_TOKEN_KEY });
  } catch (error) {
    console.error('Error removing refresh token:', error);
    throw error;
  }
};

export const clearAllTokens = async (): Promise<void> => {
  try {
    await Promise.all([
      removeToken(),
      removeRefreshToken(),
    ]);
  } catch (error) {
    console.error('Error clearing all tokens:', error);
    throw error;
  }
}; 