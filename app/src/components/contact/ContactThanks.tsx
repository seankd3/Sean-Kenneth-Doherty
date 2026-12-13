'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, Instagram } from 'lucide-react';
import { siteConfig } from '@/lib/content';

/** The parts of the thank-you page that depend on the inquiry type (?type=). */
function ThanksBody({ type }: { type: string }) {
  const isWedding = type.toLowerCase().includes('wedding');
  const isAero = type.toLowerCase().includes('aerospace');
  const isEvent =
    type.toLowerCase().includes('concert') ||
    type.toLowerCase().includes('event') ||
    type.toLowerCase().includes('festival');

  return (
    <>
      <p className="text-[#a0a0a0] mb-8 leading-relaxed">
        Thanks — I&apos;ll review your note and reply as soon as I can
        {type ? ` about your ${type.toLowerCase()} project` : ''}.
      </p>

      <div className="border border-[#2a2a2a] bg-[#141414] p-6 text-left mb-10 space-y-3">
        <p className="text-[#c9a962] text-xs tracking-[0.2em] uppercase">While you wait</p>
        {isWedding && (
          <Link href="/pricing" className="flex items-center text-white hover:text-[#c9a962] text-sm">
            Review wedding packages <ArrowRight size={14} className="ml-2" />
          </Link>
        )}
        {isAero && (
          <Link href="/aerospace" className="flex items-center text-white hover:text-[#c9a962] text-sm">
            Browse aerospace archive <ArrowRight size={14} className="ml-2" />
          </Link>
        )}
        {isEvent && (
          <Link href="/events" className="flex items-center text-white hover:text-[#c9a962] text-sm">
            Browse event galleries <ArrowRight size={14} className="ml-2" />
          </Link>
        )}
        <Link href="/galleries" className="flex items-center text-white hover:text-[#c9a962] text-sm">
          Explore the full portfolio <ArrowRight size={14} className="ml-2" />
        </Link>
        <a
          href={siteConfig.social.instagram}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center text-white hover:text-[#c9a962] text-sm"
        >
          <Instagram size={14} className="mr-2" /> Follow recent work
        </a>
      </div>
    </>
  );
}

function ThanksFromSearchParams() {
  return <ThanksBody type={useSearchParams().get('type') || ''} />;
}

/** Static export prerenders without search params, so the fallback is the generic version. */
export default function ThanksDetails() {
  return (
    <Suspense fallback={<ThanksBody type="" />}>
      <ThanksFromSearchParams />
    </Suspense>
  );
}
