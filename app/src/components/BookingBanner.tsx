import Link from 'next/link';
import { bookingLine, contactHref } from '@/lib/content';

/** One-line booking season strip; the whole strip links to a wedding inquiry. */
export default function BookingBanner() {
  return (
    <Link
      href={contactHref('wedding')}
      data-fixed-chrome=""
      className="flex items-center justify-center min-h-[44px] sm:min-h-[36px] bg-[#111111] border-b border-white/10 text-[#c9a962] hover:bg-[#171717] hover:text-[var(--ink)] transition-colors"
    >
      <p className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 text-center text-[11px] sm:text-xs font-normal tracking-[0.08em] sm:tracking-[0.14em] uppercase whitespace-nowrap">
        {bookingLine} <span aria-hidden="true">→</span>
      </p>
    </Link>
  );
}
