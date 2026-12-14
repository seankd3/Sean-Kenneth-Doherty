import Link from 'next/link';
import { ArrowRight, Target, Camera, Radio } from 'lucide-react';
import { aerospacePage, career, contactHref, getInquiryType } from '@/lib/content';
import PressLogos from '@/components/PressLogos';
import Photo from '@/components/Photo';
import {
  aerospaceHeroPhoto,
  getFirstGalleryImage,
  getFirstLandscapeGalleryImage,
} from '@/lib/gallery-config';

export default function StarbaseAerospacePhotographerPage() {
  const hero =
    getFirstLandscapeGalleryImage('aerospace/starbase') ??
    getFirstGalleryImage('aerospace/starbase-film') ??
    aerospaceHeroPhoto;

  return (
    <div className="bg-[#e8e6e1] min-h-screen tech-grid">
      <section className="relative min-h-[68svh] flex items-end border-b-2 border-[#1a1a1a]">
        <Photo
          photo={hero}
          sizes="100vw"
          priority
          alt="Starbase and aerospace photography by Sean Kenneth Doherty"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#e8e6e1] via-[#e8e6e1]/90 to-[#e8e6e1]/50" />
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-14 pt-20 md:pt-24 w-full">
          <h1 className="font-aerospace-display text-4xl md:text-6xl text-[#1a1a1a] mb-5">
            Aerospace photographer
            <br />
            <span className="text-[#a51830]">for launches &amp; programs</span>
          </h1>
          <p className="font-aerospace-body text-[#2a2a2a] text-lg max-w-2xl mb-8 leading-relaxed">
            Documentation from the pad, the dunes and the dark sky.{' '}
            {career.avionicsForPhotoClients}
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              href={contactHref('aerospace')}
              className="inline-flex items-center justify-center bg-[#c41e3a] text-white px-8 py-4 font-aerospace-display text-sm tracking-wider uppercase hover:bg-[#1a1a1a] transition-colors"
            >
              {getInquiryType('aerospace').verb}
              <ArrowRight size={16} className="ml-2" />
            </Link>
            <Link
              href="/aerospace"
              className="inline-flex items-center justify-center border-2 border-[#1a1a1a] text-[#1a1a1a] px-8 py-4 font-aerospace-display text-sm tracking-wider hover:bg-[#1a1a1a] hover:text-[#e8e6e1] transition-colors"
            >
              VIEW AEROSPACE GALLERIES
            </Link>
          </div>
        </div>
      </section>

      <section className="px-4 sm:px-6 lg:px-8 py-16 md:py-20">
        <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-4">
          {[
            {
              icon: Target,
              title: 'Program documentation',
              body: 'Starbase day to day, static fires and flight milestones. Stills that brief engineers and tell the public story.',
            },
            {
              icon: Radio,
              title: 'Remote & multi-cam',
              body: 'Pad-proximate remote bodies, long glass, and coordinated coverage when one shooter isn’t enough.',
            },
            {
              icon: Camera,
              title: 'Press & commercial',
              body: 'Clean deliverables for media partners and brands. Fast turnaround when the window is short.',
            },
          ].map((item) => (
            <div key={item.title} className="border-2 border-[#1a1a1a] bg-[#d4d0c8] p-6">
              <item.icon className="text-[#a51830] mb-4" size={22} />
              <h2 className="font-aerospace-display text-lg text-[#1a1a1a] mb-2 tracking-wide">
                {item.title.toUpperCase()}
              </h2>
              <p className="font-aerospace-body text-sm text-[#4a4a4a] leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="px-4 sm:px-6 lg:px-8 py-12 border-y-2 border-[#1a1a1a] bg-[#d4d0c8]">
        <div className="max-w-6xl mx-auto">
          <PressLogos theme="light" />
        </div>
      </section>

      <section className="px-4 sm:px-6 lg:px-8 py-20 text-center">
        <h2 className="font-aerospace-display text-3xl md:text-5xl text-[#1a1a1a] mb-4">
          {aerospacePage.cta.title}
          <span className="text-[#a51830]"> {aerospacePage.cta.titleAccent}</span>
        </h2>
        <p className="font-aerospace-body text-[#4a4a4a] max-w-xl mx-auto mb-8">
          {aerospacePage.cta.description}
        </p>
        <Link
          href={contactHref(aerospacePage.cta.type)}
          className="inline-flex items-center bg-[#c41e3a] text-white px-10 py-4 font-aerospace-display text-sm tracking-wider uppercase hover:bg-[#1a1a1a] transition-colors"
        >
          {getInquiryType(aerospacePage.cta.type).cta}
          <ArrowRight size={16} className="ml-2" />
        </Link>
      </section>
    </div>
  );
}
