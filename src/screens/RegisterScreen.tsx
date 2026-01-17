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
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAuth } from '../contexts/AuthContext';
import { AuthStackParamList } from '../navigation/AuthNavigator';
import GradientButton from '../components/GradientButton';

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
  const [userName, setUserName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation<RegisterScreenNavigationProp>();
  const { register } = useAuth();

  const handleRegister = async () => {
    if (!userName || !email || !password || !confirmPassword) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }

    if (!termsAccepted) {
      Alert.alert('Error', 'Please accept the terms and privacy policy');
      return;
    }

    setLoading(true);
    try {
      await register({ 
        userName, 
        email, 
        password, 
        role: 'user', // Default role
        terms_privacy: termsAccepted 
      });
      // Navigation will be handled by AppNavigator based on auth state
    } catch (error: any) {
      Alert.alert('Registration Failed', error.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const navigateToLogin = () => {
    navigation.navigate('Login');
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
          <View style={styles.content}>
            <View style={styles.logoContainer}>
              <Image source={logoImage} style={styles.logo} resizeMode="contain" />
            </View>

            <View style={styles.card}>
              <TextInput
                style={styles.input}
                placeholder="Username"
                placeholderTextColor={palette.textMuted}
                value={userName}
                onChangeText={setUserName}
                autoCapitalize="none"
                autoCorrect={false}
                selectionColor={palette.primaryEnd}
              />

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

              <TextInput
                style={styles.input}
                placeholder="Password"
                placeholderTextColor={palette.textMuted}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                selectionColor={palette.primaryEnd}
              />

              <TextInput
                style={styles.input}
                placeholder="Confirm Password"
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
                  I accept the Terms of Service and Privacy Policy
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
    backgroundColor: palette.card,
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: palette.border,
    shadowColor: '#000',
    shadowOpacity: 0.32,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 10 },
    elevation: 10,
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
});

export default RegisterScreen; 