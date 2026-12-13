import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { filedDiscoveries } from '@/lib/content/astronomy-data';
import RouteShell from '@/components/RouteShell';
import { routeMetadata } from '@/lib/seo/metadata';
import DiscoveryDetailClient from '@/components/astronomy/DiscoveryDetailClient';

export function generateStaticParams() {
  return filedDiscoveries.map((d) => ({ id: d.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  return routeMetadata(`/astronomy/${(await params).id}/`);
}

export default async function DiscoveryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const index = filedDiscoveries.findIndex(
    (d) => d.id.toUpperCase() === id.toUpperCase()
  );

  if (index < 0) {
    notFound();
  }

  const discovery = filedDiscoveries[index];
  const prevId = index > 0 ? filedDiscoveries[index - 1].id : null;
  const nextId =
    index < filedDiscoveries.length - 1 ? filedDiscoveries[index + 1].id : null;

  return (
    <RouteShell path={`/astronomy/${discovery.id}/`}>
      <DiscoveryDetailClient
        discovery={discovery}
        index={index}
        total={filedDiscoveries.length}
        prevId={prevId}
        nextId={nextId}
      />
    </RouteShell>
  );
}
