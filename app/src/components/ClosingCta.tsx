import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import {
  closingCta,
  contactHref,
  getInquiryType,
  responseTime,
  type InquiryTypeId,
} from '@/lib/content';

const closingTypes: InquiryTypeId[] = ['wedding', 'event', 'aerospace'];

/** The closing call to action: one heading and one typed button per service from inquiry.ts. */
export default function ClosingCta() {
  return (
    <section className="py-20 md:py-28 px-4 sm:px-6 lg:px-8 border-t border-white/10">
      <div className="max-w-5xl mx-auto text-center">
        <h2 className="font-wedding-display text-4xl md:text-6xl text-[var(--ink)] mb-5">
          {closingCta.title}
        </h2>
        <p className="text-[var(--ink-secondary)] mb-10 max-w-xl mx-auto">{responseTime}</p>
        <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3.5">
          {closingTypes.map((id, i) => (
            <Link
              key={id}
              href={contactHref(id)}
              className={
                i === 0
                  ? 'inline-flex items-center justify-center gap-2 bg-[#c9a962] text-[#0a0a0a] px-5 sm:px-6 py-3.5 text-xs tracking-[0.14em] uppercase font-medium hover:bg-[#f4f1ea] transition-colors w-full sm:w-auto sm:whitespace-nowrap'
                  : 'inline-flex items-center justify-center gap-2 border border-white/25 text-[var(--ink)] px-5 sm:px-6 py-3.5 text-xs tracking-[0.14em] uppercase hover:border-[#c9a962] hover:text-[#c9a962] transition-colors w-full sm:w-auto sm:whitespace-nowrap'
              }
            >
              {getInquiryType(id).cta}
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
