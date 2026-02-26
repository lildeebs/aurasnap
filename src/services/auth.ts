/**
 * Mock auth for MVP: session stored in SecureStore (native) or AsyncStorage (web).
 * Sign-up/sign-in with any name, email, password creates a local session.
 */

import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import type { User } from '../types/reading';

const SESSION_KEY = 'aurasnap_session';

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

async function getStoredSession(): Promise<string | null> {
  try {
    if (Platform.OS === 'web') {
      return await AsyncStorage.getItem(SESSION_KEY);
    }
    return await SecureStore.getItemAsync(SESSION_KEY);
  } catch {
    return null;
  }
}

async function setStoredSession(json: string): Promise<void> {
  if (Platform.OS === 'web') {
    await AsyncStorage.setItem(SESSION_KEY, json);
    return;
  }
  await SecureStore.setItemAsync(SESSION_KEY, json);
}

async function clearStoredSession(): Promise<void> {
  if (Platform.OS === 'web') {
    await AsyncStorage.removeItem(SESSION_KEY);
    return;
  }
  await SecureStore.deleteItemAsync(SESSION_KEY);
}

export interface AuthSession {
  user: User;
}

export async function getSession(): Promise<AuthSession | null> {
  const raw = await getStoredSession();
  if (!raw) return null;
  try {
    const data = JSON.parse(raw) as AuthSession;
    if (data?.user?.id && data.user.email) return data;
  } catch {}
  return null;
}

export async function signUp(name: string, email: string, _password: string): Promise<AuthSession> {
  const user: User = { id: generateId(), name: name.trim(), email: email.trim().toLowerCase() };
  const session: AuthSession = { user };
  await setStoredSession(JSON.stringify(session));
  return session;
}

export async function signIn(email: string, _password: string): Promise<AuthSession | null> {
  const raw = await getStoredSession();
  if (!raw) return null;
  try {
    const data = JSON.parse(raw) as AuthSession;
    if (data?.user?.email === email.trim().toLowerCase()) return data;
  } catch {}
  return null;
}

/** For web/mock: create session on sign-in if no account exists (demo). */
export async function signInOrSignUp(name: string, email: string, password: string): Promise<AuthSession> {
  const existing = await signIn(email, password);
  if (existing) return existing;
  return signUp(name, email, password);
}

export async function signOut(): Promise<void> {
  await clearStoredSession();
}
