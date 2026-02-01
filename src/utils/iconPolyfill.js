// Web polyfill for react-native-vector-icons/Ionicons
import React from 'react';

// Create a simple icon component that renders a span with the icon name
const Icon = React.forwardRef(({ name, size = 24, color = '#2B2B2B', style, ...props }, ref) => {
  return React.createElement('span', {
    ref,
    style: {
      display: 'inline-block',
      width: size,
      height: size,
      fontSize: size * 0.8,
      lineHeight: `${size}px`,
      textAlign: 'center',
      color,
      ...style,
    },
    'data-icon': `ionicons-${name}`,
    ...props,
  }, '●'); // Simple dot as placeholder for web
});

Icon.displayName = 'Ionicons';

export default Icon;

