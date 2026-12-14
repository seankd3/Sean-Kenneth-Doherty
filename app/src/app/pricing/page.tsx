import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import WeddingPricingBuilder from '@/components/WeddingPricingBuilder';
import { bookingLine, contactHref, getInquiryType } from '@/lib/content';

export default function PricingPage() {
  return (
    <div className="bg-[#0a0a0a] min-h-screen">
      <section className="pt-10 pb-10 md:pt-14 md:pb-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="font-wedding-display text-4xl md:text-6xl text-[var(--ink)] mb-6">
            Transparent pricing
          </h1>
          <p className="text-[var(--ink-secondary)] text-lg max-w-2xl mx-auto mb-8">
            Build a collection that fits your day, then send an inquiry with your selection
            already filled in. {bookingLine}.
          </p>
          <Link
            href="/weddings"
            className="inline-flex items-center text-xs tracking-[0.16em] uppercase text-[var(--ink-secondary)] hover:text-[#c9a962] transition-colors"
          >
            <span>View wedding galleries</span>
            <ArrowRight size={14} className="ml-2" />
          </Link>
        </div>
      </section>

      <WeddingPricingBuilder />

      <section className="py-16 px-4 sm:px-6 lg:px-8 border-t border-white/10">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="font-wedding-display text-3xl text-[var(--ink)] mb-4">
            Prefer to talk first?
          </h2>
          <p className="text-[var(--ink-secondary)] mb-8">
            Skip the builder and write to me. I&apos;ll recommend a collection for your day.
          </p>
          <Link
            href={contactHref('wedding')}
            className="inline-flex items-center space-x-2 border border-[#c9a962]/60 text-[var(--ink)] px-8 py-3.5 text-xs sm:text-sm tracking-[0.14em] uppercase font-medium hover:border-[#c9a962] hover:bg-[#c9a962] hover:text-[#0a0a0a] transition-colors"
          >
            <span>{getInquiryType('wedding').verb}</span>
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </div>
  );
}
