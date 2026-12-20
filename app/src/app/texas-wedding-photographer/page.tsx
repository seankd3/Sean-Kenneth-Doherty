import Link from 'next/link';
import {
  siteConfig,
  bookingLine,
  contactHref,
  getInquiryType,
  serviceArea,
  startingPrice,
} from '@/lib/content';
import Photo from '@/components/Photo';
import { homeHeroPhoto } from '@/lib/gallery-config';

export default function TexasWeddingPhotographerPage() {
  return (
    <div className="min-h-screen">
      <section className="relative flex min-h-[70svh] items-end overflow-hidden bg-surface pt-36 sm:pt-44">
        <Photo
          photo={homeHeroPhoto}
          sizes="100vw"
          priority
          alt="Texas wedding photography by Sean Kenneth Doherty"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="relative z-10 w-full bg-gradient-to-t from-canvas via-canvas/85 via-75% to-transparent pb-16 pt-28">
          <div className="page-column">
            <h1 className="text-display font-medium text-ink">Texas wedding photographer</h1>
            <p className="mt-4 max-w-prose text-body text-ink">
              Austin-based documentary wedding photography for couples across Texas: Hill Country
              venues, city halls, ranches and destination weekends. Collections from {startingPrice}.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href={contactHref('wedding')} className="button-primary">
                {getInquiryType('wedding').verb}
              </Link>
              <Link href="/austin-wedding-photographer" className="button-secondary">
                Austin weddings
              </Link>
            </div>
            <p className="mt-4 text-small text-ink-quiet">{bookingLine}.</p>
          </div>
        </div>
      </section>

      <section className="page-column page-section">
        <h2 className="text-body font-medium text-ink">Where I shoot</h2>
        <p className="mt-2 max-w-prose text-body text-ink-quiet">
          Primary base: {siteConfig.location}. Frequent coverage across Central Texas and the Hill
          Country, with travel for Dallas, Houston, San Antonio and destination weddings.{' '}
          {serviceArea.weddingTravel}
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href="/pricing" className="button-primary">
            Build a collection
          </Link>
          <Link href="/weddings" className="button-secondary">
            View galleries
          </Link>
        </div>
      </section>
    </div>
  );
}
