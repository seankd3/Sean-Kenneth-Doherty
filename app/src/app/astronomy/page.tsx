import AstronomyDashboard from '@/components/astronomy/AstronomyDashboard';
import { astronomySummary } from '@/lib/content/astronomy-data';

const astronomyJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Dataset',
  name: 'Sean Kenneth Doherty — Officially Filed DECam Minor Planet Discoveries',
  description: `Official catalog of ${astronomySummary.totalFiled} IAU Minor Planet Center-accepted minor planets discovered in archival NOIRLab DECam (${astronomySummary.observatoryCode}) exposures with ${astronomySummary.totalObservations} Gaia DR3 native-pixel observations.`,
  url: 'https://seankennethdoherty.com/astronomy',
  creator: {
    '@type': 'Person',
    name: 'Sean Kenneth Doherty',
    url: 'https://seankennethdoherty.com',
  },
  keywords: [
    'Minor Planet Center',
    'DECam',
    'Gaia DR3',
    'asteroid discovery',
    'Jupiter L4 Trojan',
    'Mars-Crosser',
    'W84',
    'ADES 2022',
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
