import * as Keychain from 'react-native-keychain';
import { Platform } from 'react-native';

const TOKEN_KEY = 'audoji_auth_token';
const REFRESH_TOKEN_KEY = 'audoji_refresh_token';

const IOS_ACCESS_GROUP = 'com.audoji.audoji';
const keychainAccessGroupOptions =
  Platform.OS === 'ios' ? ({ accessGroup: IOS_ACCESS_GROUP } as const) : undefined;

export const storeToken = async (token: string): Promise<void> => {
  if (!token || typeof token !== 'string' || token.trim().length === 0) {
    throw new Error('Cannot store token: token is invalid or empty');
  }
  
  try {
    // Try with accessGroup first (for shared keychain with extension)
    await Keychain.setInternetCredentials(
      TOKEN_KEY,
      TOKEN_KEY,
      token,
      keychainAccessGroupOptions
    );
  } catch (error: any) {
    // If entitlement error, fall back to without accessGroup
    if (error?.message?.includes('entitlement') || error?.code === -34018) {
      console.warn('Keychain Sharing entitlement not available, using default keychain');
      await Keychain.setInternetCredentials(TOKEN_KEY, TOKEN_KEY, token);
    } else {
      console.error('Error storing token:', error);
      throw error;
    }
  }
};

export const getToken = async (): Promise<string | null> => {
  try {
    // Try with accessGroup first (for shared keychain with extension)
    const credentials = await Keychain.getInternetCredentials(
      TOKEN_KEY,
      keychainAccessGroupOptions
    );
    if (credentials && credentials.password) {
      return credentials.password;
    }
    return null;
  } catch (error: any) {
    // If entitlement error, fall back to without accessGroup
    if (error?.message?.includes('entitlement') || error?.code === -34018) {
      try {
        const credentials = await Keychain.getInternetCredentials(TOKEN_KEY);
        if (credentials && credentials.password) {
          return credentials.password;
        }
      } catch (fallbackError) {
        console.error('Error getting token (fallback):', fallbackError);
      }
    } else {
      console.error('Error getting token:', error);
    }
    return null;
  }
};

export const removeToken = async (): Promise<void> => {
  // Clear from shared keychain (overwrite + reset since resetInternetCredentials doesn't support accessGroup)
  try {
    await Keychain.setInternetCredentials(
      TOKEN_KEY,
      TOKEN_KEY,
      '',
      keychainAccessGroupOptions
    );
    await (Keychain.resetInternetCredentials as any)(TOKEN_KEY);
  } catch (e: any) {
    // Continue - token might not exist in shared keychain
  }
  
  // Clear from default keychain
  try {
    await (Keychain.resetInternetCredentials as any)(TOKEN_KEY);
  } catch (e: any) {
    // If reset fails, try overwrite + reset
    if (e?.code !== -25300) {
      try {
        await Keychain.setInternetCredentials(TOKEN_KEY, TOKEN_KEY, '');
        await (Keychain.resetInternetCredentials as any)(TOKEN_KEY);
      } catch {
        // Ignore errors
      }
    }
  }
};

export const storeRefreshToken = async (refreshToken: string): Promise<void> => {
  if (!refreshToken || typeof refreshToken !== 'string' || refreshToken.trim().length === 0) {
    throw new Error('Cannot store refresh token: refresh token is invalid or empty');
  }
  
  try {
    // Try with accessGroup first (for shared keychain with extension)
    await Keychain.setInternetCredentials(
      REFRESH_TOKEN_KEY,
      REFRESH_TOKEN_KEY,
      refreshToken,
      keychainAccessGroupOptions
    );
  } catch (error: any) {
    // If entitlement error, fall back to without accessGroup
    if (error?.message?.includes('entitlement') || error?.code === -34018) {
      console.warn('Keychain Sharing entitlement not available, using default keychain');
      await Keychain.setInternetCredentials(REFRESH_TOKEN_KEY, REFRESH_TOKEN_KEY, refreshToken);
    } else {
      console.error('Error storing refresh token:', error);
      throw error;
    }
  }
};

export const getRefreshToken = async (): Promise<string | null> => {
  try {
    // Try with accessGroup first (for shared keychain with extension)
    const credentials = await Keychain.getInternetCredentials(
      REFRESH_TOKEN_KEY,
      keychainAccessGroupOptions
    );
    if (credentials && credentials.password) {
      return credentials.password;
    }
    return null;
  } catch (error: any) {
    // If entitlement error, fall back to without accessGroup
    if (error?.message?.includes('entitlement') || error?.code === -34018) {
      try {
        const credentials = await Keychain.getInternetCredentials(REFRESH_TOKEN_KEY);
        if (credentials && credentials.password) {
          return credentials.password;
        }
      } catch (fallbackError) {
        console.error('Error getting refresh token (fallback):', fallbackError);
      }
    } else {
      console.error('Error getting refresh token:', error);
    }
    return null;
  }
};

export const removeRefreshToken = async (): Promise<void> => {
  // Clear from shared keychain (overwrite + reset since resetInternetCredentials doesn't support accessGroup)
  try {
    await Keychain.setInternetCredentials(
      REFRESH_TOKEN_KEY,
      REFRESH_TOKEN_KEY,
      '',
      keychainAccessGroupOptions
    );
    await (Keychain.resetInternetCredentials as any)(REFRESH_TOKEN_KEY);
  } catch (e: any) {
    // Continue - token might not exist in shared keychain
  }
  
  // Clear from default keychain
  try {
    await (Keychain.resetInternetCredentials as any)(REFRESH_TOKEN_KEY);
  } catch (e: any) {
    // If reset fails, try overwrite + reset
    if (e?.code !== -25300) {
      try {
        await Keychain.setInternetCredentials(REFRESH_TOKEN_KEY, REFRESH_TOKEN_KEY, '');
        await (Keychain.resetInternetCredentials as any)(REFRESH_TOKEN_KEY);
      } catch {
        // Ignore errors
      }
    }
  }
};

export const clearAllTokens = async (): Promise<void> => {
  try {
    // Clear both tokens
    await Promise.all([
      removeToken(),
      removeRefreshToken(),
    ]);
    
    // Wait for keychain operations to complete, then verify
    await new Promise(resolve => setTimeout(resolve, 100));
    
    const remainingToken = await getToken();
    const remainingRefreshToken = await getRefreshToken();
    
    // If tokens still exist, try force clear once more
    if (remainingToken || remainingRefreshToken) {
      console.warn('⚠️ Tokens still exist, attempting force clear...');
      await Promise.all([
        removeToken(),
        removeRefreshToken(),
      ]);
      
      // Final verification
      const finalToken = await getToken();
      const finalRefresh = await getRefreshToken();
      
      if (finalToken || finalRefresh) {
        throw new Error('Failed to clear tokens after multiple attempts');
      }
    }
  } catch (error) {
    console.error('Error clearing all tokens:', error);
    throw error;
  }
}; 