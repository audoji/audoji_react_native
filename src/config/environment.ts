// Declare __DEV__ global for React Native
declare const __DEV__: boolean;

interface EnvironmentConfig {
  API_BASE_URL: string;
  API_TIMEOUT: number;
  APP_NAME: string;
  APP_VERSION: string;
  DEBUG_MODE: boolean;
}

const developmentConfig: EnvironmentConfig = {
  API_BASE_URL: 'http://localhost:3001/v1',  // Correct port for backend
  API_TIMEOUT: 10000,
  APP_NAME: 'Audoji Dev',
  APP_VERSION: '1.0.0-dev',
  DEBUG_MODE: true,
};

const productionConfig: EnvironmentConfig = {
  API_BASE_URL: 'https://audoji.app/v1',
  API_TIMEOUT: 15000,
  APP_NAME: 'Audoji',
  APP_VERSION: '1.0.0',
  DEBUG_MODE: false,
};

// Export the appropriate config based on environment
const config: EnvironmentConfig = __DEV__ ? developmentConfig : productionConfig;

export default config;

// Export individual values for convenience
export const {
  API_BASE_URL,
  API_TIMEOUT,
  APP_NAME,
  APP_VERSION,
  DEBUG_MODE,
} = config; 