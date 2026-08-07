import { useCallback, useRef, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';

/**
 * Reads a value from localStorage safely. Never throws: quota errors,
 * private-browsing restrictions, or malformed JSON all fall back to
 * `fallback` instead of crashing the app.
 */
function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    // Quota exceeded, private browsing, or storage disabled entirely.
    // We swallow the error so the in-memory app state keeps working.
    return false;
  }
}

/**
 * useState-compatible hook that mirrors its value to localStorage.
 * Generic and reusable for any serializable value (not tied to any one
 * feature's data shape) - e.g. the employee list, a page-size preference,
 * a theme flag, etc.
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T
): [T, Dispatch<SetStateAction<T>>, { isPersisted: boolean }] {
  const [value, setValue] = useState<T>(() => safeRead(key, initialValue));
  // Tracks whether the most recent write actually made it to storage,
  // so the UI can optionally surface a "changes may not be saved" notice.
  const isPersistedRef = useRef(true);

  const setAndPersist: Dispatch<SetStateAction<T>> = useCallback(
    (update) => {
      setValue((prev) => {
        const next = typeof update === 'function' ? (update as (p: T) => T)(prev) : update;
        isPersistedRef.current = safeWrite(key, next);
        return next;
      });
    },
    [key]
  );

  return [value, setAndPersist, { isPersisted: isPersistedRef.current }];
}
