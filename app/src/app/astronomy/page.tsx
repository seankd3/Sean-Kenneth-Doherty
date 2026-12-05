import AstronomyDashboard from '@/components/astronomy/AstronomyDashboard';
import { astronomySummary } from '@/lib/content/astronomy-data';

const astronomyJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Dataset',
  name: `Sean Kenneth Doherty — ${astronomySummary.totalFiled} MPC-Accepted Minor Planet Astrometry Submissions`,
  description: `${astronomySummary.totalFiled} IAU Minor Planet Center–accepted minor planet astrometry submissions (${astronomySummary.totalObservations} Gaia DR3 native-pixel observations across DECam W84 and CFHT T14/568, ${astronomySummary.medianRmsArcsec.toFixed(3)}" median DE440s RMS, 0 faults, live WAMO-confirmed in MPC identification/ITF queues awaiting multi-opposition linkage).`,
  url: 'https://seankennethdoherty.com/astronomy',
  creator: {
    '@type': 'Person',
    name: 'Sean Kenneth Doherty',
    url: 'https://seankennethdoherty.com',
  },
  keywords: [
    'Minor Planet Center',
    'DECam',
    'CFHT',
    'Gaia DR3',
    'minor planet astrometry',
    'archival precovery',
    'W84',
    'T14',
    '568',
    'ADES 2022',
    'DE440s',
  ],
};

export default function AstronomyPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(astronomyJsonLd) }}
      />
      <AstronomyDashboard />
    </>
  );
}
