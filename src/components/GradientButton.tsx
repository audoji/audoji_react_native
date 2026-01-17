import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';

interface GradientButtonProps {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  gradientColors?: [string, string];
  startPoint?: { x: number; y: number };
  endPoint?: { x: number; y: number };
  style?: ViewStyle;
  textStyle?: TextStyle;
  testID?: string;
}

const GradientButton: React.FC<GradientButtonProps> = ({
  title,
  onPress,
  loading = false,
  disabled = false,
  gradientColors = ['#F93E30', '#B748FF'],
  startPoint = { x: 0, y: 0 },
  endPoint = { x: 1, y: 0 },
  style,
  textStyle,
  testID,
}) => {
  const isDisabled = loading || disabled;

  return (
    <TouchableOpacity
      style={[styles.button, isDisabled && styles.buttonDisabled, style]}
      onPress={onPress}
      disabled={isDisabled}
      testID={testID}
    >
      <LinearGradient
        colors={gradientColors}
        start={startPoint}
        end={endPoint}
        style={styles.gradientWrapper}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={[styles.buttonText, textStyle]}>{title}</Text>
        )}
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 24,
    overflow: 'hidden',
  },
  gradientWrapper: {
    width: '100%',
    paddingVertical: 0,
    paddingHorizontal: 0,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 59,
    borderRadius: 12,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: 0,
  },
});

export default GradientButton;

