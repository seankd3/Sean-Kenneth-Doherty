import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { contactHref, getInquiryType, serviceArea, turnaround } from '@/lib/content';
import Photo from '@/components/Photo';
import {
  getFirstGalleryImage,
  getFirstLandscapeGalleryImage,
  getGalleryImages,
} from '@/lib/gallery-config';

export default function AustinEventConcertPhotographerPage() {
  const hero =
    getFirstLandscapeGalleryImage('events/beach-house-concert') ??
    getFirstGalleryImage('events/fire-dancer') ??
    { src: '/og-image.jpg' };

  const samples = [
    ...getGalleryImages('events/beach-house-concert').slice(0, 3),
    ...getGalleryImages('events/fire-dancer').slice(0, 3),
  ].slice(0, 6);

  return (
    <div className="bg-[#0a0a0a] min-h-screen">
      <section className="relative min-h-[70svh] flex items-end overflow-hidden pt-36 sm:pt-44">
        <Photo
          photo={hero}
          sizes="100vw"
          priority
          alt="Austin concert and event photography by Sean Kenneth Doherty"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="relative z-10 w-full bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/85 via-75% to-transparent pt-28 pb-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
            <h1 className="font-wedding-display text-4xl md:text-6xl lg:text-7xl text-[var(--ink)] mb-6">
              Event &amp; concert photographer
              <br />
              <span className="text-[#c9a962]">for nights that move</span>
            </h1>
            <p className="text-[#d4d0c8] text-lg md:text-xl max-w-2xl mb-8 leading-relaxed">
              Live music, festivals, private parties, and brand events. I chase stage light, crowd
              energy and the quiet beats between songs.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href={contactHref('event')}
                className="inline-flex items-center justify-center bg-[#c9a962] text-[#0a0a0a] px-8 py-4 text-xs sm:text-sm tracking-[0.14em] uppercase font-medium hover:bg-[#f4f1ea] transition-colors"
              >
                {getInquiryType('event').verb}
                <ArrowRight size={16} className="ml-2" />
              </Link>
              <Link
                href="/events"
                className="inline-flex items-center justify-center border border-white/30 bg-[#0a0a0a]/45 text-[var(--ink)] px-8 py-4 text-xs sm:text-sm tracking-[0.14em] uppercase hover:border-[#c9a962] hover:text-[#c9a962] transition-colors"
              >
                View event galleries
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-6">
          {[
            {
              num: '01',
              title: 'Concerts & festivals',
              body: 'Stage presence, crowd heat, and the frames that make a setlist look like a film still.',
            },
            {
              num: '02',
              title: 'Private & brand events',
              body: 'Corporate nights, launches and celebrations. Candid coverage that stays out of the way.',
            },
            {
              num: '03',
              title: 'Performance arts',
              body: 'Fire, dance, and theatrical light. Long exposures when the motion is the story.',
            },
          ].map((item) => (
            <div key={item.title} className="border border-white/10 bg-[#101010] p-6">
              <p className="font-wedding-display text-xl text-[#c9a962]/85 pb-2 mb-3 border-b border-white/10">
                {item.num}
              </p>
              <h2 className="font-wedding-display text-2xl text-[var(--ink)] mb-3">{item.title}</h2>
              <p className="text-[var(--ink-secondary)] text-sm leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      {samples.length > 0 && (
        <section className="px-4 sm:px-6 lg:px-8 py-12 md:py-16 bg-[#0f0f0f] border-y border-white/10">
          <div className="max-w-6xl mx-auto">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
              <div>
                <h2 className="font-wedding-display text-3xl md:text-4xl text-[var(--ink)]">
                  Energy, light, atmosphere
                </h2>
              </div>
              <Link
                href="/events"
                className="text-xs tracking-[0.14em] uppercase text-[var(--ink-secondary)] hover:text-[#c9a962] transition-colors inline-flex items-center"
              >
                Full event galleries
                <ArrowRight size={14} className="ml-2" />
              </Link>
            </div>
            <div className="columns-2 md:columns-3 gap-2 md:gap-3">
              {samples.map((img, i) => (
                <div key={img.src} className="break-inside-avoid mb-2 md:mb-3 overflow-hidden border border-white/10 bg-[#111]">
                  <Photo
                    photo={img}
                    sizes="(max-width: 767px) 50vw, 33vw"
                    alt={`Event photography sample ${i + 1}`}
                    className="w-full h-auto block"
                    style={{ aspectRatio: img.width && img.height ? `${img.width} / ${img.height}` : undefined }}
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="px-4 sm:px-6 lg:px-8 py-16 md:py-20">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="font-wedding-display text-3xl md:text-5xl text-white mb-6">
            Tell me the venue. I&apos;ll bring the light.
          </h2>
          <p className="text-[#a0a0a0] mb-8 leading-relaxed">
            Share the date, the room and what you need delivered: promo stills, full night coverage
            or a tight set for social. {turnaround.event} {serviceArea.summary}{' '}
            {serviceArea.travel}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href={contactHref('event')}
              className="inline-flex items-center justify-center bg-[#c9a962] text-[#0a0a0a] px-8 py-4 text-sm tracking-wider uppercase font-medium hover:bg-white transition-colors"
            >
              {getInquiryType('event').verb}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
