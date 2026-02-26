import React, { useState, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { colors, typography, spacing, radius, shadow, letterSpacing } from '../theme/tokens';
import { signUp, signIn } from '../services/auth';
import type { AuthSession } from '../services/auth';

type WelcomeScreenProps = {
  onSuccess: (session: AuthSession) => void;
};

export function WelcomeScreen({ onSuccess }: WelcomeScreenProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = useCallback(async () => {
    setError('');
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPassword = password.trim();
    if (!trimmedEmail || !trimmedPassword) {
      setError('Please enter email and password.');
      return;
    }
    if (mode === 'signup' && !name.trim()) {
      setError('Please enter your name.');
      return;
    }
    setLoading(true);
    try {
      if (mode === 'signup') {
        const session = await signUp(name.trim(), trimmedEmail, trimmedPassword);
        onSuccess(session);
      } else {
        const session = await signIn(trimmedEmail, trimmedPassword);
        if (session) onSuccess(session);
        else setError('No account found with this email. Sign up first.');
      }
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [mode, name, email, password, onSuccess]);

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.content}>
        <Text style={styles.title}>
          {mode === 'signup' ? 'Create account' : 'Welcome back'}
        </Text>
        <Text style={styles.subtitle}>
          {mode === 'signup'
            ? 'Sign up to save your readings'
            : 'Sign in to continue'}
        </Text>

        {mode === 'signup' && (
          <TextInput
            style={styles.input}
            placeholder="Name"
            placeholderTextColor={colors.textSubtle}
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
            autoCorrect={false}
            editable={!loading}
          />
        )}
        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor={colors.textSubtle}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          editable={!loading}
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor={colors.textSubtle}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          editable={!loading}
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
          activeOpacity={0.88}
        >
          {loading ? (
            <ActivityIndicator size="small" color={colors.textOnGradient} />
          ) : (
            <Text style={styles.buttonLabel}>
              {mode === 'signup' ? 'Sign up' : 'Sign in'}
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.switchMode}
          onPress={() => {
            setMode((m) => (m === 'signin' ? 'signup' : 'signin'));
            setError('');
          }}
          disabled={loading}
        >
          <Text style={styles.switchLabel}>
            {mode === 'signin'
              ? "Don't have an account? Sign up"
              : 'Already have an account? Sign in'}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    paddingHorizontal: spacing.xxl,
  },
  content: {
    maxWidth: 380,
    alignSelf: 'center',
    width: '100%',
  },
  title: {
    fontFamily: typography.uiSansBold,
    fontSize: 32,
    color: colors.text,
    letterSpacing: letterSpacing.serifTitle,
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontFamily: typography.uiSansLight,
    fontSize: 16,
    color: colors.text,
    opacity: 0.85,
    letterSpacing: letterSpacing.sansBody,
    marginBottom: spacing.xxl,
    lineHeight: 24,
  },
  input: {
    height: 56,
    borderWidth: 1.5,
    borderColor: colors.secondary,
    borderRadius: radius.input,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
    fontFamily: typography.uiSans,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.glassmorphicWhite,
  },
  error: {
    fontFamily: typography.uiSans,
    fontSize: 14,
    color: '#A63D3D',
    marginBottom: spacing.sm,
  },
  button: {
    minHeight: 44,
    height: 56,
    backgroundColor: colors.accent,
    borderRadius: radius.button,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.md,
    ...shadow.soft,
  },
  buttonDisabled: {
    opacity: 0.75,
  },
  buttonLabel: {
    fontFamily: typography.uiSansBold,
    fontSize: 17,
    letterSpacing: letterSpacing.sansSmall,
    color: colors.textOnGradient,
  },
  switchMode: {
    marginTop: spacing.xl,
    alignItems: 'center',
    minHeight: 44,
    justifyContent: 'center',
  },
  switchLabel: {
    fontFamily: typography.uiSansLight,
    fontSize: 15,
    color: colors.text,
    opacity: 0.8,
    letterSpacing: letterSpacing.sansBody,
    textDecorationLine: 'underline',
  },
});
