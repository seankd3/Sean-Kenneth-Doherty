'use client';

import { useState } from 'react';
import Link from 'next/link';
import PressLogos from '@/components/PressLogos';
import ProgressiveGalleryGrid from '@/components/ProgressiveGalleryGrid';
import GalleryLightbox, { type LightboxPosition } from '@/components/GalleryLightbox';
import Photo from '@/components/Photo';
import Reveal from '@/components/Reveal';
import {
  aerospaceHeroPhoto,
  getAlbumCoverImage,
  getGalleryImages,
  type GalleryImage,
} from '@/lib/gallery-config';
import {
  aerospaceAlbums as aerospaceAlbumContent,
  aerospacePage,
  career,
  contactHref,
  getInquiryType,
} from '@/lib/content';

interface AerospaceAlbum {
  id: string;
  title: string;
  description: string;
  images: readonly GalleryImage[];
  coverImage: GalleryImage | undefined;
  specs: string[];
}

// Album metadata comes from the content layer, images from the gallery config.
const aerospaceAlbums: AerospaceAlbum[] = aerospaceAlbumContent.map((content) => ({
  id: content.id,
  title: content.title,
  description: content.description,
  images: getGalleryImages(content.galleryId),
  coverImage: getAlbumCoverImage(content.galleryId),
  specs: content.specs,
}));

export default function AerospacePage() {
  const [lightboxState, setLightboxState] = useState<LightboxPosition | null>(null);
  const aerospaceInquiry = getInquiryType('aerospace');

  return (
    <div className="min-h-screen">
      <section className="page-column page-section grid grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-12">
        <div className="relative aspect-[4/5] max-h-[78svh] w-full overflow-hidden bg-surface">
          <Photo
            photo={aerospaceHeroPhoto}
            sizes="(max-width: 1023px) calc(100vw - 40px), 560px"
            priority
            alt={aerospacePage.hero.imageAlt}
            className="absolute inset-0 h-full w-full object-cover"
          />
        </div>
        <div>
          <h1 className="text-display font-medium text-ink">{aerospacePage.hero.title}</h1>
          <p className="mt-4 max-w-prose text-body text-ink">{aerospacePage.hero.subtitle}</p>
          <p className="mt-2 max-w-prose text-body text-ink-quiet">{career.avionicsForPhotoClients}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href="#albums" className="button-primary">
              View galleries
            </a>
            <Link href={contactHref('aerospace')} className="button-secondary">
              {aerospaceInquiry.verb}
            </Link>
          </div>
        </div>
      </section>

      <section id="albums" className="page-column page-section border-t border-line">
        <h2 className="mb-8 text-body font-medium text-ink">Galleries</h2>
        <div className="flex flex-col gap-6">
          {aerospaceAlbums.map((album, index) => {
            // Show the full frame for portrait or ultrawide covers.
            const ratio =
              album.coverImage?.width && album.coverImage?.height
                ? album.coverImage.width / album.coverImage.height
                : 1.5;
            const useContain = Math.abs(ratio - 1.5) > 0.35;
            return (
              <Reveal key={album.id} delay={index * 0.05}>
                <a
                  href={`#gallery-${album.id}`}
                  className="group grid grid-cols-1 border border-line bg-surface transition-colors hover:border-line-strong active:border-ink lg:grid-cols-2"
                >
                  <div className="flex flex-col gap-2 p-6">
                    <h3 className="text-body font-medium text-ink underline-offset-4 group-hover:underline">
                      {album.title}
                    </h3>
                    <p className="text-small text-ink-quiet">{album.description}</p>
                    <p className="text-small text-ink-quiet">
                      {[...album.specs, `${album.images.length} photos`].join(', ')}
                    </p>
                  </div>
                  <div className="relative aspect-[3/2] overflow-hidden bg-canvas">
                    <Photo
                      photo={album.coverImage}
                      sizes="(max-width: 1023px) calc(100vw - 40px), 560px"
                      alt={album.title}
                      className={`absolute inset-0 h-full w-full ${useContain ? 'object-contain p-2' : 'object-cover'}`}
                    />
                  </div>
                </a>
              </Reveal>
            );
          })}
        </div>
      </section>

      {aerospaceAlbums.map((album, albumIndex) => (
        <section
          key={album.id}
          id={`gallery-${album.id}`}
          className="page-column page-section border-t border-line"
        >
          <h2 className="mb-8 text-body font-medium text-ink">{album.title}</h2>
          <ProgressiveGalleryGrid
            images={album.images}
            title={album.title}
            onOpen={(index) => setLightboxState({ albumIndex, imageIndex: index })}
            theme="aerospace"
          />
        </section>
      ))}

      <GalleryLightbox albums={aerospaceAlbums} position={lightboxState} onChange={setLightboxState} />

      <section className="page-column page-section border-t border-line">
        <h2 className="mb-8 text-body font-medium text-ink">Equipment</h2>
        <ul className="grid grid-cols-1 border-t border-line sm:grid-cols-2 sm:gap-x-12">
          {aerospacePage.equipment.map((item) => (
            <li key={item.name} className="flex items-baseline justify-between gap-4 border-b border-line py-3">
              <span className="text-body text-ink">{item.name}</span>
              <span className="text-right text-small text-ink-quiet">
                {item.destroyed ? `${item.type}, destroyed` : item.type}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="page-column page-section border-t border-line">
        <PressLogos theme="light" />
      </section>

      <section className="page-column page-section border-t border-line">
        <h2 className="text-body font-medium text-ink">{aerospacePage.cta.title}</h2>
        <p className="mt-2 max-w-prose text-body text-ink-quiet">{aerospacePage.cta.description}</p>
        <Link href={contactHref(aerospacePage.cta.type)} className="button-primary mt-8">
          {getInquiryType(aerospacePage.cta.type).cta}
        </Link>
      </section>
    </div>
  );
}
