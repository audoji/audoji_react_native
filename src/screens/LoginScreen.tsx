import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ImageBackground,
  Image,
  SafeAreaView,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { CommonActions, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAuth } from '../contexts/AuthContext';
import { AuthStackParamList } from '../navigation/AuthNavigator';
import { RootStackParamList } from '../navigation/AppNavigator';
import GradientButton from '../components/GradientButton';
import PasswordInput from '../components/PasswordInput';

type LoginScreenNavigationProp = NativeStackNavigationProp<AuthStackParamList, 'Login'>;

const palette = {
  primaryStart: '#F93E30',
  primaryEnd: '#B748FF',
  surface: 'rgba(255, 255, 255, 0.08)',
  border: 'rgba(255, 255, 255, 0.14)',
  card: 'rgba(22, 22, 24, 0.94)',
  textPrimary: '#F2F2F2',
  textMuted: '#BCBCBC',
};

const backgroundImage = require('../assets/images/LoadScreen-1920px-1.jpg');
const logoImage = require('../assets/images/Audoji-PrimaryLogo-1col-KO200w.png');

const LoginScreen: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation<LoginScreenNavigationProp>();
  const { login } = useAuth();

  const dismissAuthModal = () => {
    // AuthNavigator is presented as a modal route ("Auth") in RootStack (AppNavigator).
    // After successful login, we need to explicitly dismiss that modal.
    const rootNavigation = navigation.getParent<NativeStackNavigationProp<RootStackParamList>>();
    if (rootNavigation?.canGoBack()) {
      rootNavigation.goBack();
      return;
    }

    // Fallback: ensure we're on Main even if the modal stack state is unexpected.
    rootNavigation?.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'Main' }],
      })
    );
  };

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      await login({ email, password });
      dismissAuthModal();
    } catch (error: any) {
      Alert.alert('Login Failed', error.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const navigateToRegister = () => {
    navigation.navigate('Register');
  };

  const navigateToForgotPassword = () => {
    navigation.navigate('ForgotPassword');
  };

  const handleClose = () => {
    // Navigate back to dismiss the modal
    navigation.goBack();
  };

  return (
    <ImageBackground source={backgroundImage} style={styles.background} resizeMode="cover">
      <StatusBar barStyle="light-content" />
      <View style={styles.overlay} />
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          {/* Close button */}
          <TouchableOpacity 
            style={styles.closeButton} 
            onPress={handleClose}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Icon name="close" size={28} color={palette.textPrimary} />
          </TouchableOpacity>
          
          <View style={styles.content}>
            <View style={styles.logoContainer}>
              <Image source={logoImage} style={styles.logo} resizeMode="contain" />
            </View>

            <View style={styles.card}>
              <TextInput
                style={styles.input}
                placeholder="Email"
                placeholderTextColor={palette.textMuted}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                selectionColor={palette.primaryEnd}
              />

              <PasswordInput
                containerStyle={styles.passwordContainer}
                iconColor={palette.textMuted}
                style={styles.input}
                placeholder="Password"
                placeholderTextColor={palette.textMuted}
                value={password}
                onChangeText={setPassword}
                selectionColor={palette.primaryEnd}
              />

              <GradientButton
                title="Sign In"
                onPress={handleLogin}
                loading={loading}
                gradientColors={[palette.primaryStart, palette.primaryEnd]}
              />

              <TouchableOpacity style={styles.linkButton} onPress={navigateToForgotPassword}>
                <Text style={styles.linkText}>Forgot your password?</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.secondaryLinkButton} onPress={navigateToRegister}>
                <Text style={styles.secondaryLinkText}>Don't have an account? Sign up</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(6, 6, 8, 0.55)',
  },
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  logo: {
    height: 54,
    width: 200,
  },
  card: {
    borderRadius: 20,
    padding: 24,
  },
  input: {
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 12,
    padding: 16,
    marginBottom: 14,
    fontSize: 16,
    backgroundColor: palette.surface,
    color: palette.textPrimary,
  },
  passwordContainer: {
    marginBottom: 14,
  },
  linkButton: {
    marginTop: 14,
    alignItems: 'center',
  },
  linkText: {
    color: palette.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  secondaryLinkButton: {
    marginTop: 18,
    alignItems: 'center',
  },
  secondaryLinkText: {
    color: palette.primaryStart,
    fontSize: 14,
    fontWeight: '700',
  },
  closeButton: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 50 : 20,
    right: 20,
    zIndex: 1000,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default LoginScreen; 