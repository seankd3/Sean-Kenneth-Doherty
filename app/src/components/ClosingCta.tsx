import Link from 'next/link';
import { closingCta, contactHref, getInquiryType, responseTime, type InquiryTypeId } from '@/lib/content';

const closingTypes: InquiryTypeId[] = ['wedding', 'event', 'aerospace'];

/** The closing call to action: one heading and one typed button per service from inquiry.ts. */
export default function ClosingCta() {
  return (
    <section className="page-section border-t border-line">
      <div className="page-column">
        <h2 className="text-body font-medium text-ink">{closingCta.title}</h2>
        <p className="mt-2 text-body text-ink-quiet">{responseTime}</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          {closingTypes.map((id, i) => (
            <Link key={id} href={contactHref(id)} className={i === 0 ? 'button-primary' : 'button-secondary'}>
              {getInquiryType(id).cta}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
