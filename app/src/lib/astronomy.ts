/**
 * Formatting and copy for /astronomy, derived from the generated summary.
 * Client-safe. Search copy and JSON-LD live in content/astronomy-pages.ts.
 */
import { astronomySummary as S } from '@/lib/content/astronomy-summary';
import type { StatusTone } from '@/lib/content/astronomy-types';

export const RELEASE = {
  repo: 'https://github.com/seankd3/astro-discoveries',
  release: 'https://github.com/seankd3/astro-discoveries/releases/tag/v1.0.0',
  mrt: 'https://github.com/seankd3/astro-discoveries/blob/main/tables/mpc_accepted_minor_planets.mrt',
  csv: 'https://github.com/seankd3/astro-discoveries/blob/main/tables/mpc_accepted_minor_planets.csv',
  ades: 'https://github.com/seankd3/astro-discoveries/tree/main/mpc',
  samples: 'https://github.com/seankd3/astro-discoveries/tree/main/gold_samples',
  checksums: 'https://github.com/seankd3/astro-discoveries/blob/main/SHA256SUMS.txt',
  license: 'https://creativecommons.org/licenses/by/4.0/',
  manuscripts: [
    {
      label: 'Archival astrometry of 124 unidentified moving objects (W84, T14, 568)',
      href: 'https://github.com/seankd3/astro-discoveries/blob/main/manuscripts/rnaas_paper1_mpc_minor_planets.tex',
    },
    {
      label: 'Multi-mission X-ray flux changes checked against empty-sky controls',
      href: 'https://github.com/seankd3/astro-discoveries/blob/main/manuscripts/rnaas_paper2_xray_swings.tex',
    },
    {
      label: 'AstroOS: a multi-archive candidate search and audit framework',
      href: 'https://github.com/seankd3/astro-discoveries/blob/main/manuscripts/rnaas_paper3_astroos_framework.tex',
    },
  ],
} as const;

const n = (v: number) => v.toLocaleString('en-US');

/** "13 Dec 2026" from an ISO timestamp. */
export function formatDate(iso: string | null): string {
  if (!iso) return 'unknown date';
  const d = new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso);
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

/** "2026-12-02 06:27 UTC" */
export function formatUtc(iso: string): string {
  return `${iso.replace('T', ' ').slice(0, 16)} UTC`;
}

/** Exposure midpoint as submitted, to the second. */
export function formatObsTime(iso: string): string {
  return iso.replace('T', ' ').replace(/\.\d+Z$|Z$/, '');
}

export function formatRaHms(raDeg: number): string {
  const h = (((raDeg % 360) + 360) % 360) / 15;
  const hh = Math.floor(h);
  const m = (h - hh) * 60;
  const mm = Math.floor(m);
  const ss = (m - mm) * 60;
  return `${String(hh).padStart(2, '0')}h ${String(mm).padStart(2, '0')}m ${ss.toFixed(1).padStart(4, '0')}s`;
}

export function formatDecDms(decDeg: number): string {
  const sign = decDeg < 0 ? '−' : '+';
  const abs = Math.abs(decDeg);
  const d = Math.floor(abs);
  const m = (abs - d) * 60;
  const mm = Math.floor(m);
  const ss = (m - mm) * 60;
  return `${sign}${String(d).padStart(2, '0')}° ${String(mm).padStart(2, '0')}′ ${ss.toFixed(0).padStart(2, '0')}″`;
}

/** Colour per orbit class key (display only). */
export const CLASS_COLORS: Record<string, string> = {
  'main-belt': '#c9a962',
  hilda: '#c084fc',
  cybele: '#a78bfa',
  'outer-belt': '#818cf8',
  'mars-crosser': '#f87171',
  neo: '#fb923c',
  'jupiter-crosser': '#38bdf8',
  trojan: '#0ea5e9',
  inner: '#a3a3a3',
  outer: '#94a3b8',
  'no-orbit': '#525252',
};

export const TONE_CLASSES: Record<StatusTone, string> = {
  queue: 'border-[#2c2c2c] text-[#c9c9c9]',
  flag: 'border-[#a16207] text-[#fbbf24]',
  done: 'border-[#c9a962] text-[#c9a962]',
  other: 'border-[#2c2c2c] text-[#c9c9c9]',
  unknown: 'border-[#3f3f46] text-[#a1a1aa]',
};

/** "short-arc orbit (2.0-day arc), indicative only" */
export function orbitCaveat(arcDays: number): string {
  return `Short-arc orbit (${arcDays.toFixed(1)}-day arc), indicative only`;
}

/** "the MPC lists 123 as awaiting identification and 1 as near-duplicate (AHT0120)" */
export function statusClause(): string {
  const parts = S.status.groups.map(
    (g) => `${n(g.count)} as ${g.label.toLowerCase()}${g.ids.length ? ` (${g.ids.join(', ')})` : ''}`
  );
  const list = parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}` : parts[0];
  return `the MPC lists ${list}`;
}

export function designationSentence(): string {
  return S.status.designated === 0
    ? 'None has a provisional designation yet.'
    : `${n(S.status.designated)} ${S.status.designated === 1 ? 'has' : 'have'} a provisional designation.`;
}

export function sitesPhrase(): string {
  const byInstrument = new Map<string, string[]>();
  for (const s of S.sites) byInstrument.set(s.instrument, [...(byInstrument.get(s.instrument) || []), s.code]);
  return [...byInstrument].map(([inst, codes]) => `${inst} (${codes.join(', ')})`).join(' and ');
}

export function catalogsPhrase(): string {
  return S.catalogs.map((c) => `${c.name.replace(/^Gaia(\d)$/, 'Gaia DR$1')}: ${n(c.count)}`).join(' · ');
}

export const CREDIT_NOTE =
  'Provisional designations, linkages between tracklets and credit for new objects are assigned by the IAU Minor Planet Center, not by the observer. The status shown here is what the MPC reported on the date given.';
