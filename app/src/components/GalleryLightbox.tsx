'use client';

import { useEffect, useMemo, useRef, useCallback } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import Photo, { buildSrcSet, type PhotoSource } from '@/components/Photo';
import { useScrollLock } from '@/hooks/use-scroll-lock';

export interface LightboxImage extends PhotoSource {
  readonly name?: string;
}

export interface LightboxAlbum {
  readonly title: string;
  readonly images: readonly LightboxImage[];
}

export interface LightboxPosition {
  albumIndex: number;
  imageIndex: number;
}

interface GalleryLightboxProps {
  albums: readonly LightboxAlbum[];
  position: LightboxPosition | null;
  onChange: (next: LightboxPosition | null) => void;
}

/**
 * Viewport-matched sizes so Retina desktop displays request up to 2880w
 * while phones request ~720-1080w instead of full desktop assets.
 */
const LIGHTBOX_SIZES = '(max-width: 639px) calc(100vw - 80px), calc(100vw - 120px)';

/**
 * Shared accessible lightbox for all portfolio galleries.
 * Uses a native top-layer <dialog> opened via showModal() so it always paints
 * above fixed headers and stacking contexts, with native Escape, backdrop,
 * inert background, and focus restoration.
 */
export default function GalleryLightbox({
  albums,
  position,
  onChange,
}: GalleryLightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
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
        entry.imageIndex === position.imageIndex,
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

  useScrollLock(isOpen);

  // Sync native top-layer <dialog> open state with React state
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
      closeRef.current?.focus();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  // Preload adjacent images at the exact responsive variant matching this viewport
  useEffect(() => {
    if (!isOpen) return;
    const adjacent = [entries[currentIndex - 1], entries[currentIndex + 1]].filter(Boolean);
    adjacent.forEach((entry) => {
      const img = new Image();
      const srcSet = buildSrcSet(entry.image.variants);
      if (srcSet) {
        img.sizes = LIGHTBOX_SIZES;
        img.srcset = srcSet;
      }
      img.src = entry.image.src;
    });
  }, [isOpen, currentIndex, entries]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDialogElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      goToNext();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goToPrev();
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    // Ignore multi-touch or zoomed panning so pinch-zoom gestures never jump slides
    if (e.touches.length > 1 || (window.visualViewport?.scale ?? 1) > 1.05) {
      touchStartRef.current = null;
      return;
    }
    const touch = e.changedTouches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartRef.current;
    const touch = e.changedTouches[0];
    touchStartRef.current = null;
    if (!start || !touch || e.touches.length > 0) return;

    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) < 50 || Math.abs(dy) > Math.abs(dx)) return;
    if (dx < 0) goToNext();
    else goToPrev();
  };

  return (
    <dialog
      ref={dialogRef}
      aria-label={current ? `${current.albumTitle} lightbox` : 'Photo lightbox'}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClose={() => {
        if (isOpen) close();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          close();
        }
      }}
      onKeyDown={handleKeyDown}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="fixed inset-0 m-0 h-dvh w-full max-h-none max-w-none border-0 bg-black/95 p-0 text-white backdrop:bg-black/95 open:flex items-center justify-center overflow-hidden [touch-action:pan-y_pinch-zoom]"
    >
      {current && (
        <>
          {/* Close button */}
          <button
            ref={closeRef}
            type="button"
            className="absolute top-4 right-4 z-10 inline-flex items-center justify-center min-w-[44px] min-h-[44px] text-white/85 hover:text-white transition-colors p-2"
            onClick={close}
            aria-label="Close lightbox"
          >
            <X size={32} />
          </button>

          {/* Navigation arrows */}
          <button
            type="button"
            className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-10 inline-flex items-center justify-center min-w-[44px] min-h-[44px] text-white/75 hover:text-white transition-colors p-3 disabled:opacity-0 disabled:pointer-events-none"
            onClick={goToPrev}
            disabled={!hasPrev}
            aria-label="Previous image"
          >
            <ChevronLeft size={36} className="sm:w-12 sm:h-12" />
          </button>
          <button
            type="button"
            className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-10 inline-flex items-center justify-center min-w-[44px] min-h-[44px] text-white/75 hover:text-white transition-colors p-3 disabled:opacity-0 disabled:pointer-events-none"
            onClick={goToNext}
            disabled={!hasNext}
            aria-label="Next image"
          >
            <ChevronRight size={36} className="sm:w-12 sm:h-12" />
          </button>

          {/* Image counter */}
          <div className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 text-white/85 text-sm tracking-wider text-center max-w-[65vw] truncate py-2.5">
            {current.albumTitle} · {current.imageIndex + 1} / {current.albumCount}
          </div>

          {/* Active image */}
          <Photo
            key={current.image.src}
            photo={current.image}
            sizes={LIGHTBOX_SIZES}
            priority
            alt={`${current.albumTitle} - photo ${current.imageIndex + 1} of ${current.albumCount}`}
            className="max-w-[calc(100%-80px)] sm:max-w-[calc(100%-120px)] max-h-[80dvh] sm:max-h-[85dvh] w-auto h-auto object-contain select-none"
          />

          {/* Navigation hint */}
          <div
            className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 text-white/75 text-xs tracking-wider whitespace-nowrap"
            style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
          >
            <span className="hidden sm:inline">Use ← → arrow keys to navigate, ESC to close</span>
            <span className="sm:hidden">Swipe to navigate · pinch to zoom · tap outside to close</span>
          </div>
        </>
      )}
    </dialog>
  );
}
