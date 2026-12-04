import type { Metadata } from 'next';
import { astronomySummary } from '@/lib/content/astronomy-data';

const totalFiledStr = astronomySummary.totalFiled.toLocaleString();
const totalMdStr = astronomySummary.pipeline.multidomainVerified.toLocaleString();
const domainCount = astronomySummary.pipeline.multidomainBreakdown.length || 15;

export const metadata: Metadata = {
  title: `${totalFiledStr} MPC-Accepted Minor Planets & All-Sky Atlas | Sean Kenneth Doherty`,
  description: `${totalFiledStr} IAU Minor Planet Center–accepted minor planets (${astronomySummary.totalObservations.toLocaleString()} Gaia DR3 observations across DECam W84 & CFHT T14/568, ${astronomySummary.medianRmsArcsec.toFixed(3)}" median RMS, 0 faults) plus ${totalMdStr} SIMBAD-vetted multi-domain archival candidates across ${domainCount} domains via AstroOS.`,
  alternates: { canonical: '/astronomy' },
  openGraph: {
    title: `${totalFiledStr} MPC-Accepted Minor Planets & All-Sky Atlas | Sean Kenneth Doherty`,
    description: `${totalFiledStr} officially MPC-accepted minor planets (0 faults, ${astronomySummary.totalObservations.toLocaleString()} Gaia DR3 obs) and ${totalMdStr} SIMBAD-vetted archival candidates across ${domainCount} domains.`,
    url: '/astronomy',
    type: 'website',
  },
};

export default function AstronomyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
