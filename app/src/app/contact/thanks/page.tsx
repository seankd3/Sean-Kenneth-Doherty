import { Check } from 'lucide-react';
import Link from 'next/link';
import ThanksDetails from '@/components/contact/ContactThanks';
import RouteShell from '@/components/RouteShell';
import { routeMetadata } from '@/lib/seo/metadata';

const path = '/contact/thanks/';
export const metadata = routeMetadata(path);

export default function ContactThanksPage() {
  return (
    <RouteShell path={path}>
      <div className="bg-[#0a0a0a] min-h-screen flex items-center">
        <div className="max-w-xl mx-auto px-4 py-32 text-center w-full">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full border border-[#c9a962]/50 bg-[#c9a962]/10 mb-8">
            <Check className="text-[#c9a962]" size={28} />
          </div>
          <h1 className="font-wedding-display text-4xl md:text-5xl text-[var(--ink)] mb-4">Inquiry received</h1>
          <ThanksDetails />
          <Link
            href="/"
            className="inline-flex items-center text-xs tracking-wider uppercase text-[var(--ink-muted)] hover:text-[#c9a962]"
          >
            Back to home
          </Link>
        </div>
      </div>
    </RouteShell>
  );
}
