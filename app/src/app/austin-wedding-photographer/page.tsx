import Link from 'next/link';
import {
  weddingsPage,
  bookingLine,
  contactHref,
  getInquiryType,
  serviceArea,
  startingPrice,
} from '@/lib/content';
import Photo from '@/components/Photo';
import { homeHeroPhoto, requireGalleryImage } from '@/lib/gallery-config';

/** Frames shown inline, picked from the existing wedding galleries. */
const featuredFrames: Array<[album: string, imageId: string]> = [
  ['weddings/catskills-wedding', 'wedding-1'],
  ['weddings/hudson-valley-wedding', 'mg-0117'],
  ['weddings/lauren-elphin', 'lauren-elphin-0024'],
  ['weddings/catskills-wedding', 'wedding-15'],
  ['weddings/nicole-kawame', 'nicole-kawame'],
  ['weddings/hudson-valley-wedding', 'mg-0145'],
  ['weddings/rachel-andrew', 'rachel-andrew-12'],
  ['weddings/lauren-elphin', 'lauren-elphin-2'],
  ['weddings/nicole-kawame', 'nicole-kawame-9085'],
];

const frames = featuredFrames.map(([album, imageId]) => requireGalleryImage(album, imageId));

const approach = [
  {
    title: 'Emotion first',
    body: 'I shoot like a guest who happens to have a camera: present, quiet when it matters, and ready for the real laugh.',
  },
  {
    title: 'Photo and film',
    body: 'Still photography and cinematic coverage, so the day holds up in both frames and motion.',
  },
  {
    title: 'Austin, Los Angeles and travel',
    body: `${serviceArea.summary} ${serviceArea.weddingTravel}`,
  },
];

export default function AustinWeddingPhotographerPage() {
  const wedding = getInquiryType('wedding');

  return (
    <div className="min-h-screen">
      <section className="relative flex min-h-[72svh] items-end overflow-hidden bg-surface pt-36 sm:pt-44">
        <Photo
          photo={homeHeroPhoto}
          sizes="100vw"
          priority
          alt="Austin wedding photography by Sean Kenneth Doherty"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="relative z-10 w-full bg-gradient-to-t from-canvas via-canvas/85 via-75% to-transparent pb-16 pt-28">
          <div className="page-column">
            <h1 className="text-display font-medium text-ink">Austin wedding photographer</h1>
            <p className="mt-4 max-w-prose text-body text-ink">
              Documentary-style wedding photography and cinematography based in Austin.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href={contactHref('wedding')} className="button-primary">
                {wedding.verb}
              </Link>
              <Link href="/pricing" className="button-secondary">
                Collections from {startingPrice}
              </Link>
            </div>
            <p className="mt-4 text-small text-ink-quiet">{bookingLine}.</p>
          </div>
        </div>
      </section>

      {frames.length > 0 && (
        <section className="page-column page-section" aria-label="Wedding photographs">
          <div className="columns-2 gap-3 md:columns-3 [&>*]:mb-3">
            {frames.map((img) => (
              <Photo
                key={img.src}
                photo={img}
                sizes="(max-width: 767px) 50vw, 33vw"
                alt="Wedding photograph by Sean Kenneth Doherty"
                className="block h-auto w-full break-inside-avoid bg-surface"
              />
            ))}
          </div>
          <Link href="/weddings" className="text-link mt-4 inline-block text-small">
            All wedding galleries
          </Link>
        </section>
      )}

      <section className="page-column page-section border-t border-line">
        <div className="grid gap-6 md:grid-cols-3">
          {approach.map((item) => (
            <div key={item.title} className="border border-line bg-surface p-6">
              <h2 className="text-body font-medium text-ink">{item.title}</h2>
              <p className="mt-2 text-small text-ink-quiet">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="page-column page-section border-t border-line">
        <h2 className="text-body font-medium text-ink">Transparent wedding collections</h2>
        <p className="mt-2 max-w-prose text-body text-ink-quiet">
          Build a package online, see the number, then inquire with your selection already filled in.
        </p>
        <Link href="/pricing" className="button-primary mt-8">
          Build a package
        </Link>
      </section>

      <section className="page-column page-section border-t border-line">
        <h2 className="text-body font-medium text-ink">{weddingsPage.cta.title}</h2>
        <p className="mt-2 max-w-prose text-body text-ink-quiet">{weddingsPage.cta.description}</p>
        <Link href={contactHref(weddingsPage.cta.type)} className="button-primary mt-8">
          {wedding.verb}
        </Link>
      </section>
    </div>
  );
}
