import Photo from '@/components/Photo';
import type { GalleryImage } from '@/lib/gallery-config';

interface PhotoStripProps {
  images: readonly GalleryImage[];
  title: string;
  onOpen: (index: number) => void;
}

/** Frames of one sequence side by side, scrolled sideways. */
export default function PhotoStrip({ images, title, onOpen }: PhotoStripProps) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-4">
      {images.map((image, index) => (
        <button
          key={image.src}
          type="button"
          className="group relative isolate block h-96 focus-visible:-outline-offset-2 shrink-0 bg-surface lg:h-[32rem]"
          onClick={() => onOpen(index)}
          aria-label={`Open ${title} photo ${index + 1}`}
        >
          <Photo
            photo={image}
            sizes="(max-width: 1023px) 256px, 340px"
            alt={`${title}, photo ${index + 1} of ${images.length}`}
            className="relative -z-10 h-full w-auto transition-opacity duration-150 group-active:opacity-80"
          />
        </button>
      ))}
    </div>
  );
}
