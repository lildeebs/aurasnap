/**
 * Persist readings per user (AsyncStorage). Per spec FR-009, P3.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Reading } from '../types/reading';

const PREFIX = 'aurasnap_readings_';

export async function getReadings(userId: string): Promise<Reading[]> {
  try {
    const raw = await AsyncStorage.getItem(`${PREFIX}${userId}`);
    if (!raw) return [];
    const list = JSON.parse(raw) as Reading[];
    return Array.isArray(list) ? list.sort((a, b) => b.createdAt - a.createdAt) : [];
  } catch {
    return [];
  }
}

export async function addReading(userId: string, reading: Reading): Promise<void> {
  const list = await getReadings(userId);
  list.unshift(reading);
  await AsyncStorage.setItem(`${PREFIX}${userId}`, JSON.stringify(list));
}
