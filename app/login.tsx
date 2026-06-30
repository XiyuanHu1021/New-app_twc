import { router } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MOCK_LOGIN_ACCOUNTS } from '../constants/mockAuth';
import { useUserStore } from '../store/userStore';

export default function LoginScreen() {
  const login = useUserStore((s) => s.login);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSignIn = async () => {
    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const result = await login(email, password);
      if (result.ok) {
        router.replace('/');
      } else {
        setError(result.error ?? 'Sign in failed.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
          <Text style={styles.heading}>Confined Space Entry</Text>
          <Text style={styles.hint}>
            Sign in to manage permits, hold points, and entry records.
          </Text>

          <View style={styles.field}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="you@contractor.co.uk"
              placeholderTextColor="#999"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!submitting}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Password</Text>
            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              placeholder="Password"
              placeholderTextColor="#999"
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
              editable={!submitting}
              onSubmitEditing={() => void handleSignIn()}
            />
          </View>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <Pressable
            style={[styles.button, submitting && styles.buttonDisabled]}
            onPress={() => void handleSignIn()}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Sign in</Text>
            )}
          </Pressable>

          <View style={styles.demoBox}>
            <Text style={styles.demoTitle}>Demo account</Text>
            {MOCK_LOGIN_ACCOUNTS.map((account) => (
              <Pressable
                key={account.email}
                style={styles.demoRow}
                onPress={() => {
                  setEmail(account.email);
                  setPassword(account.password);
                  setError('');
                }}
                disabled={submitting}
              >
                <Text style={styles.demoRole}>{account.role}</Text>
                <Text style={styles.demoEmail}>{account.email}</Text>
                <Text style={styles.demoPassword}>Password: {account.password}</Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fff' },
  flex: { flex: 1 },
  container: { padding: 24, gap: 12 },
  heading: { fontSize: 24, fontWeight: '700', color: '#111' },
  hint: { fontSize: 14, color: '#666', lineHeight: 20, marginBottom: 8 },
  field: { gap: 6 },
  label: { fontSize: 14, fontWeight: '600', color: '#333' },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: '#111',
    backgroundColor: '#fafafa',
  },
  error: { color: '#c00', fontSize: 14 },
  button: {
    marginTop: 8,
    backgroundColor: '#0066cc',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
    minHeight: 48,
    justifyContent: 'center',
  },
  buttonDisabled: { opacity: 0.7 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  demoBox: {
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    padding: 14,
    backgroundColor: '#fafafa',
    gap: 10,
  },
  demoTitle: { fontSize: 13, fontWeight: '700', color: '#666' },
  demoRow: {
    gap: 2,
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  demoRole: { fontSize: 12, fontWeight: '600', color: '#888' },
  demoEmail: { fontSize: 14, color: '#333' },
  demoPassword: { fontSize: 12, color: '#666' },
});
