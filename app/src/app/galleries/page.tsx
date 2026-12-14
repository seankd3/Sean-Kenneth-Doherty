import { galleriesPage } from '@/lib/content';
import { homeCategoryCards } from '@/lib/gallery-config';
import ClosingCta from '@/components/ClosingCta';
import PortfolioCategoryGrid from '@/components/PortfolioCategoryGrid';
import RouteShell from '@/components/RouteShell';
import { routeMetadata } from '@/lib/seo/metadata';

const path = '/galleries/';
export const metadata = routeMetadata(path);

export default function GalleriesPage() {
  return (
    <RouteShell path={path}>
      <div className="min-h-screen bg-[#0a0a0a]">
        <section className="relative overflow-hidden px-4 sm:px-6 lg:px-8 pt-10 pb-14 md:pt-16 md:pb-20 border-b border-white/[0.08]">
          <div className="max-w-7xl mx-auto">
            <div className="max-w-3xl">
              <h1 className="font-wedding-display text-5xl md:text-7xl text-[var(--ink)] mb-6">
                {galleriesPage.hero.title}{' '}
                <span className="text-[#c9a962]">{galleriesPage.hero.titleAccent}</span>
              </h1>

              <p className="text-[var(--ink-secondary)] text-lg md:text-xl leading-relaxed">
                {galleriesPage.hero.description}
              </p>
            </div>
          </div>
        </section>

        {/* Portfolio categories */}
        <section className="px-4 sm:px-6 lg:px-8 py-14 md:py-20 bg-[#0e0e0e]">
          <div className="max-w-7xl mx-auto">
            <h2 className="font-wedding-display text-3xl md:text-4xl text-[var(--ink)] mb-10">
              {galleriesPage.portfolioHeading}
            </h2>
            <PortfolioCategoryGrid cards={homeCategoryCards} />
          </div>
        </section>

        <ClosingCta />
      </div>
    </RouteShell>
  );
}
