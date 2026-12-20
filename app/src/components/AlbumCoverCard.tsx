import Photo, { type PhotoSource } from '@/components/Photo';

interface AlbumCoverCardProps {
  href: string;
  title: string;
  meta?: string;
  photo: PhotoSource | null | undefined;
  sizes: string;
}

/** An album cover for category grids: the photograph, then its title and meta below the frame. */
export default function AlbumCoverCard({ href, title, meta, photo, sizes }: AlbumCoverCardProps) {
  return (
    <a href={href} aria-label={`View ${title} gallery`} className="group block w-full text-left">
      <div className="overflow-hidden bg-surface">
        <Photo
          photo={photo}
          sizes={sizes}
          alt={title}
          className="block h-auto w-full object-contain transition-[transform,opacity] duration-500 ease-out group-hover:scale-[1.02] group-active:opacity-80"
          style={photo?.width && photo?.height ? { aspectRatio: `${photo.width} / ${photo.height}` } : undefined}
        />
      </div>
      <h3 className="mt-3 text-body font-medium text-ink underline-offset-4 group-hover:underline">{title}</h3>
      {meta && <p className="text-small text-ink-quiet">{meta}</p>}
    </a>
  );
}
