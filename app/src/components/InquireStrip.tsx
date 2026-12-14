import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { contactCta, contactHref, getInquiryType } from '@/lib/content';
import type { InquiryIntent, Theme } from '@/lib/route-sections';

/**
 * Sticky mobile inquire bar, one tap from the contact form. Hidden on desktop
 * (where the header CTA covers it) and on short landscape viewports. The page's
 * intent (lib/seo/routes.ts) picks the inquiry type; general falls back to the
 * plain Inquire link.
 */
export default function InquireStrip({ intent, theme }: { intent: InquiryIntent; theme: Theme }) {
  const type = intent === 'general' ? undefined : intent;
  const label = type ? getInquiryType(type).verb : contactCta.label;
  const isAerospace = theme === 'aerospace';
  const bar = isAerospace
    ? 'bg-[#1a1a1a] border-[#c41e3a]/60 text-[#e8e6e1]'
    : 'bg-[#0a0a0a]/95 border-white/15 text-[var(--ink)]';
  const btn = isAerospace
    ? 'bg-[#c41e3a] text-white'
    : 'bg-[#c9a962] text-[#0a0a0a]';

  return (
    <div
      data-fixed-chrome=""
      className={`lg:hidden hide-short-viewport fixed bottom-0 inset-x-0 z-40 border-t backdrop-blur-md px-4 pt-3 ${bar}`}
      style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
    >
      <Link
        href={contactHref(type)}
        className={`max-w-lg mx-auto flex items-center justify-center min-h-[44px] gap-2 px-4 py-3 text-xs tracking-[0.14em] uppercase font-medium whitespace-nowrap ${btn}`}
      >
        {label}
        <ArrowRight size={14} aria-hidden="true" />
      </Link>
    </div>
  );
}
