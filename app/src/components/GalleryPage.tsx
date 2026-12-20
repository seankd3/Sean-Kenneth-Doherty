'use client';

import { useState } from 'react';
import Link from 'next/link';
import { contactHref, getInquiryType, type InquiryTypeId } from '@/lib/content';
import type { GalleryImage } from '@/lib/gallery-config';
import AlbumCoverCard from '@/components/AlbumCoverCard';
import GalleryLightbox, { type LightboxPosition } from '@/components/GalleryLightbox';
import Photo from '@/components/Photo';
import ProgressiveGalleryGrid from '@/components/ProgressiveGalleryGrid';
import Reveal from '@/components/Reveal';

export interface GalleryPageAlbum {
  id: string;
  title: string;
  /** One quiet fact under the title, such as the place. */
  meta?: string;
  images: readonly GalleryImage[];
  coverImage: GalleryImage | undefined;
}

interface GalleryPageProps {
  title: string;
  heroPhoto: GalleryImage | undefined;
  heroAlt: string;
  albums: readonly GalleryPageAlbum[];
  cta: { title: string; description?: string; type: InquiryTypeId };
}

/**
 * A portfolio category page: a photograph with the page title, album covers
 * when there is more than one album, each album's grid, and one way to book.
 * Albums without photos are left out; a page with none says so.
 */
export default function GalleryPage({ title, heroPhoto, heroAlt, albums: allAlbums, cta }: GalleryPageProps) {
  const albums = allAlbums.filter((album) => album.images.length > 0);
  const [lightbox, setLightbox] = useState<LightboxPosition | null>(null);

  return (
    <>
      <section className="relative flex min-h-[70svh] items-end overflow-hidden bg-surface">
        <Photo photo={heroPhoto} sizes="100vw" priority alt={heroAlt} className="absolute inset-0 h-full w-full object-cover" />
        <div className="relative w-full bg-gradient-to-t from-scrim/80 via-scrim/40 to-transparent pb-12 pt-32 md:pb-16">
          <div className="page-column">
            <h1 className="text-display text-on-photo">{title}</h1>
          </div>
        </div>
      </section>

      {albums.length > 1 && (
        <section className="page-section">
          <div className="page-column columns-1 gap-6 sm:columns-2">
            {albums.map((album, index) => (
              <Reveal key={album.id} delay={index * 0.05} className="mb-8 break-inside-avoid">
                <AlbumCoverCard
                  href={`#gallery-${album.id}`}
                  title={album.title}
                  meta={album.meta ?? ''}
                  photo={album.coverImage}
                  sizes="(max-width: 639px) 100vw, 50vw"
                />
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {albums.length === 0 && (
        <section className="page-section">
          <p className="page-column text-body text-ink-quiet">No photos here yet.</p>
        </section>
      )}

      {albums.map((album, albumIndex) => (
        <section key={album.id} id={`gallery-${album.id}`} className="page-section border-t border-line">
          <div className="page-column">
            <h2 className="text-body font-medium text-ink">{album.title}</h2>
            {album.meta && <p className="text-small text-ink-quiet">{album.meta}</p>}
            <div className="mt-6">
              <ProgressiveGalleryGrid
                images={album.images}
                title={album.title}
                onOpen={(imageIndex) => setLightbox({ albumIndex, imageIndex })}
              />
            </div>
          </div>
        </section>
      ))}

      <GalleryLightbox albums={albums} position={lightbox} onChange={setLightbox} />

      <section className="page-section border-t border-line">
        <div className="page-column">
          <h2 className="text-body font-medium text-ink">{cta.title}</h2>
          {cta.description && <p className="mt-2 max-w-prose text-body text-ink-quiet">{cta.description}</p>}
          <Link href={contactHref(cta.type)} className="button-primary mt-8">
            {getInquiryType(cta.type).cta}
          </Link>
        </div>
      </section>
    </>
  );
}
