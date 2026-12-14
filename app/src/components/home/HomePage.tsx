import Link from 'next/link';
import { ArrowRight, Camera, Rocket, Music, Mountain, User, Sparkles } from 'lucide-react';
import {
  homeCategoryCards,
  homeHeroPhoto,
  homeAboutPhoto,
  getFirstLandscapeGalleryImage,
} from '@/lib/gallery-config';
import Photo from '@/components/Photo';
import {
  homePage,
  career,
  contactCta,
  contactHref,
  getInquiryType,
  serviceArea,
} from '@/lib/content';
import { astronomySummary } from '@/lib/content/astronomy-summary';
import { designationSentence } from '@/lib/astronomy';
import { withBasePath } from '@/lib/site-paths';
import { featuredTestimonials } from '@/lib/testimonials';
import Testimonials from '@/components/Testimonials';
import PressLogos from '@/components/PressLogos';
import ClosingCta from '@/components/ClosingCta';
import Reveal from '@/components/Reveal';

export default function HomePage() {
  const iconMap: Record<string, React.ElementType> = {
    Camera,
    Rocket,
    Music,
    Mountain,
    User,
    Sparkles,
  };

  const categoryCards = homeCategoryCards.map((card) => ({
    ...card,
    icon: iconMap[card.icon],
  }));

  return (
    <div className="bg-[#0a0a0a] min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-[82svh] flex items-center justify-center overflow-hidden py-12 sm:py-16">
        <div className="absolute inset-0">
          <Photo
            photo={homeHeroPhoto}
            sizes="100vw"
            priority
            alt="Bride and groom by the water, photographed by Sean Kenneth Doherty"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a0a]/75 via-[#0a0a0a]/60 to-[#0a0a0a]" />
          <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/80 to-transparent" />
        </div>

        <div className="relative z-10 text-center px-4">
          <h1
            className="font-wedding-display font-normal tracking-[0.04em] text-5xl md:text-7xl lg:text-8xl text-[#f4f1ea] mb-5"
            style={{ textShadow: '0 4px 28px rgba(0,0,0,0.65)' }}
          >
            SEAN KENNETH
            <br />
            DOHERTY
          </h1>

          <p className="text-[#f4f1ea]/90 text-lg md:text-xl max-w-2xl mx-auto mb-8 sm:mb-10">
            {homePage.hero.description}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href={contactCta.path}
              className="group flex items-center space-x-2 bg-[#c9a962] text-[#0a0a0a] px-8 py-4 rounded-none font-medium tracking-[0.14em] uppercase text-xs sm:text-sm hover:bg-[#f4f1ea] transition-colors duration-300"
            >
              <span>{homePage.hero.cta}</span>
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
        </div>
      </section>

      {/* Engineering band */}
      <section className="px-4 sm:px-6 lg:px-8 py-5 border-b border-white/[0.08]">
        <p className="max-w-4xl mx-auto text-center text-sm text-[var(--ink-secondary)] leading-relaxed">
          {career.engineeringBand}{' '}
          <Link
            href="/resume"
            className="text-[#c9a962] underline decoration-[#c9a962]/50 underline-offset-4 hover:text-[#f4f1ea] hover:decoration-[#f4f1ea] transition-colors whitespace-nowrap"
          >
            See my engineering work →
          </Link>
        </p>
      </section>

      {/* Three ways to book */}
      <section className="px-4 sm:px-6 lg:px-8 pt-10 md:pt-14">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-5">
          {homePage.hirePaths.map((path) => {
            const photo =
              path.type === 'wedding'
                ? getFirstLandscapeGalleryImage('weddings/lauren-elphin') ?? homeHeroPhoto
                : path.type === 'event'
                  ? getFirstLandscapeGalleryImage('events/beach-house-concert') ?? homeHeroPhoto
                  : getFirstLandscapeGalleryImage('aerospace/starbase') ?? homeHeroPhoto;
            return (
              <div
                key={path.type}
                className="group relative overflow-hidden border border-white/10 bg-[#111111] min-h-[220px] flex flex-col"
              >
                <div className="relative aspect-[3/2] overflow-hidden bg-[#111]">
                  <Photo
                    photo={photo}
                    sizes="(max-width: 767px) calc(100vw - 32px), 380px"
                    alt=""
                    className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#111111] via-transparent to-transparent" />
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <h2 className="font-wedding-display text-2xl text-[#f4f1ea] mb-2">{path.label}</h2>
                  <p className="text-[var(--ink-secondary)] text-sm mb-5 flex-1">{path.description}</p>
                  <div className="flex flex-wrap gap-3 items-center">
                    <Link
                      href={contactHref(path.type)}
                      className="inline-flex items-center text-xs tracking-[0.12em] uppercase border border-[#c9a962]/60 text-[var(--ink)] px-3.5 py-2 font-medium hover:border-[#c9a962] hover:bg-[#c9a962] hover:text-[#0a0a0a] transition-colors whitespace-nowrap"
                    >
                      {getInquiryType(path.type).verb}
                      <ArrowRight size={12} className="ml-1.5" />
                    </Link>
                    <Link
                      href={path.explore}
                      className="text-xs tracking-[0.12em] uppercase text-[var(--ink-secondary)] hover:text-[#c9a962] transition-colors"
                    >
                      Gallery
                    </Link>
                    {path.type === 'wedding' && (
                      <Link
                        href="/pricing"
                        className="text-xs tracking-[0.12em] uppercase text-[#c9a962] hover:text-[var(--ink)] transition-colors"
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
        <p className="text-center mt-5">
          <Link href="/hire" className="text-xs tracking-[0.2em] uppercase text-[var(--ink-muted)] hover:text-[#c9a962] transition-colors">
            How booking works →
          </Link>
        </p>
      </section>

      {/* Portfolio Categories */}
      <section className="py-12 md:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="font-wedding-display text-4xl md:text-5xl text-[var(--ink)]">
              Explore My Work
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {categoryCards.map((card, index) => (
              <Reveal key={card.title} delay={index * 0.06}>
                <Link href={card.link} className="group block relative overflow-hidden border border-white/[0.08]">
                  <div className="relative aspect-[3/2] overflow-hidden bg-[#111]">
                    <Photo
                      photo={card.photo}
                      sizes="(max-width: 767px) calc(100vw - 32px), (max-width: 1279px) 50vw, 420px"
                      alt={card.title}
                      className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/55 to-transparent" />
                  </div>

                  <div className="absolute bottom-0 left-0 right-0 p-6 md:p-7">
                    {card.icon ? <card.icon size={18} className="text-[#c9a962] mb-3" /> : null}
                    <h3 className="font-wedding-display text-2xl md:text-3xl text-[var(--ink)] mb-2 group-hover:text-[#c9a962] transition-colors">
                      {card.title}
                    </h3>
                    <p className="text-[#d4d0c8] text-sm mb-4">{card.description}</p>
                    <div className="flex items-center text-[var(--ink)] text-sm tracking-wider uppercase">
                      <span>View Gallery</span>
                      <ArrowRight size={14} className="ml-2 group-hover:translate-x-2 transition-transform" />
                    </div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* About Snippet */}
      <section className="py-12 md:py-20 px-4 sm:px-6 lg:px-8 bg-[#141414]">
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
                  <span className="tracking-wider uppercase text-sm">Wedding pricing</span>
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>

            <div>
              <div className="overflow-hidden aspect-[3/2] bg-[#0a0a0a] border border-white/10">
                <Photo
                  photo={homeAboutPhoto}
                  sizes="(max-width: 1023px) calc(100vw - 32px), 600px"
                  alt="Starbase launch tower at sunset, photographed by Sean Kenneth Doherty"
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <p className="mt-3 pt-3 border-t border-white/10 text-xs tracking-[0.16em] uppercase text-[var(--ink-muted)]">
                {serviceArea.cities}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Astronomy Research Highlight */}
      {(() => {
        const featured = astronomySummary.featured;
        return (
          <section className="px-4 sm:px-6 lg:px-8 py-14 md:py-20 bg-[#0a0a0a] border-t border-white/[0.08]">
            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7">
                <h2 className="font-wedding-display text-3xl sm:text-4xl md:text-5xl text-[#f4f1ea]">
                  {astronomySummary.totalObjects} minor-planet tracklets submitted to the MPC
                </h2>
                <p className="mt-4 text-[var(--ink-secondary)] text-base leading-relaxed max-w-2xl">
                  Alongside photography, I search archival DECam and CFHT telescope images for moving
                  objects. I measured {astronomySummary.totalObservations.toLocaleString('en-US')} positions
                  for {astronomySummary.totalObjects} of them against the Gaia star catalog and submitted
                  them to the IAU Minor Planet Center, which accepted every file for processing with{' '}
                  {astronomySummary.totalFaults} errors. {designationSentence()} Designations are
                  assigned by the MPC.
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-6">
                  <Link
                    href="/astronomy"
                    className="inline-flex items-center space-x-2 border border-[#c9a962]/60 text-[#f4f1ea] px-6 py-3 text-xs tracking-[0.16em] uppercase font-medium hover:border-[#c9a962] hover:bg-[#c9a962] hover:text-[#0a0a0a] transition-colors"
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
        );
      })()}

      <section className="px-4 sm:px-6 lg:px-8 py-14 border-y border-white/[0.08]">
        <div className="max-w-6xl mx-auto">
          <PressLogos theme="dark" />
        </div>
      </section>

      <Testimonials testimonials={featuredTestimonials} />

      <ClosingCta />
    </div>
  );
}
