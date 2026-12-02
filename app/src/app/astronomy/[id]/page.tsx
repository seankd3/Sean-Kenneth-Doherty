import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { filedDiscoveries, getFiledDiscovery } from '@/lib/content/astronomy-data';
import DiscoveryDetailClient from '@/components/astronomy/DiscoveryDetailClient';

export function generateStaticParams() {
  return filedDiscoveries.map((d) => ({ id: d.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const discovery = getFiledDiscovery(id);
  if (!discovery) {
    return { title: 'Discovery Not Found | Sean Kenneth Doherty' };
  }

  return {
    title: `${discovery.id} (${discovery.orbitalClass}) | Astronomy Discoveries`,
    description: `Official MPC-accepted minor planet discovery ${discovery.id} (${discovery.orbitalClass}, a = ${discovery.a.toFixed(2)} AU, e = ${discovery.e.toFixed(3)}, ${discovery.pixRms.toFixed(3)}" DE440s RMS across ${discovery.nObs} DECam W84 Gaia DR3 observations).`,
    alternates: { canonical: `/astronomy/${discovery.id}` },
    openGraph: {
      title: `${discovery.id} — ${discovery.orbitalClass}`,
      description: `MPC-accepted archival DECam (W84) discovery · ${discovery.nObs} obs · ${discovery.pixRms.toFixed(3)}" RMS · ${discovery.magMed.toFixed(2)} mag.`,
      url: `/astronomy/${discovery.id}`,
      images: [{ url: discovery.montage.src }],
    },
  };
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
    <DiscoveryDetailClient
      discovery={discovery}
      index={index}
      total={filedDiscoveries.length}
      prevId={prevId}
      nextId={nextId}
    />
  );
}
