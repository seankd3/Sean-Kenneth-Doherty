'use client';

import { useEffect } from 'react';

let lockCount = 0;
let savedOverflow = '';
let savedPaddingRight = '';

/**
 * Reference-counted scroll lock on documentElement (<html>).
 * Locking <html> (with overflow-x: clip on <body>) reliably freezes scrolling
 * across desktop and mobile browsers without breaking position: sticky.
 */
export function useScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return;

    const root = document.documentElement;
    if (lockCount === 0) {
      savedOverflow = root.style.overflow;
      savedPaddingRight = root.style.paddingRight;
      const scrollbarWidth = window.innerWidth - root.clientWidth;
      root.style.overflow = 'hidden';
      if (scrollbarWidth > 0) {
        root.style.paddingRight = `${scrollbarWidth}px`;
      }
    }
    lockCount += 1;

    return () => {
      lockCount = Math.max(0, lockCount - 1);
      if (lockCount === 0) {
        root.style.overflow = savedOverflow;
        root.style.paddingRight = savedPaddingRight;
      }
    };
  }, [locked]);
}
