import Link from 'next/link';
import { aerospacePage, career, contactHref, getInquiryType } from '@/lib/content';
import PressLogos from '@/components/PressLogos';
import Photo from '@/components/Photo';
import { aerospaceCardPhoto } from '@/lib/gallery-config';

const services = [
  {
    title: 'Program documentation',
    body: 'Starbase day to day, static fires and flight milestones. Stills that brief engineers and tell the public story.',
  },
  {
    title: 'Remote and multi-camera',
    body: 'Pad-proximate remote bodies, long glass, and coordinated coverage when one shooter isn’t enough.',
  },
  {
    title: 'Press and commercial',
    body: 'Clean deliverables for media partners and brands. Fast turnaround when the window is short.',
  },
];

export default function StarbaseAerospacePhotographerPage() {
  return (
    <div className="min-h-screen">
      <section className="relative flex min-h-[70svh] items-end overflow-hidden bg-surface pt-36 sm:pt-44">
        <Photo
          photo={aerospaceCardPhoto}
          sizes="100vw"
          priority
          alt="Starbase and aerospace photography by Sean Kenneth Doherty"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="relative z-10 w-full bg-gradient-to-t from-canvas via-canvas/90 via-75% to-transparent pb-14 pt-28">
          <div className="page-column">
            <h1 className="text-display font-medium text-ink">Aerospace photographer</h1>
            <p className="mt-4 max-w-prose text-body text-ink">
              Documentation from the pad, the dunes and the dark sky. {career.avionicsForPhotoClients}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href={contactHref('aerospace')} className="button-primary">
                {getInquiryType('aerospace').verb}
              </Link>
              <Link href="/aerospace" className="button-secondary">
                View aerospace galleries
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="page-column page-section">
        <div className="grid gap-6 md:grid-cols-3">
          {services.map((item) => (
            <div key={item.title} className="border border-line bg-surface p-6">
              <h2 className="text-body font-medium text-ink">{item.title}</h2>
              <p className="mt-2 text-small text-ink-quiet">{item.body}</p>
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
