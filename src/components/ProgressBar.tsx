import React from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';

const { width: screenWidth } = Dimensions.get('window');

interface ProgressBarProps {
  progress: number; // 0-100
  onSeek?: (value: number) => void;
  height?: number;
  showThumb?: boolean;
  trackColor?: string;
  progressColor?: string;
  thumbColor?: string;
  disabled?: boolean;
}

const ProgressBar: React.FC<ProgressBarProps> = ({
  progress = 0,
  onSeek,
  height = 4,
  showThumb = true,
  trackColor = '#333',
  progressColor = '#ff6b35',
  thumbColor = '#fff',
  disabled = false,
}) => {
  const [containerWidth, setContainerWidth] = React.useState(screenWidth - 40);

  const handlePress = (event: any) => {
    if (disabled || !onSeek) return;
    
    const { locationX } = event.nativeEvent;
    const newProgress = (locationX / containerWidth) * 100;
    onSeek(Math.max(0, Math.min(100, newProgress)));
  };

  const handleLayout = (event: any) => {
    const { width } = event.nativeEvent.layout;
    setContainerWidth(width);
  };

  const progressWidth = Math.max(0, Math.min(100, progress));
  const thumbPosition = (progressWidth / 100) * containerWidth;

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.track, { height, backgroundColor: trackColor }]}
        onPress={handlePress}
        onLayout={handleLayout}
        disabled={disabled}
        activeOpacity={1}
      >
        <View
          style={[
            styles.progress,
            { 
              height, 
              backgroundColor: progressColor,
              width: `${progressWidth}%`,
            },
          ]}
        />
        
        {showThumb && (
          <View
            style={[
              styles.thumb,
              {
                backgroundColor: thumbColor,
                opacity: disabled ? 0.5 : 1,
                left: thumbPosition - 8,
              },
            ]}
          />
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 10,
  },
  track: {
    borderRadius: 2,
    position: 'relative',
    justifyContent: 'center',
  },
  progress: {
    borderRadius: 2,
    position: 'absolute',
    top: 0,
    left: 0,
  },
  thumb: {
    width: 16,
    height: 16,
    borderRadius: 8,
    position: 'absolute',
    top: -6,
    shadowColor: '#2B2B2B',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
});

export default ProgressBar; 