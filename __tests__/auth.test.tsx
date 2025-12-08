import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { Alert, View, Text, TouchableOpacity } from 'react-native';
import authService from '../src/services/api/authService';
import socialAuthService from '../src/services/api/socialAuthService';
import { AuthProvider, useAuth } from '../src/contexts/AuthContext';
import LoginScreen from '../src/screens/LoginScreen';
import RegisterScreen from '../src/screens/RegisterScreen';
import ForgotPasswordScreen from '../src/screens/ForgotPasswordScreen';
import ResetPasswordScreen from '../src/screens/ResetPasswordScreen';

// Mock the services
jest.mock('../src/services/api/authService');
jest.mock('../src/services/api/socialAuthService');
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    navigate: jest.fn(),
  }),
  useRoute: () => ({
    params: { email: 'test@example.com' },
  }),
}));

// Mock Alert
jest.spyOn(Alert, 'alert');

const mockedAuthService = authService as jest.Mocked<typeof authService>;
const mockedSocialAuthService = socialAuthService as jest.Mocked<typeof socialAuthService>;

describe('Authentication Flows', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Login Flow', () => {
    it('should handle successful login', async () => {
      const mockUser = {
        id: '1',
        userName: 'testuser',
        email: 'test@example.com',
        role: 'user',
        createdAt: '2023-01-01',
        updatedAt: '2023-01-01',
      };

      mockedAuthService.login.mockResolvedValue({
        user: mockUser,
        token: 'mock-token',
        refreshToken: 'mock-refresh-token',
      });

      const { getByPlaceholderText, getByText } = render(
        <AuthProvider>
          <LoginScreen />
        </AuthProvider>
      );

      const emailInput = getByPlaceholderText('Email');
      const passwordInput = getByPlaceholderText('Password');
      const loginButton = getByText('Sign In');

      fireEvent.changeText(emailInput, 'test@example.com');
      fireEvent.changeText(passwordInput, 'password123');
      fireEvent.press(loginButton);

      await waitFor(() => {
        expect(mockedAuthService.login).toHaveBeenCalledWith({
          email: 'test@example.com',
          password: 'password123',
        });
      });
    });

    it('should handle login validation errors', async () => {
      const { getByText } = render(
        <AuthProvider>
          <LoginScreen />
        </AuthProvider>
      );

      const loginButton = getByText('Sign In');
      fireEvent.press(loginButton);

      expect(Alert.alert).toHaveBeenCalledWith('Error', 'Please fill in all fields');
    });

    it('should handle login API errors', async () => {
      mockedAuthService.login.mockRejectedValue(new Error('Invalid credentials'));

      const { getByPlaceholderText, getByText } = render(
        <AuthProvider>
          <LoginScreen />
        </AuthProvider>
      );

      const emailInput = getByPlaceholderText('Email');
      const passwordInput = getByPlaceholderText('Password');
      const loginButton = getByText('Sign In');

      fireEvent.changeText(emailInput, 'test@example.com');
      fireEvent.changeText(passwordInput, 'wrongpassword');
      fireEvent.press(loginButton);

      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith('Login Failed', 'Invalid credentials');
      });
    });
  });

  describe('Registration Flow', () => {
    it('should handle successful registration', async () => {
      const mockUser = {
        id: '1',
        userName: 'newuser',
        email: 'new@example.com',
        role: 'user',
        createdAt: '2023-01-01',
        updatedAt: '2023-01-01',
      };

      mockedAuthService.register.mockResolvedValue({
        user: mockUser,
        token: 'mock-token',
        refreshToken: 'mock-refresh-token',
      });

      const { getByPlaceholderText, getByText } = render(
        <AuthProvider>
          <RegisterScreen />
        </AuthProvider>
      );

      const usernameInput = getByPlaceholderText('Username');
      const emailInput = getByPlaceholderText('Email');
      const passwordInput = getByPlaceholderText('Password');
      const confirmPasswordInput = getByPlaceholderText('Confirm Password');
      const termsSwitch = getByText('I accept the Terms of Service and Privacy Policy');
      const registerButton = getByText('Create Account');

      fireEvent.changeText(usernameInput, 'newuser');
      fireEvent.changeText(emailInput, 'new@example.com');
      fireEvent.changeText(passwordInput, 'password123');
      fireEvent.changeText(confirmPasswordInput, 'password123');
      fireEvent.press(termsSwitch);
      fireEvent.press(registerButton);

      await waitFor(() => {
        expect(mockedAuthService.register).toHaveBeenCalledWith({
          userName: 'newuser',
          email: 'new@example.com',
          password: 'password123',
          role: 'user',
          terms_privacy: true,
        });
      });
    });

    it('should validate password confirmation', async () => {
      const { getByPlaceholderText, getByText } = render(
        <AuthProvider>
          <RegisterScreen />
        </AuthProvider>
      );

      const usernameInput = getByPlaceholderText('Username');
      const emailInput = getByPlaceholderText('Email');
      const passwordInput = getByPlaceholderText('Password');
      const confirmPasswordInput = getByPlaceholderText('Confirm Password');
      const registerButton = getByText('Create Account');

      fireEvent.changeText(usernameInput, 'newuser');
      fireEvent.changeText(emailInput, 'new@example.com');
      fireEvent.changeText(passwordInput, 'password123');
      fireEvent.changeText(confirmPasswordInput, 'differentpassword');
      fireEvent.press(registerButton);

      expect(Alert.alert).toHaveBeenCalledWith('Error', 'Passwords do not match');
    });

    it('should validate password length', async () => {
      const { getByPlaceholderText, getByText } = render(
        <AuthProvider>
          <RegisterScreen />
        </AuthProvider>
      );

      const usernameInput = getByPlaceholderText('Username');
      const emailInput = getByPlaceholderText('Email');
      const passwordInput = getByPlaceholderText('Password');
      const confirmPasswordInput = getByPlaceholderText('Confirm Password');
      const registerButton = getByText('Create Account');

      fireEvent.changeText(usernameInput, 'newuser');
      fireEvent.changeText(emailInput, 'new@example.com');
      fireEvent.changeText(passwordInput, '123');
      fireEvent.changeText(confirmPasswordInput, '123');
      fireEvent.press(registerButton);

      expect(Alert.alert).toHaveBeenCalledWith('Error', 'Password must be at least 6 characters');
    });
  });

  describe('Password Reset Flow', () => {
    it('should handle forgot password request', async () => {
      mockedAuthService.forgotPassword.mockResolvedValue();

      const { getByPlaceholderText, getByText } = render(
        <AuthProvider>
          <ForgotPasswordScreen />
        </AuthProvider>
      );

      const emailInput = getByPlaceholderText('Email');
      const sendButton = getByText('Send Reset Instructions');

      fireEvent.changeText(emailInput, 'test@example.com');
      fireEvent.press(sendButton);

      await waitFor(() => {
        expect(mockedAuthService.forgotPassword).toHaveBeenCalledWith({
          email: 'test@example.com',
        });
      });
    });

    it('should validate email format', async () => {
      const { getByPlaceholderText, getByText } = render(
        <AuthProvider>
          <ForgotPasswordScreen />
        </AuthProvider>
      );

      const emailInput = getByPlaceholderText('Email');
      const sendButton = getByText('Send Reset Instructions');

      fireEvent.changeText(emailInput, 'invalid-email');
      fireEvent.press(sendButton);

      expect(Alert.alert).toHaveBeenCalledWith('Error', 'Please enter a valid email address');
    });

    it('should handle password reset', async () => {
      mockedAuthService.resetPassword.mockResolvedValue();

      const { getByPlaceholderText, getByText } = render(
        <AuthProvider>
          <ResetPasswordScreen />
        </AuthProvider>
      );

      const tokenInput = getByPlaceholderText('Reset Code');
      const passwordInput = getByPlaceholderText('New Password');
      const confirmPasswordInput = getByPlaceholderText('Confirm New Password');
      const resetButton = getByText('Reset Password');

      fireEvent.changeText(tokenInput, '123456');
      fireEvent.changeText(passwordInput, 'newpassword123');
      fireEvent.changeText(confirmPasswordInput, 'newpassword123');
      fireEvent.press(resetButton);

      await waitFor(() => {
        expect(mockedAuthService.resetPassword).toHaveBeenCalledWith({
          email: 'test@example.com',
          token: '123456',
          password: 'newpassword123',
        });
      });
    });
  });

  describe('Social Login Flow', () => {
    it('should handle Google Sign-In', async () => {
      const mockUser = {
        id: '1',
        userName: 'googleuser',
        email: 'google@example.com',
        role: 'user',
        createdAt: '2023-01-01',
        updatedAt: '2023-01-01',
      };

      mockedSocialAuthService.signInWithGoogle.mockResolvedValue({
        user: mockUser,
        token: 'mock-token',
        refreshToken: 'mock-refresh-token',
      });

      const { getByText } = render(
        <AuthProvider>
          <LoginScreen />
        </AuthProvider>
      );

      const googleButton = getByText('Continue with Google');
      fireEvent.press(googleButton);

      await waitFor(() => {
        expect(mockedSocialAuthService.signInWithGoogle).toHaveBeenCalled();
      });
    });

    it('should handle Google Sign-In errors', async () => {
      mockedSocialAuthService.signInWithGoogle.mockRejectedValue(
        new Error('Google Sign-In failed')
      );

      const { getByText } = render(
        <AuthProvider>
          <LoginScreen />
        </AuthProvider>
      );

      const googleButton = getByText('Continue with Google');
      fireEvent.press(googleButton);

      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith(
          'Google Sign-In Failed',
          'Google Sign-In failed'
        );
      });
    });
  });

  describe('Auth Context', () => {
    it('should initialize social auth on mount', async () => {
      mockedSocialAuthService.initializeGoogleSignIn.mockResolvedValue();
      mockedAuthService.getMe.mockRejectedValue(new Error('No token'));

      render(
        <AuthProvider>
          <View>Test</View>
        </AuthProvider>
      );

      await waitFor(() => {
        expect(mockedSocialAuthService.initializeGoogleSignIn).toHaveBeenCalled();
      });
    });

    it('should handle logout with social sign out', async () => {
      mockedAuthService.logout.mockResolvedValue();
      mockedSocialAuthService.signOutFromGoogle.mockResolvedValue();

      const TestComponent = () => {
        const { logout } = useAuth();
        return (
          <TouchableOpacity onPress={logout}>
            <Text>Logout</Text>
          </TouchableOpacity>
        );
      };

      const { getByText } = render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );

      const logoutButton = getByText('Logout');
      fireEvent.press(logoutButton);

      await waitFor(() => {
        expect(mockedAuthService.logout).toHaveBeenCalled();
        expect(mockedSocialAuthService.signOutFromGoogle).toHaveBeenCalled();
      });
    });
  });
}); 