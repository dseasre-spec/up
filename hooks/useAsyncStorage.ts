import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * A typed hook for persisting a single value to AsyncStorage.
 * Mirrors `useState` but automatically saves on every change.
 *
 * Usage:
 *   const [theme, setTheme] = useAsyncStorage<'dark' | 'light'>('@remindy_theme', 'dark');
 */
export function useAsyncStorage<T>(key: string, defaultValue: T) {
  const [value, setValue] = useState<T>(defaultValue);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(key)
      .then(raw => {
        if (raw !== null) setValue(JSON.parse(raw) as T);
      })
      .catch(console.error)
      .finally(() => setReady(true));
  }, [key]);

  const set = useCallback(
    async (next: T | ((prev: T) => T)) => {
      const resolved = typeof next === 'function' ? (next as (p: T) => T)(value) : next;
      setValue(resolved);
      await AsyncStorage.setItem(key, JSON.stringify(resolved));
    },
    [key, value],
  );

  const clear = useCallback(async () => {
    setValue(defaultValue);
    await AsyncStorage.removeItem(key);
  }, [key, defaultValue]);

  return [value, set, { ready, clear }] as const;
}
