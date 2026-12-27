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

      <GalleryLightbox albums={sections} position={lightbox} onChange={setLightbox} />

      <section className="page-column page-section border-t border-line">
        <h2 className="mb-8 text-body font-medium text-ink">Equipment</h2>
        <div className="grid gap-x-12 gap-y-10 lg:grid-cols-3">
          {aerospacePage.equipment.map(({ group, items }) => (
            <div key={group}>
              <h3 className="border-b border-line-strong pb-3 text-small text-ink-quiet">{group}</h3>
              <ul>
                {items.map((item) => (
                  <li key={item.name} className="flex items-baseline justify-between gap-4 border-b border-line py-3">
                    <span className="text-body text-ink">{item.name}</span>
                    <span className="text-right text-small text-ink-quiet">{item.note}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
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
