'use client';

import { useEffect, useState } from 'react';

/**
 * Custom hook untuk menunda pembaruan nilai input pencarian sebelum memicu query ke Backend/Database.
 */
// Tunda pembaruan nilai input 350ms sebelum query API agar ketikan user tidak memicu spam request
export function useDebouncedValue<T>(value: T, delayMs = 350): T {
  const [debounced, setDebounced] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebounced(value);
    }, delayMs);

    return () => {
      clearTimeout(timer);
    };
  }, [value, delayMs]);

  return debounced;
}
