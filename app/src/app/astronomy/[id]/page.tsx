import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import RouteShell from '@/components/RouteShell';
import ObjectDetail from '@/components/astronomy/ObjectDetail';
import { astronomyObjects, getAstronomyObject } from '@/lib/content/astronomy-data';
import { catalogRows } from '@/lib/content/astronomy-catalog';
import { trackletDatasetNode } from '@/lib/content/astronomy-pages';
import { astronomySummary } from '@/lib/content/astronomy-summary';
import { toFilterRow } from '@/lib/astronomy-filter';
import { entityId, ref } from '@/lib/seo/entities';
import { routeMetadata } from '@/lib/seo/metadata';

type Params = { params: Promise<{ id: string }> };

const navRows = catalogRows.map(toFilterRow);
const classLabels = Object.fromEntries(astronomySummary.classes.map((c) => [c.key, c.label]));

export const dynamicParams = false;

export function generateStaticParams() {
  return astronomyObjects.map((o) => ({ id: o.id }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  return routeMetadata(`/astronomy/${(await params).id}/`);
}

export default async function AstronomyObjectPage({ params }: Params) {
  const o = getAstronomyObject((await params).id);
  if (!o) notFound();
  return (
    <RouteShell path={`/astronomy/${o.id}/`} nodes={[{ ...trackletDatasetNode(o), creator: ref(entityId.person) }]}>
      <ObjectDetail o={o} navRows={navRows} classLabels={classLabels} />
    </RouteShell>
  );
}
