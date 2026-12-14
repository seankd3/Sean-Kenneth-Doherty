'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Instagram } from 'lucide-react';
import {
  siteConfig,
  responseTimeDetail,
  getInquiryType,
  parseInquiryType,
  type InquiryType,
} from '@/lib/content';

/**
 * The body of the thank-you page. Everything but the per-type step is in the
 * static HTML; the step for the inquiry type is added once ?type= is read.
 */
export default function ThanksDetails() {
  const [type, setType] = useState<InquiryType | null>(null);

  useEffect(() => {
    const id = parseInquiryType(new URLSearchParams(window.location.search).get('type'));
    if (id) setType(getInquiryType(id));
  }, []);

  return (
    <>
      <p className="text-[#d8d4cc] mb-2 leading-relaxed">{responseTimeDetail}</p>
      {type ? (
        <>
          <p className="text-[var(--ink-secondary)] mt-4 mb-10 leading-relaxed">{type.nextSteps}</p>
          <Link href={type.whileYouWait.href} className="block text-[var(--ink)] hover:text-[#c9a962] text-sm mb-3 transition-colors">
            {type.whileYouWait.label} →
          </Link>
        </>
      ) : (
        <div className="mb-10" />
      )}
      <Link href="/galleries" className="block text-[var(--ink)] hover:text-[#c9a962] text-sm mb-3 transition-colors">
        Explore the full portfolio →
      </Link>
      <a
        href={siteConfig.social.instagram}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center text-[var(--ink)] hover:text-[#c9a962] text-sm mb-12 transition-colors"
      >
        <Instagram size={14} className="mr-2" /> Follow recent work
      </a>
    </>
  );
}
