import Link from 'next/link';
import { ArrowRight, Camera, Music, Rocket, Check, Clock, MessageSquare, Calendar } from 'lucide-react';
import {
  bookingLine,
  career,
  contactCta,
  contactHref,
  getInquiryType,
  responseTime,
  serviceArea,
  turnaround,
  startingPrice,
  type InquiryTypeId,
} from '@/lib/content';
import PressLogos from '@/components/PressLogos';
import ClosingCta from '@/components/ClosingCta';
import Photo, { type PhotoSource } from '@/components/Photo';
import RouteShell from '@/components/RouteShell';
import { routeMetadata } from '@/lib/seo/metadata';
import { absoluteUrl } from '@/lib/seo/url';
import {
  homeHeroPhoto,
  getFirstGalleryImage,
  getFirstLandscapeGalleryImage,
} from '@/lib/gallery-config';

const path = '/hire/';
export const metadata = routeMetadata(path);

const lanes: Array<{
  type: InquiryTypeId;
  icon: typeof Camera;
  title: string;
  body: string;
  photo: PhotoSource;
  imageAlt: string;
  bullets: string[];
  secondary: { href: string; label: string };
  tertiary: { href: string; label: string };
}> = [
  {
    type: 'wedding',
    icon: Camera,
    title: 'Weddings',
    body: 'Documentary wedding photography and film. Build your collection online and see the price before you write.',
    photo: getFirstLandscapeGalleryImage('weddings/lauren-elphin') ?? homeHeroPhoto,
    imageAlt: 'Wedding photography',
    bullets: [bookingLine, `Collections from ${startingPrice}`, serviceArea.weddingTravel],
    secondary: { href: '/pricing', label: 'Build a collection' },
    tertiary: { href: '/austin-wedding-photographer', label: 'Austin wedding photographer' },
  },
  {
    type: 'event',
    icon: Music,
    title: 'Events and concerts',
    body: 'Live music, festivals, brand nights and private parties.',
    photo:
      getFirstLandscapeGalleryImage('events/beach-house-concert') ??
      getFirstGalleryImage('events/fire-dancer') ??
      homeHeroPhoto,
    imageAlt: 'Concert and event photography',
    bullets: ['Concerts and festivals', 'Corporate and private events', turnaround.event],
    secondary: { href: '/events', label: 'Event galleries' },
    tertiary: { href: '/austin-event-concert-photographer', label: 'Event and concert photographer' },
  },
  {
    type: 'aerospace',
    icon: Rocket,
    title: 'Aerospace and press',
    body: career.avionicsForPhotoClients,
    photo:
      getFirstGalleryImage('aerospace/starbase') ??
      getFirstGalleryImage('aerospace/starbase-film') ??
      homeHeroPhoto,
    imageAlt: 'Aerospace and launch photography',
    bullets: ['Starbase and Texas launch programs', 'Press and commercial clients', 'Remote cameras and long lenses'],
    secondary: { href: '/aerospace', label: 'Aerospace galleries' },
    tertiary: { href: '/starbase-aerospace-photographer', label: 'Starbase photographer' },
  },
];

const steps = [
  {
    icon: MessageSquare,
    title: 'Tell me the job',
    body: 'Date, place and what you need delivered. The form comes straight to my inbox.',
  },
  {
    icon: Calendar,
    title: 'Lock the date',
    body: `${responseTime} You get availability, scope and next steps. Weddings can start from a built collection.`,
  },
  {
    icon: Clock,
    title: 'Shoot & deliver',
    body: 'I show up prepared and deliver edited files for albums, decks and press.',
  },
];

const faqs = [
  {
    q: 'How fast do you reply?',
    a: responseTime,
  },
  {
    q: 'Do you travel?',
    a: `Yes. ${serviceArea.summary} ${serviceArea.travel} ${serviceArea.weddingTravel}`,
  },
  {
    q: 'What about wedding pricing?',
    a: `Collections start at ${startingPrice}. Build a collection online, then inquire with your selection already filled in.`,
  },
  {
    q: 'Commercial and aerospace rates?',
    a: 'Quoted per assignment: day rate, remote cameras and deliverables. Send the brief and I will quote it.',
  },
];

const faqSchema = {
  '@type': 'FAQPage',
  '@id': absoluteUrl('/hire/#faq'),
  mainEntity: faqs.map((f) => ({
    '@type': 'Question',
    name: f.q,
    acceptedAnswer: { '@type': 'Answer', text: f.a },
  })),
};

export default function HirePage() {
  return (
    <RouteShell path={path} nodes={[faqSchema]}>
      <div className="bg-[#0a0a0a] min-h-screen">
        {/* Hero */}
        <section className="relative min-h-[70svh] flex items-end overflow-hidden border-b border-white/10">
          <Photo
            photo={homeHeroPhoto}
            sizes="100vw"
            priority
            alt=""
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/75 to-[#0a0a0a]/45" />
          <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 pt-20 md:pt-24 w-full">
            <h1 className="font-wedding-display text-4xl md:text-6xl lg:text-7xl text-[var(--ink)] mb-5">
              Weddings, live events and aerospace.
            </h1>
            <p className="text-[#d4d0c8] text-lg md:text-xl max-w-2xl mb-8 leading-relaxed">
              Send the date and what you need.
            </p>
            <Link
              href={contactCta.path}
              className="inline-flex items-center justify-center bg-[#c9a962] text-[#0a0a0a] px-8 py-4 text-xs sm:text-sm tracking-[0.14em] uppercase font-medium hover:bg-[#f4f1ea] transition-colors"
            >
              {contactCta.label}
              <ArrowRight size={16} className="ml-2" />
            </Link>
            <p className="mt-6 text-[var(--ink-secondary)] text-sm">{bookingLine}.</p>
          </div>
        </section>

        {/* Process */}
        <section className="px-4 sm:px-6 lg:px-8 py-14 md:py-16 border-b border-white/10 bg-[#0f0f0f]">
          <div className="max-w-6xl mx-auto">
            <h2 className="font-wedding-display text-3xl md:text-4xl text-[var(--ink)] mb-8 text-center">
              How booking works
            </h2>
            <div className="grid md:grid-cols-3 gap-6 md:gap-10">
              {steps.map((s) => (
                <div key={s.title} className="text-center md:text-left">
                  <div className="inline-flex items-center justify-center w-10 h-10 border border-[#c9a962]/40 text-[#c9a962] mb-4">
                    <s.icon size={18} />
                  </div>
                  <h3 className="font-wedding-display text-2xl text-[var(--ink)] mb-2">{s.title}</h3>
                  <p className="text-[var(--ink-secondary)] text-sm leading-relaxed">{s.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Lanes */}
        <section className="px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="max-w-6xl mx-auto space-y-8">
            {lanes.map((lane, i) => (
              <article
                key={lane.type}
                className={`grid lg:grid-cols-2 border border-white/10 bg-[#101010] overflow-hidden ${
                  i % 2 === 1 ? 'lg:[&>div:first-child]:order-2' : ''
                }`}
              >
                <div className="relative aspect-[3/2] lg:aspect-auto lg:min-h-[340px] bg-[#0a0a0a]">
                  <Photo
                    photo={lane.photo}
                    sizes="(max-width: 1023px) calc(100vw - 32px), 576px"
                    alt={lane.imageAlt}
                    className={`absolute inset-0 w-full h-full object-cover ${
                      lane.type === 'wedding' ? 'object-[50%_20%]' : 'object-center'
                    }`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#101010]/40 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-[#101010]/30" />
                </div>
                <div className="p-6 md:p-10 flex flex-col justify-center">
                  <lane.icon className="text-[#c9a962] mb-3" size={20} />
                  <h2 className="font-wedding-display text-3xl md:text-4xl text-[var(--ink)] mb-3">{lane.title}</h2>
                  <p className="text-[var(--ink-secondary)] leading-relaxed mb-6">{lane.body}</p>
                  <ul className="space-y-2 mb-8">
                    {lane.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-2 text-sm text-[#d4d0c8]">
                        <Check size={14} className="text-[#c9a962] mt-0.5 shrink-0" />
                        {b}
                      </li>
                    ))}
                  </ul>
                  <div className="flex flex-wrap gap-3">
                    <Link
                      href={contactHref(lane.type)}
                      className="inline-flex items-center border border-[#c9a962]/60 text-[var(--ink)] px-6 py-3 text-xs tracking-[0.14em] uppercase font-medium hover:border-[#c9a962] hover:bg-[#c9a962] hover:text-[#0a0a0a] transition-colors"
                    >
                      {getInquiryType(lane.type).verb}
                      <ArrowRight size={14} className="ml-2" />
                    </Link>
                    <Link
                      href={lane.secondary.href}
                      className="inline-flex items-center border border-white/15 text-[var(--ink)] px-6 py-3 text-xs tracking-[0.14em] uppercase hover:border-[#c9a962] hover:text-[#c9a962] transition-colors"
                    >
                      {lane.secondary.label}
                    </Link>
                  </div>
                  <Link
                    href={lane.tertiary.href}
                    className="mt-4 text-xs tracking-[0.14em] uppercase text-[var(--ink-muted)] hover:text-[#c9a962] transition-colors w-fit"
                  >
                    {lane.tertiary.label} →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="px-4 sm:px-6 lg:px-8 py-14 bg-[#0f0f0f] border-y border-white/10">
          <div className="max-w-6xl mx-auto">
            <PressLogos theme="dark" />
          </div>
        </section>

        {/* FAQ */}
        <section className="px-4 sm:px-6 lg:px-8 py-16 md:py-20">
          <div className="max-w-3xl mx-auto">
            <h2 className="font-wedding-display text-3xl md:text-4xl text-[var(--ink)] text-center mb-10">
              Questions
            </h2>
            <div className="space-y-4">
              {faqs.map((f) => (
                <details
                  key={f.q}
                  className="group border border-white/10 bg-[#101010] open:border-[#c9a962]/40"
                >
                  <summary className="cursor-pointer list-none px-5 py-4 font-medium text-[var(--ink)] flex items-center justify-between gap-4">
                    {f.q}
                    <span className="text-[#c9a962] text-lg group-open:rotate-45 transition-transform">+</span>
                  </summary>
                  <p className="px-5 pb-5 text-[var(--ink-secondary)] text-sm leading-relaxed">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <ClosingCta />
      </div>
    </RouteShell>
  );
}
