import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import {
  aerospaceCardPhoto,
  homeCategoryCards,
  homeHeroPhoto,
  homeAboutPhoto,
  getFirstLandscapeGalleryImage,
} from '@/lib/gallery-config';
import Photo from '@/components/Photo';
import PortfolioCategoryGrid from '@/components/PortfolioCategoryGrid';
import {
  homePage,
  career,
  contactCta,
  contactHref,
  getInquiryType,
  responseTime,
  serviceArea,
  startingPrice,
} from '@/lib/content';
import { astronomySummary } from '@/lib/content/astronomy-summary';
import { designationSentence } from '@/lib/astronomy';
import { withBasePath } from '@/lib/site-paths';
import { featuredTestimonials } from '@/lib/testimonials';
import Testimonials from '@/components/Testimonials';
import PressLogos from '@/components/PressLogos';
import ClosingCta from '@/components/ClosingCta';

export default function HomePage() {
  const featured = astronomySummary.featured;

  return (
    <div className="bg-[#0a0a0a] min-h-screen">
      {/* Hero Section — bottom-anchored so faces in the upper frame stay bright, crisp, and never cropped */}
      <section className="relative min-h-[84svh] flex items-end justify-center overflow-hidden pt-32 pb-14 sm:pb-20">
        <div className="absolute inset-0">
          <Photo
            photo={homeHeroPhoto}
            sizes="100vw"
            priority
            alt="Bride and groom by the water, photographed by Sean Kenneth Doherty"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/65 via-40% to-[#0a0a0a]/15" />
          <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/80 to-transparent" />
        </div>

        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <h1
            className="font-wedding-display font-normal tracking-[0.04em] text-5xl md:text-7xl lg:text-[84px] leading-[1.02] text-[#f4f1ea] mb-4"
            style={{ textShadow: '0 4px 28px rgba(0,0,0,0.65)' }}
          >
            SEAN KENNETH DOHERTY
          </h1>

          <p className="text-[#f4f1ea]/90 text-base sm:text-lg md:text-xl max-w-2xl mx-auto mb-7 sm:mb-9">
            {homePage.hero.description}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href={contactCta.path}
              className="group flex items-center space-x-2 bg-[#c9a962] text-[#0a0a0a] px-8 py-4 rounded-none font-medium tracking-[0.14em] uppercase text-xs sm:text-sm hover:bg-[#f4f1ea] transition-colors duration-300"
            >
              <span>Check Availability</span>
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/galleries"
              className="group flex items-center space-x-2 border border-white/35 bg-[#0a0a0a]/45 text-[#f4f1ea] px-8 py-4 rounded-none font-medium tracking-[0.14em] uppercase text-xs sm:text-sm hover:border-[#c9a962] hover:text-[#c9a962] transition-colors duration-300"
            >
              <span>{homePage.hero.ctaSecondary}</span>
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <p className="mt-6 text-xs tracking-[0.14em] uppercase text-[#d4d0c8]/85">
            {serviceArea.cities} · Weddings from {startingPrice} · {responseTime}
          </p>
        </div>
      </section>

      {/* Portfolio Categories — photography leads first, clean frames with zero overlaid text or icons */}
      <section className="py-16 md:py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 md:mb-12">
            <h2 className="font-wedding-display text-4xl md:text-5xl text-[var(--ink)]">
              Selected Work
            </h2>
            <Link
              href="/galleries"
              className="text-xs tracking-[0.18em] uppercase text-[var(--ink-muted)] hover:text-[#c9a962] transition-colors"
            >
              All galleries →
            </Link>
          </div>

          <PortfolioCategoryGrid cards={homeCategoryCards} reveal />
        </div>
      </section>

      {/* Three ways to book — clear Austin & travel booking paths */}
      <section className="px-4 sm:px-6 lg:px-8 py-16 md:py-24 border-t border-white/[0.08] bg-[#0e0e0e]">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 md:mb-12">
            <div>
              <h2 className="font-wedding-display text-4xl md:text-5xl text-[var(--ink)]">
                Commission &amp; Booking
              </h2>
              <p className="mt-2 text-sm text-[var(--ink-secondary)]">
                {serviceArea.summary} {responseTime}
              </p>
            </div>
            <Link
              href="/hire"
              className="text-xs tracking-[0.18em] uppercase text-[var(--ink-muted)] hover:text-[#c9a962] transition-colors"
            >
              How booking works →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-7">
            {homePage.hirePaths.map((path) => {
              const photo =
                path.type === 'wedding'
                  ? getFirstLandscapeGalleryImage('weddings/lauren-elphin') ?? homeHeroPhoto
                  : path.type === 'event'
                    ? getFirstLandscapeGalleryImage('events/beach-house-concert') ?? homeHeroPhoto
                    : aerospaceCardPhoto;
              return (
                <div
                  key={path.type}
                  className="group flex flex-col border border-white/[0.08] bg-[#111111]"
                >
                  <div className="relative aspect-[3/2] overflow-hidden bg-[#0a0a0a]">
                    <Photo
                      photo={photo}
                      sizes="(max-width: 767px) calc(100vw - 32px), 380px"
                      alt=""
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.025]"
                    />
                  </div>
                  <div className="p-6 flex flex-col flex-1">
                    <h3 className="font-wedding-display text-2xl md:text-[26px] text-[#f4f1ea] mb-2">
                      {path.label}
                    </h3>
                    <p className="text-[var(--ink-secondary)] text-sm leading-relaxed mb-6 flex-1">
                      {path.description}
                    </p>
                    <div className="flex flex-wrap gap-4 items-center pt-4 border-t border-white/[0.08]">
                      <Link
                        href={contactHref(path.type)}
                        className="inline-flex items-center text-xs tracking-[0.14em] uppercase border border-[#c9a962]/60 text-[var(--ink)] px-4 py-2.5 font-medium hover:border-[#c9a962] hover:bg-[#c9a962] hover:text-[#0a0a0a] transition-colors whitespace-nowrap"
                      >
                        {getInquiryType(path.type).verb}
                        <ArrowRight size={12} className="ml-1.5" />
                      </Link>
                      <Link
                        href={path.explore}
                        className="text-xs tracking-[0.14em] uppercase text-[var(--ink-secondary)] hover:text-[#c9a962] transition-colors"
                      >
                        Gallery
                      </Link>
                      {path.type === 'wedding' && (
                        <Link
                          href="/pricing"
                          className="text-xs tracking-[0.14em] uppercase text-[#c9a962] hover:text-[var(--ink)] transition-colors"
                        >
                          Pricing
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* About Snippet */}
      <section className="py-16 md:py-24 px-4 sm:px-6 lg:px-8 bg-[#121212] border-t border-white/[0.08]">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="font-wedding-display text-4xl md:text-5xl text-[var(--ink)] mb-6">
                {homePage.about.title}
              </h2>
              {homePage.about.paragraphs.map((paragraph, index) => (
                <p
                  key={index}
                  className={`text-[var(--ink-secondary)] ${index < homePage.about.paragraphs.length - 1 ? 'mb-6' : 'mb-8'} leading-relaxed`}
                >
                  {paragraph}
                </p>
              ))}
              <div className="flex flex-wrap gap-6">
                <Link
                  href="/pricing"
                  className="inline-flex items-center space-x-2 text-[#c9a962] hover:text-[var(--ink)] transition-colors duration-300"
                >
                  <span className="tracking-[0.14em] uppercase text-xs font-medium">Wedding pricing</span>
                  <ArrowRight size={15} />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center space-x-2 text-[var(--ink-secondary)] hover:text-[#c9a962] transition-colors duration-300"
                >
                  <span className="tracking-[0.14em] uppercase text-xs font-medium">Get in touch</span>
                  <ArrowRight size={15} />
                </Link>
              </div>
            </div>

            <div>
              <div className="overflow-hidden aspect-[3/2] bg-[#0a0a0a] border border-white/[0.08]">
                <Photo
                  photo={homeAboutPhoto}
                  sizes="(max-width: 1023px) calc(100vw - 32px), 600px"
                  alt="Starbase launch tower by the coast, photographed by Sean Kenneth Doherty"
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="mt-3 pt-3 border-t border-white/[0.08] text-xs tracking-[0.16em] uppercase text-[var(--ink-muted)]">
                {serviceArea.cities}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 sm:px-6 lg:px-8 py-14 border-y border-white/[0.08]">
        <div className="max-w-6xl mx-auto">
          <PressLogos theme="dark" />
        </div>
      </section>

      {/* Engineering & Astronomy — cohesive lower editorial band */}
      <section className="px-4 sm:px-6 lg:px-8 py-16 md:py-24 bg-[#0a0a0a]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <p className="text-xs tracking-[0.18em] uppercase text-[#c9a962] mb-3">
              Engineering &amp; Research
            </p>
            <h2 className="font-wedding-display text-3xl sm:text-4xl md:text-5xl text-[#f4f1ea]">
              {astronomySummary.totalObjects} minor-planet tracklets submitted to the MPC
            </h2>
            <p className="mt-4 text-[var(--ink-secondary)] text-base leading-relaxed max-w-2xl">
              {career.engineeringBand} Alongside photography, I search archival DECam and CFHT
              telescope images for moving objects, measured{' '}
              {astronomySummary.totalObservations.toLocaleString('en-US')} positions against the Gaia
              star catalog, and submitted {astronomySummary.totalObjects} tracklets accepted by the
              IAU Minor Planet Center with {astronomySummary.totalFaults} errors.{' '}
              {designationSentence()}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-6">
              <Link
                href="/resume"
                className="inline-flex items-center space-x-2 border border-[#c9a962]/60 text-[#f4f1ea] px-6 py-3 text-xs tracking-[0.16em] uppercase font-medium hover:border-[#c9a962] hover:bg-[#c9a962] hover:text-[#0a0a0a] transition-colors"
              >
                <span>Engineering résumé</span>
                <ArrowRight size={14} />
              </Link>
              <Link
                href="/astronomy"
                className="inline-flex items-center space-x-2 text-xs tracking-[0.16em] uppercase text-[var(--ink-secondary)] hover:text-[#c9a962] transition-colors"
              >
                <span>See the tracklets</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-3">
            {featured && (
              <Link
                href={`/astronomy/${featured.id}`}
                className="group flex items-center gap-4 border border-white/10 bg-[#111] hover:border-[#c9a962]/60 transition-colors p-4"
              >
                <div className="bg-black border border-[#1c1c1c] w-24 shrink-0">
                  <picture>
                    <source
                      media="(prefers-reduced-motion: reduce)"
                      srcSet={withBasePath(featured.poster.src)}
                      width={featured.poster.width}
                      height={featured.poster.height}
                    />
                    <img
                      src={withBasePath(featured.blink.src)}
                      alt={`${featured.id} moving across ${featured.instrument} image cutouts`}
                      width={featured.blink.width}
                      height={featured.blink.height}
                      loading="lazy"
                      className="w-full h-auto block [image-rendering:pixelated]"
                    />
                  </picture>
                </div>
                <div className="min-w-0 flex-1 font-aerospace-display">
                  <p className="text-[10px] uppercase tracking-wider text-[#c9a962]">Example tracklet</p>
                  <p className="text-sm text-white font-bold group-hover:text-[#c9a962] transition-colors mt-0.5">
                    {featured.id} · {featured.instrument}
                  </p>
                  <p className="text-[11px] text-[var(--ink-secondary)] tabular-nums mt-0.5">
                    {featured.rmsArcsec.toFixed(3)}&Prime; O&minus;C RMS · MPC status: {astronomySummary.status.line}
                  </p>
                </div>
              </Link>
            )}
          </div>
        </div>
      </section>

      <Testimonials testimonials={featuredTestimonials} />

      <ClosingCta />
    </div>
  );
}
