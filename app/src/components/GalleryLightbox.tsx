'use client';

import { useEffect, useMemo, useRef, useCallback } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';

export interface LightboxImage {
  src: string;
  name?: string;
  width?: number;
  height?: number;
}

export interface LightboxAlbum {
  title: string;
  images: LightboxImage[];
}

export interface LightboxPosition {
  albumIndex: number;
  imageIndex: number;
}

interface GalleryLightboxProps {
  albums: LightboxAlbum[];
  position: LightboxPosition | null;
  onChange: (next: LightboxPosition | null) => void;
}

/**
 * Shared accessible lightbox for all portfolio galleries.
 * Handles cross-album navigation (skipping empty albums), keyboard controls,
 * touch swipes, adjacent preloading, scroll lock, and focus management.
 */
export default function GalleryLightbox({
  albums,
  position,
  onChange,
}: GalleryLightboxProps) {
  const reduceMotion = useReducedMotion();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const entries = useMemo(() => {
    const list: Array<{
      albumIndex: number;
      imageIndex: number;
      albumTitle: string;
      albumCount: number;
      image: LightboxImage;
    }> = [];
    albums.forEach((album, albumIndex) => {
      album.images.forEach((image, imageIndex) => {
        if (image?.src) {
          list.push({
            albumIndex,
            imageIndex,
            albumTitle: album.title,
            albumCount: album.images.length,
            image,
          });
        }
      });
    });
    return list;
  }, [albums]);

  const currentIndex = useMemo(() => {
    if (!position) return -1;
    return entries.findIndex(
      (entry) =>
        entry.albumIndex === position.albumIndex &&
        entry.imageIndex === position.imageIndex
    );
  }, [entries, position]);

  const current = currentIndex >= 0 ? entries[currentIndex] : null;
  const isOpen = current !== null;
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex >= 0 && currentIndex < entries.length - 1;

  const close = useCallback(() => onChange(null), [onChange]);

  const goToPrev = useCallback(() => {
    if (currentIndex <= 0) return;
    const prev = entries[currentIndex - 1];
    onChange({ albumIndex: prev.albumIndex, imageIndex: prev.imageIndex });
  }, [currentIndex, entries, onChange]);

  const goToNext = useCallback(() => {
    if (currentIndex < 0 || currentIndex >= entries.length - 1) return;
    const next = entries[currentIndex + 1];
    onChange({ albumIndex: next.albumIndex, imageIndex: next.imageIndex });
  }, [currentIndex, entries, onChange]);

  // Preload adjacent images across album boundaries
  useEffect(() => {
    if (!isOpen) return;
    const adjacent = [entries[currentIndex - 1], entries[currentIndex + 1]].filter(Boolean);
    adjacent.forEach((entry) => {
      const img = new Image();
      img.src = entry.image.src;
    });
  }, [isOpen, currentIndex, entries]);

  // Body scroll lock & focus management
  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const raf = requestAnimationFrame(() => {
      closeRef.current?.focus();
    });

    return () => {
      cancelAnimationFrame(raf);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus?.();
      previousFocusRef.current = null;
    };
  }, [isOpen]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowRight':
          e.preventDefault();
          goToNext();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          goToPrev();
          break;
        case 'Escape':
          e.preventDefault();
          close();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, goToNext, goToPrev, close]);

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.changedTouches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartRef.current;
    const touch = e.changedTouches[0];
    touchStartRef.current = null;
    if (!start || !touch) return;

    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) < 50 || Math.abs(dy) > Math.abs(dx)) return;
    if (dx < 0) goToNext();
    else goToPrev();
  };

  const handleDialogKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== 'Tab' || !dialogRef.current) return;
    const focusable = dialogRef.current.querySelectorAll<HTMLElement>('button:not([disabled])');
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const duration = reduceMotion ? 0 : 0.2;

  return (
    <AnimatePresence>
      {current && (
        <motion.div
          ref={dialogRef}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration }}
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center touch-pan-y"
          onClick={close}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onKeyDown={handleDialogKeyDown}
          role="dialog"
          aria-modal="true"
          aria-label={`${current.albumTitle} lightbox`}
        >
          {/* Close button */}
          <button
            ref={closeRef}
            type="button"
            className="absolute top-4 right-4 z-10 text-white/70 hover:text-white transition-colors p-2"
            onClick={close}
            aria-label="Close lightbox"
          >
            <X size={32} />
          </button>

          {/* Navigation arrows */}
          <button
            type="button"
            className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-10 text-white/50 hover:text-white transition-colors p-3 disabled:opacity-0 disabled:pointer-events-none"
            onClick={(e) => {
              e.stopPropagation();
              goToPrev();
            }}
            disabled={!hasPrev}
            aria-label="Previous image"
          >
            <ChevronLeft size={36} className="sm:w-12 sm:h-12" />
          </button>
          <button
            type="button"
            className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-10 text-white/50 hover:text-white transition-colors p-3 disabled:opacity-0 disabled:pointer-events-none"
            onClick={(e) => {
              e.stopPropagation();
              goToNext();
            }}
            disabled={!hasNext}
            aria-label="Next image"
          >
            <ChevronRight size={36} className="sm:w-12 sm:h-12" />
          </button>

          {/* Image counter */}
          <div className="absolute top-4 left-1/2 -translate-x-1/2 text-white/70 text-sm tracking-wider text-center max-w-[70vw] truncate">
            {current.albumTitle} — {current.imageIndex + 1} / {current.albumCount}
          </div>

          {/* Active image */}
          <motion.img
            key={current.image.src}
            initial={reduceMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduceMotion ? { opacity: 0, scale: 1 } : { opacity: 0, scale: 0.96 }}
            transition={{ duration }}
            src={current.image.src}
            alt={`${current.albumTitle} - photo ${current.imageIndex + 1} of ${current.albumCount}`}
            className="max-w-[calc(100%-80px)] sm:max-w-[calc(100%-120px)] max-h-[80vh] sm:max-h-[85vh] object-contain"
            onClick={(e) => e.stopPropagation()}
          />

          {/* Navigation hint */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/40 text-xs tracking-wider whitespace-nowrap">
            <span className="hidden sm:inline">Use ← → arrow keys to navigate, ESC to close</span>
            <span className="sm:hidden">Swipe to navigate · tap outside to close</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
