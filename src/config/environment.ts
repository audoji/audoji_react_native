// Declare __DEV__ global for React Native
declare const __DEV__: boolean;

interface EnvironmentConfig {
  API_BASE_URL: string;
  SITE_URL: string;
  CDN_URL: string;
  API_TIMEOUT: number;
  APP_NAME: string;
  APP_VERSION: string;
  DEBUG_MODE: boolean;
}

// ============================================================
// BUILD TYPE CONFIGURATION
// ============================================================
// Change this value before building for different environments:
// - 'development': Local development with Metro
// - 'staging': TestFlight builds (api-staging.audoji.app)
// - 'production': App Store release (api.audoji.app)
// ============================================================
const BUILD_TYPE = 'production' as 'development' | 'staging' | 'production';

const developmentConfig: EnvironmentConfig = {
  API_BASE_URL: 'http://10.0.0.208:3001/v1',
  SITE_URL: 'http://10.0.0.208:3000',
  CDN_URL: 'https://audojistore-stg.s3.us-east-1.amazonaws.com',
  API_TIMEOUT: 10000,
  APP_NAME: 'Audoji Dev',
  APP_VERSION: '1.0.0-dev',
  DEBUG_MODE: true,
};

const stagingConfig: EnvironmentConfig = {
  API_BASE_URL: 'https://api-staging.audoji.app/v1',
  SITE_URL: 'https://staging.audojiapp.com',
  CDN_URL: 'https://audojistore-stg.s3.us-east-1.amazonaws.com',
  API_TIMEOUT: 15000,
  APP_NAME: 'Audoji Staging',
  APP_VERSION: '1.0.0-staging',
  DEBUG_MODE: true,
};

const productionConfig: EnvironmentConfig = {
  API_BASE_URL: 'https://api.audoji.app/v1',
  SITE_URL: 'https://www.audojiapp.com',
  CDN_URL: 'https://audojistore.s3.us-east-1.amazonaws.com',
  API_TIMEOUT: 15000,
  APP_NAME: 'Audoji',
  APP_VERSION: '1.0.0',
  DEBUG_MODE: false,
};

// Select config based on BUILD_TYPE (in __DEV__ mode, always use development)
const config: EnvironmentConfig = __DEV__
  ? developmentConfig
  : BUILD_TYPE === 'staging'
    ? stagingConfig
    : BUILD_TYPE === 'production'
      ? productionConfig
      : developmentConfig;

// Log environment on startup for debugging
if (config.DEBUG_MODE) {
  console.log('🚀 [Environment] BUILD_TYPE:', BUILD_TYPE);
  console.log('🚀 [Environment] __DEV__:', __DEV__);
  console.log('🚀 [Environment] API_BASE_URL:', config.API_BASE_URL);
  console.log('🚀 [Environment] CDN_URL:', config.CDN_URL);
  console.log('🚀 [Environment] APP_NAME:', config.APP_NAME);
}

export default config;

// Export individual values for convenience
export const {
  API_BASE_URL,
  SITE_URL,
  CDN_URL,
  API_TIMEOUT,
  APP_NAME,
  APP_VERSION,
  DEBUG_MODE,
} = config;
