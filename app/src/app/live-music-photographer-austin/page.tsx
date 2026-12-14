import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { contactHref, getInquiryType, turnaround } from '@/lib/content';
import Photo from '@/components/Photo';
import { getFirstLandscapeGalleryImage, getGalleryImages } from '@/lib/gallery-config';

export default function LiveMusicPhotographerAustinPage() {
  const hero = getFirstLandscapeGalleryImage('events/beach-house-concert') ?? { src: '/og-image.jpg' };
  const samples = getGalleryImages('events/beach-house-concert').slice(0, 6);

  return (
    <div className="bg-[#0a0a0a] min-h-screen">
      <section className="relative min-h-[70svh] flex items-end overflow-hidden pt-36 sm:pt-44">
        <Photo
          photo={hero}
          sizes="100vw"
          priority
          alt="Live music photography in Austin"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="relative z-10 w-full bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/85 via-75% to-transparent pt-28 pb-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
            <h1 className="font-wedding-display text-4xl md:text-6xl text-[var(--ink)] mb-6">
              Live music photographer
              <br />
              <span className="text-[#c9a962]">in Austin, TX</span>
            </h1>
            <p className="text-[#d4d0c8] text-lg max-w-2xl mb-8">
              Club shows, festivals, and tour stops. I shoot the stage, the pit, and the faces that
              make a night. {turnaround.event}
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
                href="/austin-event-concert-photographer"
                className="inline-flex items-center justify-center border border-white/30 bg-[#0a0a0a]/45 text-[var(--ink)] px-8 py-4 text-xs sm:text-sm tracking-[0.14em] uppercase hover:border-[#c9a962] hover:text-[#c9a962] transition-colors"
              >
                All events coverage
              </Link>
            </div>
          </div>
        </div>
      </section>

      {samples.length > 0 && (
        <section className="px-4 py-12 max-w-6xl mx-auto">
          <div className="columns-2 md:columns-3 gap-2 md:gap-3">
            {samples.map((img, i) => (
              <div key={img.id} className="break-inside-avoid mb-2 md:mb-3 overflow-hidden border border-white/10 bg-[#111]">
                <Photo
                  photo={img}
                  sizes="(max-width: 767px) 50vw, 33vw"
                  alt={`Live music photo ${i + 1}`}
                  className="w-full h-auto block"
                  style={{ aspectRatio: img.width && img.height ? `${img.width} / ${img.height}` : undefined }}
                />
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="px-4 py-16 text-center border-t border-white/10">
        <p className="text-[#a0a0a0] max-w-xl mx-auto mb-8">
          Artists, venues, promoters and brands: tell me the room and the deliverable list.
        </p>
        <Link
          href={contactHref('event')}
          className="inline-flex items-center bg-[#c9a962] text-[#0a0a0a] px-10 py-4 text-sm tracking-wider uppercase font-medium hover:bg-white transition-colors"
        >
          {getInquiryType('event').verb}
        </Link>
      </section>
    </div>
  );
}
