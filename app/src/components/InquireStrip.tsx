import Link from 'next/link';
import { contactCta, contactHref, getInquiryType } from '@/lib/content';
import type { InquiryIntent } from '@/lib/route-sections';

/**
 * Sticky mobile inquire bar, one tap from the contact form. Hidden on desktop
 * (where the header CTA covers it) and on short landscape viewports. The page's
 * intent (lib/seo/routes.ts) picks the inquiry type; general falls back to the
 * plain Inquire link.
 */
export default function InquireStrip({ intent }: { intent: InquiryIntent }) {
  const type = intent === 'general' ? undefined : intent;
  const label = type ? getInquiryType(type).verb : contactCta.label;

  return (
    <div
      data-fixed-chrome=""
      className="hide-short-viewport fixed inset-x-0 bottom-0 z-40 border-t border-line bg-canvas/95 px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-md lg:hidden"
    >
      <Link href={contactHref(type)} className="button-primary mx-auto w-full max-w-prose">
        {label}
      </Link>
    </div>
  );
}
