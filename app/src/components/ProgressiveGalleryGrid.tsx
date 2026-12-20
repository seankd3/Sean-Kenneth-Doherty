'use client';

import { useState } from 'react';
import Photo from '@/components/Photo';
import type { GalleryImage } from '@/lib/gallery-config';

const INITIAL = 12;
const STEP = 24;
const GRID_SIZES =
  '(max-width: 767px) 50vw, (max-width: 1023px) 33vw, (max-width: 1279px) 25vw, 20vw';

interface ProgressiveGalleryGridProps {
  images: readonly GalleryImage[];
  title: string;
  onOpen: (index: number) => void;
  /** Accepted for older callers; colors come from the page's data-theme. */
  theme?: 'dark' | 'light' | 'aerospace';
  onImgLoad?: (e: React.SyntheticEvent<HTMLImageElement>) => void;
}

/**
 * Masonry grid that appends new batches below existing ones so clicking
 * "Load more" or "Show all" never reshuffles photos already on screen. Each
 * cell reserves its photo's aspect ratio, so loading never moves the grid.
 */
export default function ProgressiveGalleryGrid({ images, title, onOpen, onImgLoad }: ProgressiveGalleryGridProps) {
  const [batchEnds, setBatchEnds] = useState<number[]>(() =>
    images.length > 0 ? [Math.min(INITIAL, images.length)] : [],
  );

  const visible = batchEnds.length > 0 ? Math.min(batchEnds[batchEnds.length - 1], images.length) : 0;
  const remaining = images.length - visible;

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
            <div key={`${start}-${end}`} className="columns-2 gap-2 md:columns-3 lg:columns-4 xl:columns-5">
              {slice.map((image, localIdx) => {
                const index = start + localIdx;
                return (
                  <button
                    key={`${image.src}-${index}`}
                    type="button"
                    className="group mb-2 block w-full break-inside-avoid overflow-hidden bg-surface text-left"
                    onClick={() => onOpen(index)}
                    aria-label={`Open ${title} photo ${index + 1}`}
                  >
                    <Photo
                      photo={image}
                      sizes={GRID_SIZES}
                      alt={`${title}, photo ${index + 1} of ${images.length}`}
                      className="h-auto w-full object-cover transition-[transform,opacity] duration-500 ease-out group-hover:scale-[1.02] group-active:opacity-80"
                      style={{
                        aspectRatio: image.width && image.height ? `${image.width} / ${image.height}` : undefined,
                      }}
                      onLoad={onImgLoad}
                    />
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>

      {remaining > 0 && (
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button type="button" onClick={loadMore} className="button-secondary">
            Load {Math.min(STEP, remaining)} more
          </button>
          <button type="button" onClick={showAll} className="button-secondary">
            Show all {images.length}
          </button>
        </div>
      )}
    </>
  );
}
