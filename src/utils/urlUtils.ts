import { CDN_URL } from '../config/environment';

/**
 * Normalizes a URL by prefixing it with the CDN URL if it doesn't already have a domain.
 * If the URL already starts with http:// or https://, it returns the URL as-is.
 * Otherwise, it prefixes the URL with the CDN base URL.
 * 
 * @param url - The URL to normalize (can be a full URL or a relative path)
 * @returns The normalized URL with CDN prefix if needed
 */
export const normalizeUrl = (url: string | null | undefined): string => {
  if (!url || url.trim() === '') {
    return '';
  }

  const trimmedUrl = url.trim();
  
  // If URL already has a protocol (http:// or https://), return as-is
  if (trimmedUrl.startsWith('http://') || trimmedUrl.startsWith('https://')) {
    return trimmedUrl;
  }

  // Remove leading slash from URL if present (CDN_URL already ends without slash)
  const cleanUrl = trimmedUrl.startsWith('/') ? trimmedUrl.substring(1) : trimmedUrl;
  
  // Prefix with CDN URL
  return `${CDN_URL}/${cleanUrl}`;
};

