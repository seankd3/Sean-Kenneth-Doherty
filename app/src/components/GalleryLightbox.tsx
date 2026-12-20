'use client';

import { useEffect, useMemo, useRef, useCallback } from 'react';
import { CaretLeft, CaretRight, Close } from '@/components/Icon';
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

  const control =
    'absolute z-10 inline-flex size-11 items-center justify-center text-on-photo/80 transition-colors hover:text-on-photo active:text-on-photo/60 disabled:pointer-events-none disabled:opacity-25 sm:size-14';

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
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none items-center justify-center overflow-hidden border-0 bg-scrim/95 p-0 text-on-photo backdrop:bg-scrim/95 open:flex [touch-action:pan-y_pinch-zoom]"
    >
      {current && (
        <>
          <button ref={closeRef} type="button" className={`${control} right-2 top-2 sm:right-4 sm:top-4`} onClick={close} aria-label="Close lightbox">
            <Close size={28} />
          </button>

          <button
            type="button"
            className={`${control} left-1 top-1/2 -translate-y-1/2 sm:left-4`}
            onClick={goToPrev}
            disabled={!hasPrev}
            aria-label="Previous image"
          >
            <CaretLeft size={32} />
          </button>
          <button
            type="button"
            className={`${control} right-1 top-1/2 -translate-y-1/2 sm:right-4`}
            onClick={goToNext}
            disabled={!hasNext}
            aria-label="Next image"
          >
            <CaretRight size={32} />
          </button>

          <p
            className="pointer-events-none absolute left-1/2 top-2 flex h-11 max-w-[65vw] -translate-x-1/2 items-center truncate text-small text-on-photo/80 sm:top-4"
            aria-live="polite"
          >
            {current.albumTitle}, {current.imageIndex + 1} of {current.albumCount}
          </p>

          {/* The image box holds its aspect ratio while loading, so controls never move. */}
          <Photo
            key={current.image.src}
            photo={current.image}
            sizes={LIGHTBOX_SIZES}
            priority
            alt={`${current.albumTitle}, photo ${current.imageIndex + 1} of ${current.albumCount}`}
            className="h-auto max-h-[80dvh] w-auto max-w-[calc(100%-96px)] select-none object-contain sm:max-h-[85dvh] sm:max-w-[calc(100%-144px)]"
          />
        </>
      )}
    </dialog>
  );
}
