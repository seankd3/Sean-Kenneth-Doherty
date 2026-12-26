'use client';

import { useState } from 'react';
import Photo from '@/components/Photo';
import type { GalleryImage } from '@/lib/gallery-config';
import { cn } from '@/lib/utils';

const INITIAL = 12;
const STEP = 24;
/** A grid this small reads better as one row of equal height. */
const ROW_MAX = 4;
const GRID_SIZES =
  '(max-width: 767px) 50vw, (max-width: 1023px) 33vw, (max-width: 1279px) 25vw, 20vw';
const FULL_BLEED_GRID_SIZES =
  '(max-width: 767px) 50vw, (max-width: 1023px) 33vw, (max-width: 1535px) 25vw, 20vw';

interface ProgressiveGalleryGridProps {
  images: readonly GalleryImage[];
  title: string;
  onOpen: (index: number) => void;
  /** Show the first photo large above the grid. */
  lead?: boolean;
  /** The grid spans the window on desktop, so the lead is trimmed to fit the screen and wide windows get a fifth column. */
  fullBleed?: boolean;
  onImgLoad?: (e: React.SyntheticEvent<HTMLImageElement>) => void;
}

const aspect = (image: GalleryImage) => image.width / image.height;

/**
 * Masonry grid that appends new batches below existing ones so clicking
 * "Load more" or "Show all" never reshuffles photos already on screen. Each
 * cell reserves its photo's aspect ratio, so loading never moves the grid.
 */
export default function ProgressiveGalleryGrid({ images, title, onOpen, lead = false, fullBleed = false, onImgLoad }: ProgressiveGalleryGridProps) {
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

  const photoButton = (index: number, sizes: string, layout?: { className?: string; imgClassName?: string; flexGrow?: number }) => {
    const image = images[index];
    return (
      <button
        key={image.src}
        type="button"
        className={cn('group block w-full overflow-hidden bg-surface text-left', layout?.className)}
        style={layout?.flexGrow ? { flexGrow: layout.flexGrow } : undefined}
        onClick={() => onOpen(index)}
        aria-label={`Open ${title} photo ${index + 1}`}
      >
        <Photo
          photo={image}
          sizes={sizes}
          alt={`${title}, photo ${index + 1} of ${images.length}`}
          className={cn(
            'h-auto w-full object-cover transition-[transform,opacity] duration-500 ease-out group-hover:scale-[1.02] group-active:opacity-80',
            layout?.imgClassName,
          )}
          style={{ aspectRatio: aspect(image) }}
          onLoad={onImgLoad}
        />
      </button>
    );
  };

  const first = lead ? 1 : 0;
  const isRow = images.length - first <= ROW_MAX;

  return (
    <>
      <div className="space-y-2">
        {lead &&
          images.length > 0 &&
          (fullBleed
            ? photoButton(0, '100vw', { imgClassName: 'lg:max-h-[calc(100svh-6rem)]' })
            : photoButton(0, '(max-width: 1151px) 100vw, 1056px'))}
        {isRow ? (
          <div className="flex flex-col gap-2 sm:flex-row">
            {images.slice(first).map((image, i) =>
              // Growing by aspect ratio gives every photo in the row the same height.
              photoButton(first + i, '(max-width: 639px) 100vw, 50vw', { className: 'sm:w-0', flexGrow: aspect(image) }),
            )}
          </div>
        ) : (
          batchEnds.map((end, batchIdx) => {
            const start = batchIdx === 0 ? first : batchEnds[batchIdx - 1];
            return (
              <div key={`${start}-${end}`} className={cn('columns-2 gap-2 md:columns-3 lg:columns-4', fullBleed ? '2xl:columns-5' : !lead && 'xl:columns-5')}>
                {images
                  .slice(start, end)
                  .map((_, i) => photoButton(start + i, fullBleed ? FULL_BLEED_GRID_SIZES : GRID_SIZES, { className: 'mb-2 break-inside-avoid' }))}
              </div>
            );
          })
        )}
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
