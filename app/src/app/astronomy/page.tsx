import AstronomyOverview from '@/components/astronomy/AstronomyOverview';
import RouteShell from '@/components/RouteShell';
import { astronomyDatasetNode } from '@/lib/content/astronomy-pages';
import { entityId, ref } from '@/lib/seo/entities';
import { routeMetadata } from '@/lib/seo/metadata';

const path = '/astronomy/';
export const metadata = routeMetadata(path);

export default function AstronomyPage() {
  return (
    <RouteShell path={path} nodes={[{ ...astronomyDatasetNode(), creator: ref(entityId.person) }]}>
      <AstronomyOverview />
    </RouteShell>
  );
}
