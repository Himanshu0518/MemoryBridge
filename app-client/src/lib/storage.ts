import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
  USER_ID: 'user_id',
  PATIENT_MODE: 'patient_mode',
  PATIENT_SESSION: 'patient_session',
  PATIENT_TOKEN: 'patient_token',
} as const;

// In-memory token cache for synchronous access
const memoryCache: Record<string, string | null> = {};

export async function setStorageItem(key: string, value: string): Promise<void> {
  memoryCache[key] = value;
  try {
    if (Platform.OS === 'web') {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(key, value);
      }
    } else {
      await SecureStore.setItemAsync(key, value);
    }
  } catch (error) {
    console.warn(`[storage] Error setting item ${key}:`, error);
  }
}

export async function getStorageItem(key: string): Promise<string | null> {
  if (memoryCache[key] !== undefined) {
    return memoryCache[key];
  }
  try {
    if (Platform.OS === 'web') {
      if (typeof localStorage !== 'undefined') {
        const value = localStorage.getItem(key);
        memoryCache[key] = value;
        return value;
      }
      return null;
    } else {
      const value = await SecureStore.getItemAsync(key);
      memoryCache[key] = value;
      return value;
    }
  } catch (error) {
    console.warn(`[storage] Error getting item ${key}:`, error);
    return null;
  }
}

export async function removeStorageItem(key: string): Promise<void> {
  memoryCache[key] = null;
  try {
    if (Platform.OS === 'web') {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(key);
      }
    } else {
      await SecureStore.deleteItemAsync(key);
    }
  } catch (error) {
    console.warn(`[storage] Error removing item ${key}:`, error);
  }
}

export async function clearAllAppStorage(): Promise<void> {
  for (const k of Object.keys(memoryCache)) {
    memoryCache[k] = null;
  }
  const keys = Object.values(STORAGE_KEYS);
  for (const key of keys) {
    memoryCache[key] = null;
    try {
      if (Platform.OS === 'web') {
        if (typeof localStorage !== 'undefined') {
          localStorage.removeItem(key);
        }
      } else {
        await SecureStore.deleteItemAsync(key);
      }
    } catch (error) {
      console.warn(`[storage] Error clearing key ${key}:`, error);
    }
  }
  if (Platform.OS === 'web' && typeof localStorage !== 'undefined') {
    try {
      localStorage.clear();
    } catch {}
  }
}

export function getCachedItemSync(key: string): string | null {
  return memoryCache[key] ?? null;
}
