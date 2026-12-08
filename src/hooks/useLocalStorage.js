import { useEffect, useState } from 'react';

/**
 * Syncs React state with window.localStorage safely.
 */
export function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch {
      // Ignore storage quota errors in private browsing
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
}
