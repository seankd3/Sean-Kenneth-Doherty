import type { ReactNode } from 'react';
import Photo from '@/components/Photo';
import type { GalleryImage } from '@/lib/gallery-config';
import { cn } from '@/lib/utils';

/** A set this small sits in a single row from tablet up. */
const ONE_ROW_MAX = 5;
/** Lazy photos load at their real width; browsers without `auto` estimate it from the shape. */
const rowSizes = (aspect: number) =>
  `auto, (max-width: 639px) 100vw, ${Math.min(100, Math.max(33, Math.round(aspect * 28)))}vw`;

interface PhotoRowsProps {
  images: readonly GalleryImage[];
  title: string;
  onOpen: (index: number) => void;
  /** Show the first photo large above the rows, trimmed to fit the screen on desktop. */
  lead?: boolean;
  /** Text under each photo, in the same order. */
  captions?: readonly ReactNode[];
}

/**
 * Every photo, uncropped, in rows that read left to right. Photos grow and
 * shrink by aspect ratio, so each row fills the width at one height. The row
 * height is a share of the container, which sets how many photos fit a row.
 */
export default function PhotoRows({ images, title, onOpen, lead = false, captions }: PhotoRowsProps) {
  const first = lead ? 1 : 0;
  const oneRow = images.length - first <= ONE_ROW_MAX;

  const photoItem = (index: number, inRow: boolean) => {
    const image = images[index];
    const aspect = image.width / image.height;
    return (
      <div
        key={image.src}
        // Scaled by 100 because flex items whose grow factors total under 1 leave the row unfilled.
        style={inRow ? { flex: `${aspect * 100} 1 calc(${aspect} * var(--row))` } : undefined}
      >
        <button
          type="button"
          className="group block w-full overflow-hidden bg-surface"
          onClick={() => onOpen(index)}
          aria-label={`Open ${title} photo ${index + 1}`}
        >
          <Photo
            photo={image}
            sizes={inRow ? rowSizes(aspect) : '100vw'}
            alt={`${title}, photo ${index + 1} of ${images.length}`}
            className={cn(
              'h-auto w-full object-cover transition-[transform,opacity] duration-500 ease-out group-hover:scale-[1.02] group-active:opacity-80',
              !inRow && 'lg:max-h-[calc(100svh-6rem)]',
            )}
            style={{ aspectRatio: aspect }}
          />
        </button>
        {captions?.[index]}
      </div>
    );
  };

  return (
    <div className="space-y-2 [container-type:inline-size]">
      {lead && photoItem(0, false)}
      <div
        className={cn(
          'flex flex-wrap items-start gap-2 lg:[--row:20cqw]',
          oneRow ? '[--row:70cqw] sm:flex-nowrap' : '[--row:45cqw] sm:[--row:28cqw]',
        )}
      >
        {images.slice(first).map((_, i) => photoItem(first + i, true))}
        {/* Takes the spare width of the last row, so its photos keep the row height. */}
        {!oneRow && <div aria-hidden="true" className="grow-[100000]" />}
      </div>
    </div>
  );
}
