/**
 * Persist the reading photo so history can show it later.
 * Web: blob URLs don't survive reload → convert to data URL and store in reading.
 * Native: copy file to app documentDirectory so the path stays valid.
 */

import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system';

const READINGS_DIR = 'readings';

/**
 * Returns a URI that will still be valid when we load the reading from storage.
 * Replaces the incoming uri (e.g. blob or temp file) with a persistent one.
 */
export async function persistPhotoForReading(
  currentUri: string,
  readingId: string
): Promise<string> {
  if (!currentUri || currentUri.length === 0) return currentUri;

  if (Platform.OS === 'web') {
    if (currentUri.startsWith('blob:')) {
      try {
        const dataUrl = await blobUriToDataUrl(currentUri);
        return dataUrl ?? currentUri;
      } catch {
        return currentUri;
      }
    }
    if (currentUri.startsWith('data:')) return currentUri;
    return currentUri;
  }

  try {
    const dir = FileSystem.documentDirectory + READINGS_DIR + '/';
    await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
    const ext = currentUri.includes('.png') ? '.png' : '.jpg';
    const dest = dir + readingId.replace(/[^a-z0-9-]/gi, '_') + ext;
    await FileSystem.copyAsync({ from: currentUri, to: dest });
    return dest;
  } catch {
    return currentUri;
  }
}

export async function blobUriToDataUrl(blobUri: string): Promise<string> {
  const res = await fetch(blobUri);
  const blob = await res.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

/**
 * On web, convert blob: to data URL immediately so the URI stays valid.
 * Call this at the start of the submit flow, before any async steps.
 */
export async function ensureStableUriForWeb(uri: string): Promise<string> {
  if (Platform.OS !== 'web') return uri;
  if (!uri?.startsWith('blob:')) return uri;
  try {
    const dataUrl = await blobUriToDataUrl(uri);
    return dataUrl ?? uri;
  } catch {
    return uri;
  }
}
