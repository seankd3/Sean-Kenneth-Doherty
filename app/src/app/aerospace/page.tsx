'use client';

import { useState } from 'react';
import Link from 'next/link';
import PressLogos from '@/components/PressLogos';
import PhotoStrip from '@/components/PhotoStrip';
import PhotoRows from '@/components/PhotoRows';
import GalleryLightbox, { type LightboxPosition } from '@/components/GalleryLightbox';
import Photo from '@/components/Photo';
import { aerospaceHeroPhoto, resolveSections } from '@/lib/gallery-config';
import { aerospaceLeftOut, aerospacePage, aerospaceSections, contactHref, getInquiryType } from '@/lib/content';

const sections = resolveSections(aerospaceSections, aerospaceLeftOut);
const [exposures] = resolveSections([
  { ...aerospacePage.exposures, photos: aerospacePage.exposures.shots.map((shot) => shot.photo) },
]);
const lightboxAlbums = [...sections, exposures];

export default function AerospacePage() {
  const [lightbox, setLightbox] = useState<LightboxPosition | null>(null);

  return (
    <div className="min-h-screen">
      <section className="relative flex min-h-[80svh] items-end overflow-hidden bg-surface">
        <Photo
          photo={aerospaceHeroPhoto}
          sizes="(max-aspect-ratio: 6/5) 120svh, 100vw"
          priority
          alt={aerospacePage.hero.imageAlt}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="relative w-full bg-gradient-to-t from-scrim/80 via-scrim/40 to-transparent pb-12 pt-32 md:pb-16">
          <div className="page-column">
            <h1 className="text-display text-on-photo">{aerospacePage.hero.title}</h1>
            <p className="mt-3 max-w-prose text-body text-on-photo">{aerospacePage.hero.subtitle}</p>
          </div>
        </div>
      </section>

      <nav aria-label="Photo sections" className="page-column py-6">
        <ul className="flex flex-wrap gap-x-6">
          {sections.map((section) => (
            <li key={section.id}>
              <a href={`#${section.id}`} className="quiet-link inline-block py-2 text-small">
                {section.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {sections.map((section, albumIndex) => {
        const onOpen = (imageIndex: number) => setLightbox({ albumIndex, imageIndex });
        return (
          <section key={section.id} id={section.id} className="pb-16 md:pb-24">
            <div className="page-column border-t border-line pb-8 pt-16 md:pt-24">
              <h2 className="text-body font-medium text-ink">{section.title}</h2>
              <p className="text-body text-ink-quiet">{section.description}</p>
              {section.link && (
                <Link href={section.link.href} className="text-link mt-2 inline-block text-body">
                  {section.link.label}
                </Link>
              )}
            </div>
            {/* Photos run the full window width on desktop. Text stays in the page column. */}
            <div className="page-column lg:max-w-none lg:px-2">
              {section.layout === 'strip' ? (
                <PhotoStrip images={section.images} title={section.title} onOpen={onOpen} />
              ) : (
                <PhotoRows
                  images={section.images}
                  title={section.title}
                  onOpen={onOpen}
                  lead={section.layout === 'lead'}
                />
              )}
            </div>
          </section>
        );
      })}

      <GalleryLightbox albums={lightboxAlbums} position={lightbox} onChange={setLightbox} />

      <section className="pb-16 md:pb-24">
        <div className="page-column border-t border-line pb-8 pt-16 md:pt-24">
          <h2 className="text-body font-medium text-ink">{exposures.title}</h2>
          <p className="text-body text-ink-quiet">{exposures.description}</p>
        </div>
        <div className="page-column lg:max-w-none lg:px-2">
          <PhotoRows
            images={exposures.images}
            title={exposures.title}
            onOpen={(imageIndex) => setLightbox({ albumIndex: sections.length, imageIndex })}
            captions={exposures.shots.map((shot) => (
              <p key={shot.photo} className="pb-6 pr-2 pt-3 text-small text-ink-quiet">
                <span className="block text-body font-medium text-ink">{shot.time}</span>
                <span className="block">{shot.subject}</span>
                <span className="block">{shot.gear}</span>
              </p>
            ))}
          />
        </div>
        <dl className="page-column mt-8 grid gap-8 sm:grid-cols-3">
          {aerospacePage.equipment.map(({ group, items }) => (
            <div key={group}>
              <dt className="mb-2 text-small font-medium text-ink">{group}</dt>
              {items.map((item) => (
                <dd key={item} className="text-small text-ink-quiet">
                  {item}
                </dd>
              ))}
            </div>
          ))}
        </dl>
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
