import { useState, useEffect } from 'react';

/**
 * Custom hook for Firefox browser.storage operations
 */
export function useBrowserStorage<T>(key: string, defaultValue: T) {
  const [value, setValue] = useState<T>(defaultValue);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load initial value from storage
    browser.storage.local.get([key]).then((result) => {
      if (result[key] !== undefined) {
        setValue(result[key]);
      }
      setLoading(false);
    });

    // Listen for storage changes
    const handleStorageChange = (changes: { [key: string]: browser.storage.StorageChange }) => {
      if (changes[key]) {
        setValue(changes[key].newValue || defaultValue);
      }
    };

    browser.storage.onChanged.addListener(handleStorageChange);

    return () => {
      browser.storage.onChanged.removeListener(handleStorageChange);
    };
  }, [key, defaultValue]);

  const updateValue = async (newValue: T) => {
    await browser.storage.local.set({ [key]: newValue });
    setValue(newValue);
  };

  return { value, updateValue, loading };
}