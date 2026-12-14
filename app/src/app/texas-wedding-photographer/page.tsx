import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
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
    <div className="bg-[#0a0a0a] min-h-screen">
      <section className="relative min-h-[70svh] flex items-end overflow-hidden pt-36 sm:pt-44">
        <Photo
          photo={homeHeroPhoto}
          sizes="100vw"
          priority
          alt="Texas wedding photography"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="relative z-10 w-full bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/85 via-75% to-transparent pt-28 pb-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
            <h1 className="font-wedding-display text-4xl md:text-6xl text-[var(--ink)] mb-6">
              Texas wedding photographer
              <br />
              <span className="text-[#c9a962]">Hill Country to the coast</span>
            </h1>
            <p className="text-[#d4d0c8] text-lg max-w-2xl mb-8">
              Austin-based documentary wedding photography for couples across Texas: Hill Country
              venues, city halls, ranches and destination weekends. Collections from {startingPrice}.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href={contactHref('wedding')}
                className="inline-flex items-center justify-center bg-[#c9a962] text-[#0a0a0a] px-8 py-4 text-xs sm:text-sm tracking-[0.14em] uppercase font-medium hover:bg-[#f4f1ea] transition-colors"
              >
                {getInquiryType('wedding').verb}
                <ArrowRight size={16} className="ml-2" />
              </Link>
              <Link
                href="/austin-wedding-photographer"
                className="inline-flex items-center justify-center border border-white/30 bg-[#0a0a0a]/45 text-[var(--ink)] px-8 py-4 text-xs sm:text-sm tracking-[0.14em] uppercase hover:border-[#c9a962] hover:text-[#c9a962] transition-colors"
              >
                Austin-focused page
              </Link>
            </div>
            <p className="mt-6 text-[var(--ink-secondary)] text-sm">{bookingLine}.</p>
          </div>
        </div>
      </section>

      <section className="px-4 py-16 max-w-3xl mx-auto text-center">
        <h2 className="font-wedding-display text-3xl text-[var(--ink)] mb-4">Where I shoot</h2>
        <p className="text-[var(--ink-secondary)] mb-8 leading-relaxed">
          Primary base: {siteConfig.location}. Frequent coverage across Central Texas and the Hill
          Country, with travel for Dallas, Houston, San Antonio and destination weddings.{' '}
          {serviceArea.weddingTravel}
        </p>
        <p className="text-xs tracking-[0.16em] uppercase text-[var(--ink-muted)]">
          {['Austin', 'Hill Country', 'San Antonio', 'Dallas', 'Houston', 'Destination'].join(' · ')}
        </p>
      </section>

      <section className="px-4 py-16 border-t border-white/10 text-center">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/pricing"
            className="inline-flex items-center justify-center border border-[#c9a962]/60 text-[var(--ink)] px-8 py-3.5 text-xs sm:text-sm tracking-[0.14em] uppercase font-medium hover:border-[#c9a962] hover:bg-[#c9a962] hover:text-[#0a0a0a] transition-colors"
          >
            Build a collection
          </Link>
          <Link
            href="/weddings"
            className="inline-flex items-center justify-center border border-white/20 text-[var(--ink)] px-8 py-3.5 text-xs sm:text-sm tracking-[0.14em] uppercase hover:border-[#c9a962] hover:text-[#c9a962] transition-colors"
          >
            View galleries
          </Link>
        </div>
      </section>
    </div>
  );
}
