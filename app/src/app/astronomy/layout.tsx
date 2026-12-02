import type { Metadata } from 'next';
import { astronomySummary } from '@/lib/content/astronomy-data';

export const metadata: Metadata = {
  title: 'Astronomical Discoveries | Sean Kenneth Doherty',
  description: `Official catalog of ${astronomySummary.totalFiled} IAU Minor Planet Center-accepted minor planet discoveries from archival NOIRLab DECam (W84) imagery with Gaia DR3 astrometry (${astronomySummary.medianRmsArcsec.toFixed(3)}" median DE440s RMS).`,
  alternates: { canonical: '/astronomy' },
  openGraph: {
    title: 'Astronomical Discoveries | Sean Kenneth Doherty',
    description: `${astronomySummary.totalFiled} officially filed, MPC-accepted minor planets (0 faults, ${astronomySummary.totalObservations} Gaia DR3 observations) including Jupiter L4 Trojans, Mars-Crossers, a Hilda, and Main-Belt Asteroids.`,
    url: '/astronomy',
    type: 'website',
  },
};

export default function AstronomyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
