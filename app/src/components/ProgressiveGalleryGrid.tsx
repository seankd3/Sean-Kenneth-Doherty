'use client';

import { useState } from 'react';
import type { GalleryImage } from '@/lib/gallery-config';

const INITIAL = 12;
const STEP = 24;

interface ProgressiveGalleryGridProps {
  images: GalleryImage[];
  title: string;
  onOpen: (index: number) => void;
  /** Visual theme for grid frames and load-more buttons */
  theme?: 'dark' | 'aerospace';
  onImgLoad?: (e: React.SyntheticEvent<HTMLImageElement>) => void;
}

/**
 * Masonry grid that appends new batches below existing ones so clicking
 * "Load more" or "Show all" never reshuffles photos already on screen.
 */
export default function ProgressiveGalleryGrid({
  images,
  title,
  onOpen,
  theme = 'dark',
  onImgLoad,
}: ProgressiveGalleryGridProps) {
  const [batchEnds, setBatchEnds] = useState<number[]>(() =>
    images.length > 0 ? [Math.min(INITIAL, images.length)] : [],
  );

  const visible = batchEnds.length > 0 ? Math.min(batchEnds[batchEnds.length - 1], images.length) : 0;
  const remaining = images.length - visible;
  const isAero = theme === 'aerospace';

  const primaryBtn = isAero
    ? 'border-2 border-[#1a1a1a] bg-[#1a1a1a] text-[#e8e6e1] font-aerospace-display hover:bg-[#c41e3a] hover:border-[#c41e3a]'
    : 'border border-[#c9a962]/50 text-[#c9a962] font-medium hover:bg-[#c9a962] hover:text-[#0a0a0a]';
  const secondaryBtn = isAero
    ? 'border-2 border-[#1a1a1a] text-[#1a1a1a] font-aerospace-display hover:border-[#c41e3a] hover:text-[#a51830]'
    : 'border border-[#2a2a2a] text-[var(--ink-secondary)] hover:border-[#c9a962] hover:text-[#c9a962]';
  const cellBorder = isAero
    ? 'border-2 border-[#1a1a1a] bg-[#c4c0b8]'
    : 'border border-[#2a2a2a] group-hover:border-[#c9a962]/50 bg-[#1a1a1a]';

  const loadMore = () => {
    setBatchEnds((prev) => {
      const last = prev[prev.length - 1] ?? 0;
      const next = Math.min(images.length, last + STEP);
      return next > last ? [...prev, next] : prev;
    });
  };

  const showAll = () => {
    setBatchEnds((prev) => {
      const last = prev[prev.length - 1] ?? 0;
      return images.length > last ? [...prev, images.length] : prev;
    });
  };

  return (
    <>
      <div className="space-y-2">
        {batchEnds.map((end, batchIdx) => {
          const start = batchIdx === 0 ? 0 : batchEnds[batchIdx - 1];
          const slice = images.slice(start, end);
          if (slice.length === 0) return null;

          return (
            <div
              key={`${start}-${end}`}
              className="columns-2 md:columns-3 lg:columns-4 xl:columns-5 gap-2"
            >
              {slice.map((image, localIdx) => {
                const index = start + localIdx;
                return (
                  <button
                    key={`${image.src}-${index}`}
                    type="button"
                    className="group relative break-inside-avoid mb-2 cursor-pointer w-full text-left block"
                    onClick={() => onOpen(index)}
                    aria-label={`Open ${title} photo ${index + 1}`}
                  >
                    <div className={`relative overflow-hidden ${cellBorder} transition-all duration-500`}>
                      <img
                        src={image.thumbSrc || image.src}
                        srcSet={
                          image.thumbSrc
                            ? `${image.thumbSrc} 720w, ${image.src} ${image.width || 1920}w`
                            : undefined
                        }
                        sizes={
                          image.thumbSrc
                            ? '(max-width: 767px) 50vw, (max-width: 1023px) 33vw, (max-width: 1279px) 25vw, 20vw'
                            : undefined
                        }
                        alt={`${title} - photo ${index + 1} of ${images.length}`}
                        width={image.width}
                        height={image.height}
                        className="w-full h-auto object-cover object-center group-hover:scale-[1.02] transition-transform duration-700 ease-out"
                        style={{
                          aspectRatio: image.width && image.height ? `${image.width} / ${image.height}` : undefined,
                        }}
                        loading={index < 4 ? 'eager' : 'lazy'}
                        decoding="async"
                        fetchPriority={index < 2 ? 'high' : undefined}
                        onLoad={onImgLoad}
                      />
                      {isAero && (
                        <div className="absolute top-1 left-1 bg-[#1a1a1a] text-[#e8e6e1] text-[10px] px-1.5 py-0.5 font-aerospace-display opacity-90 group-hover:bg-[#c41e3a] transition-colors duration-300">
                          {String(index + 1).padStart(3, '0')}
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    </div>
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>

      {remaining > 0 && (
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={loadMore}
            className={`min-h-[44px] px-5 py-2.5 text-xs tracking-wider uppercase transition-colors ${primaryBtn}`}
          >
            {isAero
              ? `LOAD MORE (+${Math.min(STEP, remaining)})`
              : `Load more (+${Math.min(STEP, remaining)})`}
          </button>
          <button
            type="button"
            onClick={showAll}
            className={`min-h-[44px] px-5 py-2.5 text-xs tracking-wider uppercase transition-colors ${secondaryBtn}`}
          >
            {isAero
              ? `SHOW ALL ${String(images.length).padStart(3, '0')}`
              : `Show all ${images.length}`}
          </button>
        </div>
      )}
    </>
  );
}
