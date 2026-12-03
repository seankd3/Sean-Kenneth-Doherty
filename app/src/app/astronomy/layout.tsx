import type { Metadata } from 'next';
import { astronomySummary } from '@/lib/content/astronomy-data';

const totalVerifiedStr = astronomySummary.pipeline.totalVerified.toLocaleString();
const domainCount = astronomySummary.pipeline.multidomainBreakdown.length || 15;

export const metadata: Metadata = {
  title: `${totalVerifiedStr} Astronomical Discoveries | Sean Kenneth Doherty`,
  description: `${totalVerifiedStr} original astronomical discoveries verified across ${domainCount} astrophysical domains via AstroOS — including ${astronomySummary.totalFiled} IAU Minor Planet Center-accepted DECam (W84) minor planets (${astronomySummary.medianRmsArcsec.toFixed(3)}" median DE440s RMS), JWST Cosmic Dawn galaxies, cold brown dwarfs, strong lenses, and binary SMBHs.`,
  alternates: { canonical: '/astronomy' },
  openGraph: {
    title: `${totalVerifiedStr} Astronomical Discoveries | Sean Kenneth Doherty`,
    description: `${totalVerifiedStr} verified discoveries across ${domainCount} domains, plus ${astronomySummary.totalFiled} officially filed, MPC-accepted DECam minor planets (0 faults, ${astronomySummary.totalObservations} Gaia DR3 observations).`,
    url: '/astronomy',
    type: 'website',
  },
};

export default function AstronomyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
