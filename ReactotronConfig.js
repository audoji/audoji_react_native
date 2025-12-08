import AsyncStorage from '@react-native-async-storage/async-storage';
import Reactotron from 'reactotron-react-native';

// Dev-only Reactotron setup for debugging
const reactotron = Reactotron.setAsyncStorageHandler(AsyncStorage)
  .configure({
    name: 'Audoji React Native',
  })
  .useReactNative({
    asyncStorage: false, // keep AsyncStorage plugin disabled since we set handler manually
    networking: {
      ignoreUrls: /symbolicate/,
    },
    editor: false,
    errors: { veto: () => false },
    overlay: false,
  })
  .connect();

export default reactotron;

