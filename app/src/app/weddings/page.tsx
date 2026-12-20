'use client';

import { useState } from 'react';
import Link from 'next/link';
import WeddingPricingBuilder from '@/components/WeddingPricingBuilder';
import ProgressiveGalleryGrid from '@/components/ProgressiveGalleryGrid';
import GalleryLightbox, { type LightboxPosition } from '@/components/GalleryLightbox';
import AlbumCoverCard from '@/components/AlbumCoverCard';
import Photo from '@/components/Photo';
import Reveal from '@/components/Reveal';
import {
  getCategoryAlbums,
  weddingHeroPhoto as configuredWeddingHero,
  type GalleryImage,
} from '@/lib/gallery-config';
import { weddingAlbums as weddingAlbumContent, weddingsPage, contactHref, getInquiryType } from '@/lib/content';
import { testimonials } from '@/lib/testimonials';
import Testimonials from '@/components/Testimonials';

interface WeddingAlbum {
  id: string;
  couple: string;
  images: readonly GalleryImage[];
  coverImage: GalleryImage | undefined;
  /** Location, date and photo count, as one line. */
  meta: string;
}

const weddingAlbums: WeddingAlbum[] = getCategoryAlbums('weddings').map((album) => {
  const content = weddingAlbumContent.find((a) => a.galleryId === album.id);
  return {
    id: album.id.replace('weddings/', ''),
    couple: content?.title || album.title,
    images: album.images,
    coverImage: album.images[0],
    meta: [content?.location, content?.date, `${album.images.length} photos`].filter(Boolean).join(', '),
  };
});

const lightboxAlbums = weddingAlbums.map((album) => ({ title: album.couple, images: album.images }));
const heroPhoto = configuredWeddingHero ?? weddingAlbums[0]?.coverImage;

export default function WeddingsPage() {
  const [lightboxState, setLightboxState] = useState<LightboxPosition | null>(null);

  return (
    <div className="min-h-screen">
      <section className="relative flex min-h-[82svh] items-end overflow-hidden bg-surface pt-40 sm:pt-48">
        <div className="absolute inset-0">
          <Photo
            photo={heroPhoto}
            sizes="100vw"
            priority
            alt="Wedding photography by Sean Kenneth Doherty"
            className="h-full w-full object-cover"
          />
        </div>
        <div className="relative z-10 w-full bg-gradient-to-t from-canvas via-canvas/85 via-75% to-transparent pb-14 pt-28 sm:pb-20 sm:pt-32">
          <div className="page-column">
            <h1 className="text-display font-medium text-ink">{weddingsPage.hero.title}</h1>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a href="#pricing" className="button-primary">
                View pricing
              </a>
              <a href="#galleries-start" className="button-secondary">
                View galleries
              </a>
            </div>
          </div>
        </div>
      </section>

      <section id="galleries-start" className="page-column page-section">
        <h2 className="mb-8 text-body font-medium text-ink">Galleries</h2>
        <div className="columns-2 gap-6 md:columns-3 lg:columns-4">
          {weddingAlbums.map((album, index) => (
            <Reveal key={album.id} delay={index * 0.05} className="mb-8 break-inside-avoid">
              <AlbumCoverCard
                href={`#gallery-${album.id}`}
                title={album.couple}
                meta={album.meta}
                photo={album.coverImage}
                sizes="(max-width: 767px) 50vw, (max-width: 1023px) 33vw, 25vw"
              />
            </Reveal>
          ))}
        </div>
      </section>

      <WeddingPricingBuilder />

      {weddingAlbums.map((album, albumIndex) => (
        <section key={album.id} id={`gallery-${album.id}`} className="page-column page-section border-t border-line">
          <div className="mb-8">
            <h2 className="text-body font-medium text-ink">{album.couple}</h2>
            <p className="text-small text-ink-quiet">{album.meta}</p>
          </div>
          <ProgressiveGalleryGrid
            images={album.images}
            title={album.couple}
            onOpen={(index) => setLightboxState({ albumIndex, imageIndex: index })}
            theme="dark"
          />
        </section>
      ))}

      <GalleryLightbox albums={lightboxAlbums} position={lightboxState} onChange={setLightboxState} />

      <div className="border-t border-line">
        <Testimonials testimonials={testimonials} title="Kind words from couples" />
      </div>

      <section className="page-column page-section border-t border-line">
        <h2 className="text-body font-medium text-ink">{weddingsPage.cta.title}</h2>
        <p className="mt-2 max-w-prose text-body text-ink-quiet">{weddingsPage.cta.description}</p>
        <Link href={contactHref(weddingsPage.cta.type)} className="button-primary mt-8">
          {getInquiryType(weddingsPage.cta.type).cta}
        </Link>
      </section>
    </div>
  );
}
