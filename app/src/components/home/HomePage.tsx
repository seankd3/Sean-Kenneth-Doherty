import Link from 'next/link';
import {
  aerospaceCardPhoto,
  homeCategoryCards,
  homeHeroPhoto,
  homeAboutPhoto,
  getFirstLandscapeGalleryImage,
} from '@/lib/gallery-config';
import Photo from '@/components/Photo';
import PortfolioCategoryGrid from '@/components/PortfolioCategoryGrid';
import { homePage, career, contactCta, contactHref, getInquiryType } from '@/lib/content';
import { astronomySummary } from '@/lib/content/astronomy-summary';
import { designationSentence } from '@/lib/astronomy';
import { withBasePath } from '@/lib/site-paths';
import { featuredTestimonials } from '@/lib/testimonials';
import Testimonials from '@/components/Testimonials';
import PressLogos from '@/components/PressLogos';
import ClosingCta from '@/components/ClosingCta';

const sectionHeading = 'mb-8 text-body font-medium text-ink';

export default function HomePage() {
  const featured = astronomySummary.featured;

  return (
    <>
      {/* Hero: the photograph fills the screen; a bottom scrim keeps the text readable without dimming faces. */}
      <section className="relative flex min-h-[84svh] items-end overflow-hidden bg-surface">
        <Photo
          photo={homeHeroPhoto}
          sizes="100vw"
          priority
          alt="Bride and groom by the water, photographed by Sean Kenneth Doherty"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="relative w-full bg-gradient-to-t from-scrim/85 via-scrim/50 to-transparent pb-12 pt-32 sm:pb-16">
          <div className="page-column">
            <h1 className="name-heading text-on-photo">
              Sean <span className="text-name-accent">Kenneth</span> Doherty
            </h1>
            <p className="mt-3 max-w-prose text-body text-on-photo/90">{homePage.hero.description}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href={contactCta.path} className="button-primary">
                {homePage.hero.cta}
              </Link>
              <Link href="/galleries/" className="button-on-photo">
                {homePage.hero.ctaSecondary}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="page-section">
        <div className="page-column">
          <h2 className={sectionHeading}>Selected work</h2>
          <PortfolioCategoryGrid cards={homeCategoryCards} reveal />
        </div>
      </section>

      <section className="page-section border-t border-line">
        <div className="page-column">
          <h2 className={sectionHeading}>Commission and booking</h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {homePage.hirePaths.map((path) => {
              const photo =
                path.type === 'wedding'
                  ? getFirstLandscapeGalleryImage('weddings/lauren-elphin') ?? homeHeroPhoto
                  : path.type === 'event'
                    ? getFirstLandscapeGalleryImage('events/beach-house-concert') ?? homeHeroPhoto
                    : aerospaceCardPhoto;
              return (
                <div key={path.type} className="flex flex-col">
                  <div className="relative aspect-[3/2] overflow-hidden bg-surface">
                    <Photo
                      photo={photo}
                      sizes="(max-width: 767px) calc(100vw - 40px), 360px"
                      alt=""
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  </div>
                  <h3 className="mt-4 text-body font-medium text-ink">{path.label}</h3>
                  <p className="mt-1 flex-1 text-body text-ink-quiet">{path.description}</p>
                  <div className="mt-6 flex flex-wrap items-center gap-6">
                    <Link href={contactHref(path.type)} className="button-secondary">
                      {getInquiryType(path.type).verb}
                    </Link>
                    <Link href={path.explore} className="quiet-link text-small">
                      Gallery
                    </Link>
                    {path.type === 'wedding' && (
                      <Link href="/pricing/" className="quiet-link text-small">
                        Pricing
                      </Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="page-section border-t border-line">
        <div className="page-column grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
          <div>
            <h2 className={sectionHeading}>{homePage.about.title}</h2>
            <div className="max-w-prose space-y-4 text-body text-ink-quiet">
              {homePage.about.paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
            <Link href="/pricing/" className="text-link mt-8 inline-block text-body">
              Wedding pricing
            </Link>
          </div>
          <div className="relative aspect-[3/2] overflow-hidden bg-surface">
            <Photo
              photo={homeAboutPhoto}
              sizes="(max-width: 1023px) calc(100vw - 40px), 540px"
              alt="Starbase launch tower by the coast, photographed by Sean Kenneth Doherty"
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      <section className="page-section border-t border-line">
        <div className="page-column">
          <PressLogos />
        </div>
      </section>

      <section className="page-section border-t border-line">
        <div className="page-column grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="text-body font-medium text-ink">
              {astronomySummary.totalObjects} minor-planet tracklets submitted to the MPC
            </h2>
            <p className="mt-3 max-w-prose text-body text-ink-quiet">
              {career.engineeringBand} I also search archival DECam and CFHT telescope images for moving
              objects and have submitted {astronomySummary.totalObjects} tracklets (
              {astronomySummary.totalObservations.toLocaleString('en-US')} positions) to the IAU Minor Planet
              Center. {designationSentence()}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-6">
              <Link href="/resume/" className="button-secondary">
                Engineering résumé
              </Link>
              <Link href="/astronomy/" className="quiet-link text-small">
                See the tracklets
              </Link>
            </div>
          </div>

          {featured && (
            <Link
              href={`/astronomy/${featured.id}/`}
              className="group flex items-center gap-4 border border-line bg-surface p-4 transition-colors hover:border-line-strong active:bg-canvas lg:col-span-5"
            >
              <div className="w-24 shrink-0 bg-scrim">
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
                    className="block h-auto w-full [image-rendering:pixelated]"
                  />
                </picture>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-small text-ink underline-offset-4 group-hover:underline">
                  {featured.id}, {featured.instrument}
                </p>
                <p className="text-small tabular-nums text-ink-quiet">
                  {featured.rmsArcsec.toFixed(3)}&Prime; O&minus;C RMS
                </p>
              </div>
            </Link>
          )}
        </div>
      </section>

      <Testimonials testimonials={featuredTestimonials} />

      <ClosingCta />
    </>
  );
}
