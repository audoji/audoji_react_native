# Audoji React Native

This is a React Native application for Audoji - Audio Emoji for Everyone.

## Development

### Mobile Development

For iOS:
```bash
npm run ios
```

For Android:
```bash
npm run android
```

### Web Development 🌐

This project now supports running in web browsers using React Native Web!

To start the web development server:
```bash
npm run web
```

This will start a webpack dev server at `http://localhost:3000`

To build for web production:
```bash
npm run web:build
```

#### Web Features & Limitations

**✅ What works on web:**
- Navigation (custom bottom tabs)
- UI components and styling
- Basic functionality
- Search and filtering
- Category tabs
- Library screen with audoji browsing

**⚠️ Web limitations:**
- Audio recording (mocked for web)
- Audio playback (mocked for web)
- Native device features (camera, microphone)
- Push notifications
- Some React Native-specific animations

#### Web Architecture

The web version uses a simplified navigation system (`WebNavigator`) instead of React Navigation to avoid compatibility issues. This provides:

- Custom bottom tab navigation
- Smooth transitions between screens
- Web-optimized performance
- Consistent styling with the mobile app

#### Troubleshooting

If you encounter issues:

1. **Port already in use**: Kill existing processes with `lsof -ti:3000 | xargs kill -9`
2. **Module resolution errors**: Clear node_modules and reinstall: `rm -rf node_modules && npm install`
3. **Build errors**: Check that all polyfills are properly configured in `src/utils/webPolyfills.js`

### Mock Server

To start the mock API server for development:
```bash
npm run mock-server
```

This will start a mock server at `http://localhost:3001` with sample audoji data.

## Project Structure

```
src/
├── components/          # Reusable UI components
├── screens/            # Screen components
├── navigation/         # Navigation setup (mobile + web)
├── contexts/           # React contexts
├── services/           # API services
├── hooks/              # Custom hooks
├── utils/              # Utility functions
└── config/             # Configuration files
```

## Getting Started

1. Install dependencies: `npm install`
2. For mobile: `npm run ios` or `npm run android`
3. For web: `npm run web`
4. For API testing: `npm run mock-server`

## Technologies Used

- React Native
- React Native Web (for web support)
- TypeScript
- React Navigation (mobile)
- Custom Navigation (web)
- React Native Vector Icons
- Various React Native libraries with web polyfills

# Getting Started

> **Note**: Make sure you have completed the [Set Up Your Environment](https://reactnative.dev/docs/set-up-your-environment) guide before proceeding.

## Step 1: Start Metro

First, you will need to run **Metro**, the JavaScript build tool for React Native.

To start the Metro dev server, run the following command from the root of your React Native project:

```sh
# Using npm
npm start

# OR using Yarn
yarn start
```

## Step 2: Build and run your app

With Metro running, open a new terminal window/pane from the root of your React Native project, and use one of the following commands to build and run your Android or iOS app:

### Android

```sh
# Using npm
npm run android

# OR using Yarn
yarn android
```

### iOS

For iOS, remember to install CocoaPods dependencies (this only needs to be run on first clone or after updating native deps).

The first time you create a new project, run the Ruby bundler to install CocoaPods itself:

```sh
bundle install
```

Then, and every time you update your native dependencies, run:

```sh
bundle exec pod install
```

For more information, please visit [CocoaPods Getting Started guide](https://guides.cocoapods.org/using/getting-started.html).

```sh
# Using npm
npm run ios

# OR using Yarn
yarn ios
```

If everything is set up correctly, you should see your new app running in the Android Emulator, iOS Simulator, or your connected device.

This is one way to run your app — you can also build it directly from Android Studio or Xcode.

## Step 3: Modify your app

Now that you have successfully run the app, let's make changes!

Open `App.tsx` in your text editor of choice and make some changes. When you save, your app will automatically update and reflect these changes — this is powered by [Fast Refresh](https://reactnative.dev/docs/fast-refresh).

When you want to forcefully reload, for example to reset the state of your app, you can perform a full reload:

- **Android**: Press the <kbd>R</kbd> key twice or select **"Reload"** from the **Dev Menu**, accessed via <kbd>Ctrl</kbd> + <kbd>M</kbd> (Windows/Linux) or <kbd>Cmd ⌘</kbd> + <kbd>M</kbd> (macOS).
- **iOS**: Press <kbd>R</kbd> in iOS Simulator.

## Congratulations! :tada:

You've successfully run and modified your React Native App. :partying_face:

### Now what?

- If you want to add this new React Native code to an existing application, check out the [Integration guide](https://reactnative.dev/docs/integration-with-existing-apps).
- If you're curious to learn more about React Native, check out the [docs](https://reactnative.dev/docs/getting-started).

# Troubleshooting

If you're having issues getting the above steps to work, see the [Troubleshooting](https://reactnative.dev/docs/troubleshooting) page.

# Learn More

To learn more about React Native, take a look at the following resources:

- [React Native Website](https://reactnative.dev) - learn more about React Native.
- [Getting Started](https://reactnative.dev/docs/environment-setup) - an **overview** of React Native and how setup your environment.
- [Learn the Basics](https://reactnative.dev/docs/getting-started) - a **guided tour** of the React Native **basics**.
- [Blog](https://reactnative.dev/blog) - read the latest official React Native **Blog** posts.
- [`@facebook/react-native`](https://github.com/facebook/react-native) - the Open Source; GitHub **repository** for React Native.
