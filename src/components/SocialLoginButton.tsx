import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  View,
} from 'react-native';

interface SocialLoginButtonProps {
  provider: 'google' | 'facebook' | 'apple';
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
}

const SocialLoginButton: React.FC<SocialLoginButtonProps> = ({
  provider,
  onPress,
  loading = false,
  disabled = false,
}) => {
  const getButtonConfig = () => {
    switch (provider) {
      case 'google':
        return {
          text: 'Continue with Google',
          backgroundColor: '#4285F4',
          textColor: '#fff',
          icon: '🔍', // You can replace with actual Google icon
        };
      case 'facebook':
        return {
          text: 'Continue with Facebook',
          backgroundColor: '#1877F2',
          textColor: '#fff',
          icon: '📘', // You can replace with actual Facebook icon
        };
      case 'apple':
        return {
          text: 'Continue with Apple',
          backgroundColor: '#000',
          textColor: '#fff',
          icon: '🍎', // You can replace with actual Apple icon
        };
      default:
        return {
          text: 'Continue',
          backgroundColor: '#6366f1',
          textColor: '#fff',
          icon: '',
        };
    }
  };

  const config = getButtonConfig();

  return (
    <TouchableOpacity
      style={[
        styles.button,
        { backgroundColor: config.backgroundColor },
        (loading || disabled) && styles.buttonDisabled,
      ]}
      onPress={onPress}
      disabled={loading || disabled}
    >
      <View style={styles.buttonContent}>
        {loading ? (
          <ActivityIndicator color={config.textColor} size="small" />
        ) : (
          <>
            <Text style={styles.icon}>{config.icon}</Text>
            <Text style={[styles.buttonText, { color: config.textColor }]}>
              {config.text}
            </Text>
          </>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: 8,
    padding: 16,
    marginVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 50,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 18,
    marginRight: 12,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});

export default SocialLoginButton; 