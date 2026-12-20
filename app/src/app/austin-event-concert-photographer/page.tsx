import Link from 'next/link';
import { contactHref, getInquiryType, serviceArea, turnaround } from '@/lib/content';
import Photo from '@/components/Photo';
import { getFirstGalleryImage, getFirstLandscapeGalleryImage, getGalleryImages } from '@/lib/gallery-config';

const coverage = [
  { title: 'Concerts and festivals', body: 'Stage, crowd and the moments between songs.' },
  { title: 'Private and brand events', body: 'Corporate nights, launches and celebrations, covered candidly.' },
  { title: 'Performance arts', body: 'Fire, dance and theatrical light, with long exposures when motion is the story.' },
];

export default function AustinEventConcertPhotographerPage() {
  const hero =
    getFirstLandscapeGalleryImage('events/beach-house-concert') ??
    getFirstGalleryImage('events/fire-dancer') ??
    { src: '/og-image.jpg' };

  const samples = [
    ...getGalleryImages('events/beach-house-concert').slice(0, 3),
    ...getGalleryImages('events/fire-dancer').slice(0, 3),
  ];

  return (
    <>
      <section className="relative flex min-h-[70svh] items-end overflow-hidden bg-surface">
        <Photo
          photo={hero}
          sizes="100vw"
          priority
          alt="Austin concert and event photography by Sean Kenneth Doherty"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="relative w-full bg-gradient-to-t from-scrim/80 via-scrim/50 to-transparent pb-12 pt-32 md:pb-16">
          <div className="page-column">
            <h1 className="text-display text-on-photo">Event and concert photographer in Austin</h1>
            <p className="mt-4 max-w-prose text-body text-on-photo/90">
              Live music, festivals, private parties and brand events.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href={contactHref('event')} className="button-primary">
                {getInquiryType('event').verb}
              </Link>
              <Link href="/events/" className="button-on-photo">
                Event galleries
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="page-section">
        <div className="page-column grid gap-8 md:grid-cols-3">
          {coverage.map((item) => (
            <div key={item.title}>
              <h2 className="text-body font-medium text-ink">{item.title}</h2>
              <p className="mt-2 text-body text-ink-quiet">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      {samples.length > 0 && (
        <section className="page-section border-t border-line">
          <div className="page-column columns-2 gap-3 md:columns-3">
            {samples.map((img, i) => (
              <Photo
                key={img.src}
                photo={img}
                sizes="(max-width: 767px) 50vw, 33vw"
                alt={`Event photography sample ${i + 1}`}
                className="mb-3 block h-auto w-full break-inside-avoid"
                style={img.width && img.height ? { aspectRatio: `${img.width} / ${img.height}` } : undefined}
              />
            ))}
          </div>
        </section>
      )}

      <section className="page-section border-t border-line">
        <div className="page-column">
          <h2 className="text-body font-medium text-ink">Tell me the venue and the date</h2>
          <p className="mt-2 max-w-prose text-body text-ink-quiet">
            Promo stills, full night coverage or a short set for social. {turnaround.event} {serviceArea.summary}{' '}
            {serviceArea.travel}
          </p>
          <Link href={contactHref('event')} className="button-primary mt-8">
            {getInquiryType('event').verb}
          </Link>
        </div>
      </section>
    </>
  );
}
