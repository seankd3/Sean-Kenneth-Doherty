import Link from 'next/link';
import { contactHref, getInquiryType, turnaround } from '@/lib/content';
import Photo from '@/components/Photo';
import { getFirstLandscapeGalleryImage, getGalleryImages } from '@/lib/gallery-config';

export default function LiveMusicPhotographerAustinPage() {
  const hero = getFirstLandscapeGalleryImage('events/beach-house-concert') ?? { src: '/og-image.jpg' };
  const samples = getGalleryImages('events/beach-house-concert').slice(0, 6);

  return (
    <>
      <section className="relative flex min-h-[70svh] items-end overflow-hidden bg-surface">
        <Photo
          photo={hero}
          sizes="100vw"
          priority
          alt="Live music photography in Austin"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="relative w-full bg-gradient-to-t from-scrim/80 via-scrim/50 to-transparent pb-12 pt-32 md:pb-16">
          <div className="page-column">
            <h1 className="text-display text-on-photo">Live music photographer in Austin, TX</h1>
            <p className="mt-4 max-w-prose text-body text-on-photo/90">
              Club shows, festivals and tour stops. {turnaround.event}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href={contactHref('event')} className="button-primary">
                {getInquiryType('event').verb}
              </Link>
              <Link href="/austin-event-concert-photographer/" className="button-on-photo">
                All event coverage
              </Link>
            </div>
          </div>
        </div>
      </section>

      {samples.length > 0 && (
        <section className="page-section">
          <div className="page-column columns-2 gap-3 md:columns-3">
            {samples.map((img, i) => (
              <Photo
                key={img.id}
                photo={img}
                sizes="(max-width: 767px) 50vw, 33vw"
                alt={`Live music photo ${i + 1}`}
                className="mb-3 block h-auto w-full break-inside-avoid"
                style={img.width && img.height ? { aspectRatio: `${img.width} / ${img.height}` } : undefined}
              />
            ))}
          </div>
        </section>
      )}

      <section className="page-section border-t border-line">
        <div className="page-column">
          <p className="max-w-prose text-body text-ink-quiet">
            Artists, venues, promoters and brands: tell me the room and what you need delivered.
          </p>
          <Link href={contactHref('event')} className="button-primary mt-8">
            {getInquiryType('event').verb}
          </Link>
        </div>
      </section>
    </>
  );
}
