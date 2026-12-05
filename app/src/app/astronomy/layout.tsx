import type { Metadata } from 'next';
import { astronomySummary } from '@/lib/content/astronomy-data';

const totalFiledStr = astronomySummary.totalFiled.toLocaleString();

export const metadata: Metadata = {
  title: `${totalFiledStr} MPC-Accepted Minor Planet Submissions | Sean Kenneth Doherty`,
  description: `${totalFiledStr} IAU Minor Planet Center–accepted short-arc minor planet astrometry submissions (${astronomySummary.totalObservations.toLocaleString()} Gaia DR3 native-pixel observations across DECam W84 and CFHT T14/568, ${astronomySummary.medianRmsArcsec.toFixed(3)}" median RMS, 0 faults, live WAMO-confirmed).`,
  alternates: { canonical: '/astronomy' },
  openGraph: {
    title: `${totalFiledStr} MPC-Accepted Minor Planet Submissions | Sean Kenneth Doherty`,
    description: `${totalFiledStr} IAU Minor Planet Center–accepted minor planet astrometry submissions (0 faults, ${astronomySummary.totalObservations.toLocaleString()} Gaia DR3 observations, live WAMO-confirmed across DECam W84 and CFHT T14/568).`,
    url: '/astronomy',
    type: 'website',
  },
};

export default function AstronomyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
