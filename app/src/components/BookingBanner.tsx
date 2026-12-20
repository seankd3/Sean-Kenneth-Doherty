import Link from 'next/link';
import { bookingLine, contactHref } from '@/lib/content';

/** One-line booking season strip; the whole strip links to a wedding inquiry. */
export default function BookingBanner() {
  return (
    <Link
      href={contactHref('wedding')}
      data-fixed-chrome=""
      className="block border-b border-line bg-surface text-ink-quiet transition-colors hover:text-ink active:text-ink"
    >
      <p className="page-column flex h-10 items-center justify-center truncate text-small">{bookingLine}</p>
    </Link>
  );
}
