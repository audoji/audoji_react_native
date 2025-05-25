import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, Animated, Dimensions } from 'react-native';
import Svg, { Rect } from 'react-native-svg';

interface AudioWaveformProps {
  isRecording?: boolean;
  isPlaying?: boolean;
  progress?: number; // 0-1 for playback progress
  waveformData?: number[]; // Array of amplitude values for static waveform
  width?: number;
  height?: number;
  barWidth?: number;
  barSpacing?: number;
  activeColor?: string;
  inactiveColor?: string;
  recordingColor?: string;
}

const { width: screenWidth } = Dimensions.get('window');

const AudioWaveform: React.FC<AudioWaveformProps> = ({
  isRecording = false,
  isPlaying = false,
  progress = 0,
  waveformData = [],
  width = screenWidth - 48,
  height = 60,
  barWidth = 3,
  barSpacing = 2,
  activeColor = '#6366f1',
  inactiveColor = '#d1d5db',
  recordingColor = '#ef4444',
}) => {
  const animatedValues = useRef<Animated.Value[]>([]);
  const [recordingBars, setRecordingBars] = useState<number[]>([]);
  
  // Calculate number of bars that can fit
  const totalBarWidth = barWidth + barSpacing;
  const numberOfBars = Math.floor(width / totalBarWidth);

  // Initialize animated values for recording animation
  useEffect(() => {
    animatedValues.current = Array.from({ length: numberOfBars }, () => new Animated.Value(0.1));
  }, [numberOfBars]);

  // Recording animation effect
  useEffect(() => {
    if (isRecording) {
      const animateRecording = () => {
        const animations = animatedValues.current.map((animValue, index) => {
          return Animated.loop(
            Animated.sequence([
              Animated.timing(animValue, {
                toValue: Math.random() * 0.8 + 0.2, // Random height between 0.2 and 1
                duration: 150 + Math.random() * 100, // Random duration for natural feel
                useNativeDriver: false,
              }),
              Animated.timing(animValue, {
                toValue: 0.1 + Math.random() * 0.3, // Random low value
                duration: 100 + Math.random() * 50,
                useNativeDriver: false,
              }),
            ])
          );
        });

        Animated.stagger(50, animations).start();
      };

      animateRecording();
    } else {
      // Reset to low values when not recording
      animatedValues.current.forEach(animValue => {
        Animated.timing(animValue, {
          toValue: 0.1,
          duration: 200,
          useNativeDriver: false,
        }).start();
      });
    }
  }, [isRecording]);

  // Generate static waveform data if not provided
  const getWaveformData = (): number[] => {
    if (waveformData.length > 0) {
      // Use provided waveform data, normalize to numberOfBars
      const step = waveformData.length / numberOfBars;
      return Array.from({ length: numberOfBars }, (_, i) => {
        const index = Math.floor(i * step);
        return Math.max(0.1, Math.min(1, waveformData[index] || 0.1));
      });
    }
    
    // Generate sample waveform data for demonstration
    return Array.from({ length: numberOfBars }, (_, i) => {
      const x = (i / numberOfBars) * Math.PI * 4; // Multiple waves
      const baseHeight = 0.3 + Math.sin(x) * 0.4; // Sine wave base
      const noise = (Math.random() - 0.5) * 0.3; // Add some randomness
      return Math.max(0.1, Math.min(1, baseHeight + noise));
    });
  };

  const staticWaveformData = getWaveformData();

  // Calculate which bars should be active based on progress
  const getBarColor = (index: number): string => {
    if (isRecording) {
      return recordingColor;
    }
    
    if (isPlaying) {
      const progressIndex = Math.floor(progress * numberOfBars);
      return index <= progressIndex ? activeColor : inactiveColor;
    }
    
    return inactiveColor;
  };

  const getBarHeight = (index: number): number => {
    if (isRecording) {
      // Use animated values for recording
      return height * 0.9; // Will be animated
    }
    
    // Use static waveform data
    return staticWaveformData[index] * height * 0.8 + height * 0.1;
  };

  if (isRecording) {
    // Animated recording view
    return (
      <View style={[styles.container, { width, height }]}>
        <View style={styles.waveformContainer}>
          {animatedValues.current.map((animValue, index) => (
            <Animated.View
              key={index}
              style={[
                styles.bar,
                {
                  width: barWidth,
                  marginRight: index < numberOfBars - 1 ? barSpacing : 0,
                  backgroundColor: recordingColor,
                  height: animValue.interpolate({
                    inputRange: [0, 1],
                    outputRange: [height * 0.1, height * 0.9],
                  }),
                },
              ]}
            />
          ))}
        </View>
      </View>
    );
  }

  // Static SVG waveform for playback/idle state
  return (
    <View style={[styles.container, { width, height }]}>
      <Svg width={width} height={height}>
        {staticWaveformData.map((amplitude, index) => {
          const x = index * totalBarWidth;
          const barHeight = getBarHeight(index);
          const y = (height - barHeight) / 2;
          
          return (
            <Rect
              key={index}
              x={x}
              y={y}
              width={barWidth}
              height={barHeight}
              fill={getBarColor(index)}
              rx={barWidth / 2} // Rounded corners
            />
          );
        })}
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  waveformContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: '100%',
  },
  bar: {
    borderRadius: 2,
  },
});

export default AudioWaveform; 