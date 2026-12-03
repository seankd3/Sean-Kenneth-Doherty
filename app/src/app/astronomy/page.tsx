import AstronomyDashboard from '@/components/astronomy/AstronomyDashboard';
import { astronomySummary } from '@/lib/content/astronomy-data';

const astronomyJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Dataset',
  name: `Sean Kenneth Doherty — ${astronomySummary.pipeline.totalVerified.toLocaleString()} Verified Astronomical Discoveries & MPC Minor Planet Catalog`,
  description: `${astronomySummary.pipeline.totalVerified.toLocaleString()} verified astronomical discoveries across ${astronomySummary.pipeline.multidomainBreakdown.length || 15} astrophysical domains via AstroOS, including ${astronomySummary.totalFiled} IAU Minor Planet Center-accepted minor planets discovered in archival NOIRLab DECam (${astronomySummary.observatoryCode}) exposures with ${astronomySummary.totalObservations} Gaia DR3 native-pixel observations.`,
  url: 'https://seankennethdoherty.com/astronomy',
  creator: {
    '@type': 'Person',
    name: 'Sean Kenneth Doherty',
    url: 'https://seankennethdoherty.com',
  },
  keywords: [
    'AstroOS',
    'Minor Planet Center',
    'DECam',
    'JWST',
    'DESI DR1',
    'Gaia DR3',
    'VLASS',
    'Kepler',
    'TESS',
    'asteroid discovery',
    'strong gravitational lens',
    'brown dwarf',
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
