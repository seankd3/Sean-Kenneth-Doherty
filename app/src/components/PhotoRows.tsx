import Photo from '@/components/Photo';
import type { GalleryImage } from '@/lib/gallery-config';
import { cn } from '@/lib/utils';

/** A set this small sits in a single row from tablet up. */
const ONE_ROW_MAX = 5;

interface PhotoRowsProps {
  images: readonly GalleryImage[];
  title: string;
  onOpen: (index: number) => void;
  /** Show the first photo large above the rows. */
  lead?: boolean;
  /** The rows span the window on desktop, so the lead is trimmed to fit the screen. */
  fullBleed?: boolean;
}

/**
 * Every photo, uncropped, in rows that read left to right. Photos grow and
 * shrink by aspect ratio, so each row fills the width at one height. The row
 * height is a share of the container, which sets how many photos fit a row.
 */
export default function PhotoRows({ images, title, onOpen, lead = false, fullBleed = false }: PhotoRowsProps) {
  const first = lead ? 1 : 0;
  const oneRow = images.length - first <= ONE_ROW_MAX;

  const photoButton = (index: number, sizes: string, inRow: boolean) => {
    const image = images[index];
    const aspect = image.width / image.height;
    return (
      <button
        key={image.src}
        type="button"
        className={cn('group block overflow-hidden bg-surface', !inRow && 'w-full')}
        // Scaled by 100 because flex items whose grow factors total under 1 leave the row unfilled.
        style={inRow ? { flex: `${aspect * 100} 1 calc(${aspect} * var(--row))` } : undefined}
        onClick={() => onOpen(index)}
        aria-label={`Open ${title} photo ${index + 1}`}
      >
        <Photo
          photo={image}
          sizes={sizes}
          alt={`${title}, photo ${index + 1} of ${images.length}`}
          className={cn(
            'h-auto w-full object-cover transition-[transform,opacity] duration-500 ease-out group-hover:scale-[1.02] group-active:opacity-80',
            !inRow && fullBleed && 'lg:max-h-[calc(100svh-6rem)]',
          )}
          style={{ aspectRatio: aspect }}
        />
      </button>
    );
  };

  const rowSizes = ({ width, height }: GalleryImage) => {
    const aspect = width / height;
    if (oneRow) return '(max-width: 639px) 100vw, 50vw';
    return `(max-width: 639px) ${aspect > 1 ? 100 : 50}vw, (max-width: 1023px) ${Math.round(aspect * 36)}vw, ${Math.round(aspect * 25)}vw`;
  };

  return (
    <div className="space-y-2 [container-type:inline-size]">
      {lead && photoButton(0, fullBleed ? '100vw' : '(max-width: 1151px) 100vw, 1056px', false)}
      <div
        className={cn(
          'flex flex-wrap items-start gap-2 lg:[--row:20cqw]',
          oneRow ? '[--row:70cqw] sm:flex-nowrap' : '[--row:45cqw] sm:[--row:28cqw]',
        )}
      >
        {images.slice(first).map((image, i) => photoButton(first + i, rowSizes(image), true))}
        {/* Takes the spare width of the last row, so its photos keep the row height. */}
        {!oneRow && <div aria-hidden="true" className="grow-[100000]" />}
      </div>
    </div>
  );
}
