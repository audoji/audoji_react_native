import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Switch,
  ImageBackground,
  Image,
  SafeAreaView,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { CommonActions, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAuth } from '../contexts/AuthContext';
import { AuthStackParamList } from '../navigation/AuthNavigator';
import { RootStackParamList } from '../navigation/AppNavigator';
import GradientButton from '../components/GradientButton';
import { RegisterRequest } from '../services/api/authService';

type RegisterScreenNavigationProp = NativeStackNavigationProp<AuthStackParamList, 'Register'>;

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

const RegisterScreen: React.FC = () => {
  const [firstName, setFirstName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation<RegisterScreenNavigationProp>();
  const { register } = useAuth();

  const dismissAuthModal = () => {
    const rootNavigation = navigation.getParent<NativeStackNavigationProp<RootStackParamList>>();
    if (rootNavigation?.canGoBack()) {
      rootNavigation.goBack();
      return;
    }

    rootNavigation?.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'Main' }],
      })
    );
  };

  const handleRegister = async () => {
    // Validate required fields
    if (!firstName || firstName.trim().length < 2) {
      Alert.alert('Error', 'First name is required and must be at least 2 characters');
      return;
    }

    if (!email || !email.trim()) {
      Alert.alert('Error', 'Email is required');
      return;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      Alert.alert('Error', 'Please provide a valid email address');
      return;
    }

    // Password is always required for client role with email
    if (!password) {
      Alert.alert('Error', 'Password is required');
      return;
    }

    if (password.length < 12) {
      Alert.alert('Error', 'Password must be at least 12 characters');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    if (!termsAccepted) {
      Alert.alert('Error', 'Please accept the terms and privacy policy');
      return;
    }

    setLoading(true);
    try {
      const registerData: RegisterRequest = {
        firstName: firstName.trim(),
        email: email.trim(),
        password,
        role: 'client',
        terms_privacy: termsAccepted,
      };

      await register(registerData);
      dismissAuthModal();
    } catch (error: any) {
      Alert.alert('Registration Failed', error.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const navigateToLogin = () => {
    navigation.navigate('Login');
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
          
          <ScrollView
            style={styles.flex}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.content}>
              <View style={styles.logoContainer}>
                <Image source={logoImage} style={styles.logo} resizeMode="contain" />
              </View>

              <View style={styles.card}>
                <TextInput
                  style={styles.input}
                  placeholder="First Name *"
                  placeholderTextColor={palette.textMuted}
                  value={firstName}
                  onChangeText={setFirstName}
                  autoCapitalize="words"
                  autoCorrect={false}
                  selectionColor={palette.primaryEnd}
                />

                <TextInput
                  style={styles.input}
                  placeholder="Email *"
                  placeholderTextColor={palette.textMuted}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  selectionColor={palette.primaryEnd}
                />

                <TextInput
                  style={styles.input}
                  placeholder="Password * (min 12 characters)"
                  placeholderTextColor={palette.textMuted}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  selectionColor={palette.primaryEnd}
                />

                <TextInput
                  style={styles.input}
                  placeholder="Confirm Password *"
                  placeholderTextColor={palette.textMuted}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry
                  selectionColor={palette.primaryEnd}
                />

                <View style={styles.termsContainer}>
                  <Switch
                    value={termsAccepted}
                    onValueChange={setTermsAccepted}
                    trackColor={{ false: 'rgba(255, 255, 255, 0.2)', true: palette.primaryEnd }}
                    thumbColor={termsAccepted ? '#fff' : '#f4f3f4'}
                  />
                  <Text style={styles.termsText}>
                    I accept the Terms of Service and Privacy Policy *
                  </Text>
                </View>

                <GradientButton
                  title="Create Account"
                  onPress={handleRegister}
                  loading={loading}
                  gradientColors={[palette.primaryStart, palette.primaryEnd]}
                />

                <TouchableOpacity style={styles.linkButton} onPress={navigateToLogin}>
                  <Text style={styles.linkText}>Already have an account? Sign in</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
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
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 20,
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
    justifyContent: 'center',
  },
  termsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 8,
  },
  termsText: {
    marginLeft: 12,
    fontSize: 14,
    color: palette.textPrimary,
    flex: 1,
  },
  linkButton: {
    marginTop: 14,
    alignItems: 'center',
  },
  linkText: {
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

export default RegisterScreen; 