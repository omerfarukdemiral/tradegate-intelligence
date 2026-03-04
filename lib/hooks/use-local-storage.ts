"use client";

import { useState, useCallback, useSyncExternalStore } from "react";

function getStorageValue<T>(key: string, initialValue: T): T {
  if (typeof window === "undefined") return initialValue;
  try {
    const item = window.localStorage.getItem(key);
    return item ? (JSON.parse(item) as T) : initialValue;
  } catch {
    return initialValue;
  }
}

export function useLocalStorage<T>(key: string, initialValue: T) {
  // SSR-safe hydration check
  const isHydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const [storedValue, setStoredValue] = useState<T>(() =>
    getStorageValue(key, initialValue)
  );

  const setValue = useCallback(
    (value: T | ((val: T) => T)) => {
      try {
        setStoredValue((prev) => {
          const valueToStore =
            value instanceof Function ? value(prev) : value;
          window.localStorage.setItem(key, JSON.stringify(valueToStore));
          return valueToStore;
        });
      } catch {
        // localStorage yazma hatası
      }
    },
    [key]
  );

  return [storedValue, setValue, isHydrated] as const;
}
