import { AppRegistry } from 'react-native';
import { createRoot } from 'react-dom/client';
import App from './App';
import { name as appName } from './app.json';

// Register the app for React Native Web
AppRegistry.registerComponent(appName, () => App);

// Get the root element and render the app
const container = document.getElementById('root');
const root = createRoot(container);

// Render the app using React Native Web
const { getApplication } = AppRegistry;
const { element } = getApplication(appName);

root.render(element); 