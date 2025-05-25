import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet, ActivityIndicator } from 'react-native';
import { authService, User } from '../services/api';

const TestAuthScreen: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);

  const handleLogin = async () => {
    setLoading(true);
    setError(null);
    setUser(null);
    setToken(null);
    try {
      const result = await authService.login({ email, password });
      setToken(result.token);
      // Fetch user profile
      const me = await authService.getMe();
      setUser(me);
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Test Auth Screen</Text>
      <TextInput
        style={styles.input}
        placeholder="Email"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      <Button title={loading ? 'Logging in...' : 'Login'} onPress={handleLogin} disabled={loading} />
      {loading && <ActivityIndicator style={{ marginTop: 16 }} />}
      {error && <Text style={styles.error}>{error}</Text>}
      {token && <Text style={styles.token}>Token: {token.slice(0, 24)}...</Text>}
      {user && (
        <View style={styles.userBox}>
          <Text style={styles.userTitle}>User Info:</Text>
          <Text>ID: {user.id}</Text>
          <Text>Email: {user.email}</Text>
          <Text>Username: {user.userName}</Text>
          <Text>Role: {user.role}</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 24,
  },
  input: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
  },
  error: {
    color: 'red',
    marginTop: 16,
  },
  token: {
    marginTop: 16,
    fontSize: 12,
    color: '#888',
  },
  userBox: {
    marginTop: 24,
    padding: 16,
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 8,
    backgroundColor: '#f9f9f9',
    width: '100%',
  },
  userTitle: {
    fontWeight: 'bold',
    marginBottom: 8,
  },
});

export default TestAuthScreen; 