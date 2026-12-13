import AstronomyDashboard from '@/components/astronomy/AstronomyDashboard';
import { astronomyHubCopy } from '@/lib/content/astronomy-pages';
import { filedDiscoveries } from '@/lib/content/astronomy-data';
import { siteConfig } from '@/lib/content/site';
import { entityId, ref } from '@/lib/seo/entities';
import RouteShell from '@/components/RouteShell';
import { routeMetadata } from '@/lib/seo/metadata';
import { getRoute } from '@/lib/seo/routes';
import { absoluteUrl } from '@/lib/seo/url';

const path = '/astronomy/';
export const metadata = routeMetadata(path);

const { dataset } = astronomyHubCopy;
const datasetNode = {
  '@type': 'Dataset',
  '@id': absoluteUrl('/astronomy/#dataset'),
  name: dataset.name,
  description: dataset.description,
  url: absoluteUrl(path),
  creator: ref(entityId.person),
  license: dataset.license,
  isAccessibleForFree: true,
  keywords: dataset.keywords,
  dateModified: getRoute(path).updated,
  sameAs: `${siteConfig.social.github}/astro-discoveries`,
  distribution: filedDiscoveries.map((d) => ({
    '@type': 'DataDownload',
    name: `${d.id} ADES XML`,
    encodingFormat: 'application/xml',
    contentUrl: absoluteUrl(d.adesXmlHref),
  })),
};

export default function AstronomyPage() {
  return (
    <RouteShell path={path} nodes={[datasetNode]}>
      <AstronomyDashboard />
    </RouteShell>
  );
}
