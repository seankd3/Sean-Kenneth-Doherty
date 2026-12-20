'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Instagram } from '@/components/Icon';
import {
  siteConfig,
  responseTimeDetail,
  getInquiryType,
  parseInquiryType,
  type InquiryType,
} from '@/lib/content';

/**
 * The body of the thank-you page. Everything but the per-type step is in the
 * static HTML; the step for the inquiry type is read from ?type= after load
 * and placed last, so it adds to the page without moving anything above it.
 */
export default function ThanksDetails() {
  const [type, setType] = useState<InquiryType | null>(null);

  useEffect(() => {
    const id = parseInquiryType(new URLSearchParams(window.location.search).get('type'));
    if (id) setType(getInquiryType(id));
  }, []);

  return (
    <>
      <p className="mb-8 text-body text-ink-quiet">{responseTimeDetail}</p>
      <ul className="flex flex-col gap-3 text-body">
        <li>
          <Link href="/galleries/" className="text-link">
            See the galleries
          </Link>
        </li>
        <li>
          <a
            href={siteConfig.social.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="text-link inline-flex items-center gap-2"
          >
            <Instagram />
            Recent work on Instagram
          </a>
        </li>
      </ul>
      {type && (
        <div className="mt-12 border-t border-line pt-8">
          <p className="mb-4 text-body text-ink">{type.nextSteps}</p>
          <Link href={type.whileYouWait.href} className="text-link text-body">
            {type.whileYouWait.label}
          </Link>
        </div>
      )}
    </>
  );
}
