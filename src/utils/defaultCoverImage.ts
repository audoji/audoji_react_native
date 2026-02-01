import { Platform, Image } from 'react-native';

// Import the default cover image
const defaultCoverImage = require('../assets/images/Audoji-PrimaryLogo-1col-KO200w.png');

/**
 * Get default cover image for user recordings
 * Returns a placeholder image that can be used when creating audojis from recordings
 * 
 * Note: In React Native, when using require() for images, the value is a number (resource ID)
 * For FormData, we need to use Image.resolveAssetSource to get the actual URI
 */
export const getDefaultCoverImage = (): { uri: string; type: string; name: string } => {
  // Resolve the asset source to get the actual URI
  const imageSource = Image.resolveAssetSource(defaultCoverImage);
  
  // For iOS, the URI is already a file:// path
  // For Android, we may need to ensure it's a proper file URI
  let imageUri = imageSource.uri;
  
  // Ensure the URI is properly formatted for FormData
  if (Platform.OS === 'android' && !imageUri.startsWith('file://') && !imageUri.startsWith('http')) {
    imageUri = `file://${imageUri}`;
  }
  
  return {
    uri: imageUri,
    type: 'image/png',
    name: 'default-cover.png',
  };
};

