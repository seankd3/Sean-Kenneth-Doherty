import Photo, { type PhotoSource } from '@/components/Photo';

interface AlbumCoverCardProps {
  href: string;
  title: string;
  meta: string;
  photo: PhotoSource | null | undefined;
  sizes: string;
}

/**
 * Quiet editorial album cover card for category overview grids.
 * Keeps the cover photograph clean without dark scrims or text overlays,
 * placing the album title and metadata directly beneath the frame.
 */
export default function AlbumCoverCard({
  href,
  title,
  meta,
  photo,
  sizes,
}: AlbumCoverCardProps) {
  return (
    <a
      href={href}
      aria-label={`View ${title} gallery`}
      className="group block w-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a962] focus-visible:ring-offset-4 focus-visible:ring-offset-[#0f0f0f]"
    >
      <div className="relative overflow-hidden border border-white/[0.08] bg-[#141414] transition-colors duration-500 group-hover:border-[#c9a962]/50">
        <Photo
          photo={photo}
          sizes={sizes}
          alt={title}
          className="block w-full h-auto object-contain transition-transform duration-700 ease-out group-hover:scale-[1.02]"
          style={
            photo?.width && photo?.height
              ? { aspectRatio: `${photo.width} / ${photo.height}` }
              : undefined
          }
        />
      </div>
      <div className="pt-3 pb-2">
        <h3 className="font-wedding-display text-xl md:text-2xl text-[var(--ink)] transition-colors duration-300 group-hover:text-[#c9a962]">
          {title}
        </h3>
        <p className="mt-1 text-xs tracking-[0.12em] uppercase text-[var(--ink-muted)]">
          {meta}
        </p>
      </div>
    </a>
  );
}
