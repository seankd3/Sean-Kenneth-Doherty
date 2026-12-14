import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import {
  weddingsPage,
  bookingLine,
  contactHref,
  getInquiryType,
  serviceArea,
  startingPrice,
} from '@/lib/content';
import Photo from '@/components/Photo';
import { homeHeroPhoto, requireGalleryImage } from '@/lib/gallery-config';

/** Frames shown inline, picked from the existing wedding galleries. */
const featuredFrames: Array<[album: string, imageId: string]> = [
  ['weddings/catskills-wedding', 'wedding-1'],
  ['weddings/hudson-valley-wedding', 'mg-0117'],
  ['weddings/lauren-elphin', 'lauren-elphin-0024'],
  ['weddings/catskills-wedding', 'wedding-15'],
  ['weddings/nicole-kawame', 'nicole-kawame'],
  ['weddings/hudson-valley-wedding', 'mg-0145'],
  ['weddings/rachel-andrew', 'rachel-andrew-12'],
  ['weddings/lauren-elphin', 'lauren-elphin-2'],
  ['weddings/nicole-kawame', 'nicole-kawame-9085'],
];

const frames = featuredFrames.map(([album, imageId]) => requireGalleryImage(album, imageId));

export default function AustinWeddingPhotographerPage() {
  const wedding = getInquiryType('wedding');

  return (
    <div className="bg-[#0a0a0a] min-h-screen">
      <section className="relative min-h-[72svh] flex items-end overflow-hidden pt-36 sm:pt-44">
        <Photo
          photo={homeHeroPhoto}
          sizes="100vw"
          priority
          alt="Austin wedding photography by Sean Kenneth Doherty"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="relative z-10 w-full bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/85 via-75% to-transparent pt-28 pb-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
            <h1 className="font-wedding-display text-4xl md:text-6xl lg:text-7xl text-[var(--ink)] mb-6">
              Austin wedding photographer
              <br />
              <span className="text-[#c9a962]">for real moments</span>
            </h1>
            <p className="text-[#d4d0c8] text-lg md:text-xl max-w-2xl mb-8 leading-relaxed">
              Documentary-style wedding photography and cinematography based in Austin.
              I photograph the glances, vows and chaos that make your day yours, not a stiff
              pose session.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href={contactHref('wedding')}
                className="inline-flex items-center justify-center bg-[#c9a962] text-[#0a0a0a] px-8 py-4 text-xs sm:text-sm tracking-[0.14em] uppercase font-medium hover:bg-[#f4f1ea] transition-colors"
              >
                {wedding.verb}
                <ArrowRight size={16} className="ml-2" />
              </Link>
              <Link
                href="/pricing"
                className="inline-flex items-center justify-center border border-white/30 bg-[#0a0a0a]/45 text-[var(--ink)] px-8 py-4 text-xs sm:text-sm tracking-[0.14em] uppercase hover:border-[#c9a962] hover:text-[#c9a962] transition-colors"
              >
                Collections from {startingPrice}
              </Link>
            </div>
            <p className="mt-6 text-[var(--ink-secondary)] text-sm">{bookingLine}.</p>
          </div>
        </div>
      </section>

      {frames.length > 0 && (
        <section className="px-4 sm:px-6 lg:px-8 pt-16 md:pt-24" aria-label="Wedding photographs">
          <div className="max-w-6xl mx-auto columns-2 md:columns-3 gap-3 [&>*]:mb-3">
            {frames.map((img) => (
              <Photo
                key={img.src}
                photo={img}
                sizes="(max-width: 767px) 50vw, 33vw"
                alt="Wedding photograph by Sean Kenneth Doherty"
                className="w-full h-auto block break-inside-avoid bg-[#141414]"
              />
            ))}
          </div>
          <p className="max-w-6xl mx-auto mt-4 text-right">
            <Link href="/weddings" className="text-xs tracking-wider uppercase text-[#a0a0a0] hover:text-[#c9a962] transition-colors">
              See full wedding galleries →
            </Link>
          </p>
        </section>
      )}

      <section className="px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-6">
          {[
            {
              num: '01',
              title: 'Emotion first',
              body: 'I shoot like a guest who happens to have a camera: present, quiet when it matters, and ready for the real laugh.',
            },
            {
              num: '02',
              title: 'Photo + film',
              body: 'Still photography and cinematic coverage so the day holds up in both frames and motion.',
            },
            {
              num: '03',
              title: 'Austin, Los Angeles & travel',
              body: `${serviceArea.summary} ${serviceArea.weddingTravel}`,
            },
          ].map((item) => (
            <div key={item.title} className="border border-white/10 bg-[#101010] p-6">
              <p className="font-wedding-display text-xl text-[#c9a962]/85 pb-2 mb-3 border-b border-white/10">
                {item.num}
              </p>
              <h2 className="font-wedding-display text-2xl text-[var(--ink)] mb-3">{item.title}</h2>
              <p className="text-[var(--ink-secondary)] text-sm leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="px-4 sm:px-6 lg:px-8 py-16 bg-[#101010] border-y border-white/10">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="font-wedding-display text-3xl md:text-5xl text-[var(--ink)] mb-6">
            Transparent wedding collections
          </h2>
          <p className="text-[var(--ink-secondary)] mb-8 leading-relaxed">
            Build a package online, see the number, then inquire with your selection already filled in.
            No mystery PDFs, no waiting a week for a quote.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/weddings"
              className="inline-flex items-center justify-center border border-[#c9a962]/50 text-[#c9a962] px-6 py-3 text-xs tracking-[0.14em] uppercase hover:bg-[#c9a962] hover:text-[#0a0a0a] transition-colors"
            >
              Browse wedding galleries
            </Link>
            <Link
              href="/pricing"
              className="inline-flex items-center justify-center bg-[#c9a962] text-[#0a0a0a] px-6 py-3 text-xs tracking-[0.14em] uppercase font-medium hover:bg-[#f4f1ea] transition-colors"
            >
              Build a package
            </Link>
          </div>
        </div>
      </section>

      <section className="px-4 sm:px-6 lg:px-8 py-20 text-center">
        <h2 className="font-wedding-display text-3xl md:text-5xl text-white mb-4">
          {weddingsPage.cta.title}
        </h2>
        <p className="text-[#a0a0a0] max-w-xl mx-auto mb-8">{weddingsPage.cta.description}</p>
        <Link
          href={contactHref(weddingsPage.cta.type)}
          className="inline-flex items-center bg-[#c9a962] text-[#0a0a0a] px-10 py-4 text-sm tracking-wider uppercase font-medium hover:bg-white transition-colors"
        >
          {wedding.verb}
          <ArrowRight size={16} className="ml-2" />
        </Link>
      </section>
    </div>
  );
}
