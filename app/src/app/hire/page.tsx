import Link from 'next/link';
import { Check, Plus } from '@/components/Icon';
import {
  bookingLine,
  career,
  contactCta,
  contactHref,
  getInquiryType,
  responseTime,
  serviceArea,
  turnaround,
  startingPrice,
  type InquiryTypeId,
} from '@/lib/content';
import PressLogos from '@/components/PressLogos';
import ClosingCta from '@/components/ClosingCta';
import Photo, { type PhotoSource } from '@/components/Photo';
import RouteShell from '@/components/RouteShell';
import { routeMetadata } from '@/lib/seo/metadata';
import { absoluteUrl } from '@/lib/seo/url';
import {
  aerospaceCardPhoto,
  homeHeroPhoto,
  getFirstGalleryImage,
  getFirstLandscapeGalleryImage,
} from '@/lib/gallery-config';

const path = '/hire/';
export const metadata = routeMetadata(path);

const lanes: Array<{
  type: InquiryTypeId;
  title: string;
  body: string;
  photo: PhotoSource;
  imageAlt: string;
  bullets: string[];
  secondary: { href: string; label: string };
  tertiary: { href: string; label: string };
}> = [
  {
    type: 'wedding',
    title: 'Weddings',
    body: 'Documentary wedding photography and film. Build your collection online and see the price before you write.',
    photo: getFirstLandscapeGalleryImage('weddings/lauren-elphin') ?? homeHeroPhoto,
    imageAlt: 'Wedding photography',
    bullets: [bookingLine, `Collections from ${startingPrice}`, serviceArea.weddingTravel],
    secondary: { href: '/pricing', label: 'Build a collection' },
    tertiary: { href: '/austin-wedding-photographer', label: 'Austin wedding photographer' },
  },
  {
    type: 'event',
    title: 'Events and concerts',
    body: 'Live music, festivals, brand nights and private parties.',
    photo:
      getFirstLandscapeGalleryImage('events/beach-house-concert') ??
      getFirstGalleryImage('events/fire-dancer') ??
      homeHeroPhoto,
    imageAlt: 'Concert and event photography',
    bullets: ['Concerts and festivals', 'Corporate and private events', turnaround.event],
    secondary: { href: '/events', label: 'Event galleries' },
    tertiary: { href: '/austin-event-concert-photographer', label: 'Event and concert photographer' },
  },
  {
    type: 'aerospace',
    title: 'Aerospace and press',
    body: career.avionicsForPhotoClients,
    photo: aerospaceCardPhoto,
    imageAlt: 'Aerospace and launch photography',
    bullets: ['Starbase and Texas launch programs', 'Press and commercial clients', 'Remote cameras and long lenses'],
    secondary: { href: '/aerospace', label: 'Aerospace galleries' },
    tertiary: { href: '/starbase-aerospace-photographer', label: 'Starbase photographer' },
  },
];

const steps = [
  {
    title: 'Tell me the job',
    body: 'Date, place and what you need delivered. The form comes straight to my inbox.',
  },
  {
    title: 'Lock the date',
    body: `${responseTime} You get availability, scope and next steps. Weddings can start from a built collection.`,
  },
  {
    title: 'Shoot and deliver',
    body: 'I show up prepared and deliver edited files for albums, decks and press.',
  },
];

const faqs = [
  {
    q: 'How fast do you reply?',
    a: responseTime,
  },
  {
    q: 'Do you travel?',
    a: `Yes. ${serviceArea.summary} ${serviceArea.travel} ${serviceArea.weddingTravel}`,
  },
  {
    q: 'What about wedding pricing?',
    a: `Collections start at ${startingPrice}. Build a collection online, then inquire with your selection already filled in.`,
  },
  {
    q: 'Commercial and aerospace rates?',
    a: 'Quoted per assignment: day rate, remote cameras and deliverables. Send the brief and I will quote it.',
  },
];

const faqSchema = {
  '@type': 'FAQPage',
  '@id': absoluteUrl('/hire/#faq'),
  mainEntity: faqs.map((f) => ({
    '@type': 'Question',
    name: f.q,
    acceptedAnswer: { '@type': 'Answer', text: f.a },
  })),
};

export default function HirePage() {
  return (
    <RouteShell path={path} nodes={[faqSchema]}>
      <div>
        <section className="relative flex min-h-[72svh] items-end overflow-hidden border-b border-line pt-36 sm:pt-44">
          <Photo
            photo={homeHeroPhoto}
            sizes="100vw"
            priority
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="relative z-10 w-full bg-gradient-to-t from-canvas via-canvas/85 via-75% to-transparent pb-16 pt-28">
            <div className="page-column">
              <h1 className="mb-8 max-w-prose text-display font-medium text-ink">Weddings, live events and aerospace</h1>
              <Link href={contactCta.path} className="button-primary">
                {contactCta.label}
              </Link>
              <p className="mt-6 text-small text-ink-quiet">{bookingLine}.</p>
            </div>
          </div>
        </section>

        <section className="page-section border-b border-line">
          <div className="page-column">
            <h2 className="mb-8 text-body font-medium text-ink">How booking works</h2>
            <ol className="grid gap-8 md:grid-cols-3 md:gap-12">
              {steps.map((s) => (
                <li key={s.title} className="border-t border-line pt-4">
                  <h3 className="mb-2 text-body font-medium text-ink">{s.title}</h3>
                  <p className="text-body text-ink-quiet">{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="page-section">
          <div className="page-column space-y-8">
            {lanes.map((lane, i) => (
              <article
                key={lane.type}
                className={`grid overflow-hidden border border-line bg-surface lg:grid-cols-2 ${
                  i % 2 === 1 ? 'lg:[&>div:first-child]:order-2' : ''
                }`}
              >
                <div className="relative aspect-[3/2] overflow-hidden bg-surface lg:aspect-auto lg:min-h-80">
                  <Photo
                    photo={lane.photo}
                    sizes="(max-width: 1023px) calc(100vw - 40px), 576px"
                    alt={lane.imageAlt}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-col justify-center p-6 md:p-12">
                  <h2 className="mb-2 text-body font-medium text-ink">{lane.title}</h2>
                  <p className="mb-6 text-body text-ink-quiet">{lane.body}</p>
                  <ul className="mb-8 space-y-2">
                    {lane.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-2 text-small text-ink">
                        <Check className="mt-0.5 shrink-0 text-ink-quiet" />
                        {b}
                      </li>
                    ))}
                  </ul>
                  <div className="flex flex-wrap gap-3">
                    <Link href={contactHref(lane.type)} className="button-primary">
                      {getInquiryType(lane.type).verb}
                    </Link>
                    <Link href={lane.secondary.href} className="button-secondary">
                      {lane.secondary.label}
                    </Link>
                  </div>
                  <Link href={lane.tertiary.href} className="quiet-link mt-4 w-fit text-small">
                    {lane.tertiary.label}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="page-section border-y border-line">
          <div className="page-column">
            <PressLogos />
          </div>
        </section>

        <section className="page-section">
          <div className="page-column">
            <div className="max-w-prose">
              <h2 className="mb-4 text-body font-medium text-ink">Questions</h2>
              {faqs.map((f) => (
                <details key={f.q} className="group border-b border-line">
                  <summary className="flex min-h-11 cursor-pointer list-none items-start justify-between gap-4 py-4 text-body font-medium text-ink transition-colors hover:text-ink-quiet [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <Plus size={20} className="mt-0.5 shrink-0 text-ink-quiet transition-transform group-open:rotate-45" />
                  </summary>
                  <p className="pb-4 text-body text-ink-quiet">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <ClosingCta />
      </div>
    </RouteShell>
  );
}
