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

/** The closing call to action: one heading and one typed button per service, weddings first. */
export default function ClosingCta() {
  return (
    <section className="py-20 md:py-28 px-4 sm:px-6 lg:px-8 border-t border-[#2a2a2a]">
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="font-wedding-display text-4xl md:text-6xl text-white mb-6">
          {closingCta.title}
        </h2>
        <p className="text-[#a0a0a0] mb-10 max-w-xl mx-auto">{responseTime}</p>
        <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-4">
          {closingTypes.map((id, i) => (
            <Link
              key={id}
              href={contactHref(id)}
              className={
                i === 0
                  ? 'inline-flex items-center justify-center gap-2 bg-[#c9a962] text-[#0a0a0a] px-8 py-4 text-sm tracking-wider uppercase font-medium hover:bg-white transition-colors w-full sm:w-auto'
                  : 'inline-flex items-center justify-center gap-2 border border-white/25 text-white px-8 py-4 text-sm tracking-wider uppercase hover:border-[#c9a962] hover:text-[#c9a962] transition-colors w-full sm:w-auto'
              }
            >
              {getInquiryType(id).cta}
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
