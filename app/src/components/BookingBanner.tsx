import Link from 'next/link';
import { bookingLine, contactHref } from '@/lib/content';

/** One-line booking season strip; the whole strip links to a wedding inquiry. */
export default function BookingBanner() {
  return (
    <Link
      href={contactHref('wedding')}
      className="block bg-[#c9a962] text-[#0a0a0a] hover:bg-white transition-colors"
    >
      <p className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 text-center text-xs sm:text-sm font-medium tracking-wide whitespace-nowrap">
        {bookingLine} <span aria-hidden="true">→</span>
      </p>
    </Link>
  );
}
