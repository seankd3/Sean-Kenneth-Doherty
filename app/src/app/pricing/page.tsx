import Link from 'next/link';
import WeddingPricingBuilder from '@/components/WeddingPricingBuilder';
import { bookingLine, contactHref, getInquiryType } from '@/lib/content';

export default function PricingPage() {
  return (
    <div className="min-h-screen">
      <section className="page-column pt-12 md:pt-16">
        <h1 className="text-display font-medium text-ink">Wedding pricing</h1>
        <p className="mt-4 max-w-prose text-body text-ink-quiet">
          Build a collection, then send an inquiry with your selection already filled in. {bookingLine}.
        </p>
        <Link href="/weddings" className="text-link mt-4 inline-block text-small">
          View wedding galleries
        </Link>
      </section>

      <WeddingPricingBuilder />

      <section className="page-column page-section border-t border-line">
        <h2 className="text-body font-medium text-ink">Prefer to talk first?</h2>
        <p className="mt-2 max-w-prose text-body text-ink-quiet">
          Write to me and I&apos;ll recommend a collection for your day.
        </p>
        <Link href={contactHref('wedding')} className="button-secondary mt-8">
          {getInquiryType('wedding').verb}
        </Link>
      </section>
    </div>
  );
}
