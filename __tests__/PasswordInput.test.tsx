import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import PasswordInput from '../src/components/PasswordInput';

jest.mock('react-native-vector-icons/Ionicons', () => 'Icon');

describe('PasswordInput', () => {
  it('hides the value by default and toggles without changing it', () => {
    const onChangeText = jest.fn();
    const { getByPlaceholderText, getByLabelText } = render(
      <PasswordInput
        iconColor="#000"
        placeholder="Password"
        value="Secret123"
        onChangeText={onChangeText}
      />
    );
    const input = () => getByPlaceholderText('Password');

    expect(input().props.secureTextEntry).toBe(true);

    fireEvent.press(getByLabelText('Show password'));
    expect(input().props.secureTextEntry).toBe(false);
    expect(input().props.value).toBe('Secret123');

    fireEvent.press(getByLabelText('Hide password'));
    expect(input().props.secureTextEntry).toBe(true);
    expect(input().props.value).toBe('Secret123');
    expect(onChangeText).not.toHaveBeenCalled();
  });
});
