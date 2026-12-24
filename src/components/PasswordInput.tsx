import React, { useState } from 'react';
import {
  View,
  TextInput,
  TextInputProps,
  TouchableOpacity,
  StyleSheet,
  StyleProp,
  ViewStyle,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';

type PasswordInputProps = Omit<TextInputProps, 'secureTextEntry'> & {
  containerStyle?: StyleProp<ViewStyle>;
  iconColor: string;
  // Used in the toggle's accessibility label, e.g. "Show password"
  fieldName?: string;
};

const PasswordInput: React.FC<PasswordInputProps> = ({
  containerStyle,
  iconColor,
  fieldName = 'password',
  style,
  ...inputProps
}) => {
  const [visible, setVisible] = useState(false);

  return (
    <View style={containerStyle}>
      <TextInput
        // Keep the keyboard from altering the password while it is visible
        autoCapitalize="none"
        autoCorrect={false}
        {...inputProps}
        style={[style, styles.input]}
        secureTextEntry={!visible}
      />
      <TouchableOpacity
        style={styles.toggle}
        onPress={() => setVisible(current => !current)}
        accessibilityRole="button"
        accessibilityLabel={`${visible ? 'Hide' : 'Show'} ${fieldName}`}
      >
        <Icon name={visible ? 'eye-off-outline' : 'eye-outline'} size={22} color={iconColor} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  input: {
    marginBottom: 0,
    paddingRight: 52,
  },
  toggle: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: 0,
    width: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default PasswordInput;
