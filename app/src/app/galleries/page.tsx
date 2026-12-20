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
      <section className="page-section">
        <div className="page-column">
          <h1 className="mb-12 text-display text-ink">
            {galleriesPage.hero.title} {galleriesPage.hero.titleAccent}
          </h1>
          <PortfolioCategoryGrid cards={homeCategoryCards} />
        </div>
      </section>
      <ClosingCta />
    </RouteShell>
  );
}
