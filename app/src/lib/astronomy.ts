import type { OrbitalClass } from '@/lib/content/astronomy-data';

export interface OrbitalClassStyle {
  label: OrbitalClass;
  shortLabel: string;
  color: string;
}

export const ORBITAL_CLASS_ORDER: OrbitalClass[] = [
  'Jupiter L4 Trojan',
  'Jupiter Trojan',
  'Mars-Crosser',
  'Hilda / Outer Belt',
  'Main-Belt Asteroid',
];

export const ORBITAL_CLASS_STYLES: Record<OrbitalClass, OrbitalClassStyle> = {
  'Jupiter L4 Trojan': {
    label: 'Jupiter L4 Trojan',
    shortLabel: 'L4 Trojan',
    color: '#38bdf8',
  },
  'Jupiter Trojan': {
    label: 'Jupiter Trojan',
    shortLabel: 'Jupiter Trojan',
    color: '#0ea5e9',
  },
  'Mars-Crosser': {
    label: 'Mars-Crosser',
    shortLabel: 'Mars-Crosser',
    color: '#f87171',
  },
  'Hilda / Outer Belt': {
    label: 'Hilda / Outer Belt',
    shortLabel: 'Hilda / Outer',
    color: '#c084fc',
  },
  'Main-Belt Asteroid': {
    label: 'Main-Belt Asteroid',
    shortLabel: 'Main Belt',
    color: '#c9a962',
  },
};

/** Format right ascension in degrees to sexagesimal HMS (e.g. 09h 09m 09.1s). */
export function formatRaHms(raDeg: number): string {
  const normalized = ((raDeg % 360) + 360) % 360;
  const totalHours = normalized / 15;
  const hours = Math.floor(totalHours);
  const remMin = (totalHours - hours) * 60;
  const minutes = Math.floor(remMin);
  const seconds = (remMin - minutes) * 60;
  return `${String(hours).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}m ${seconds
    .toFixed(1)
    .padStart(4, '0')}s`;
}

/** Format declination in degrees to sexagesimal DMS (e.g. +15° 57' 26"). */
export function formatDecDms(decDeg: number): string {
  const sign = decDeg >= 0 ? '+' : '−';
  const abs = Math.abs(decDeg);
  const deg = Math.floor(abs);
  const remMin = (abs - deg) * 60;
  const min = Math.floor(remMin);
  const sec = (remMin - min) * 60;
  return `${sign}${String(deg).padStart(2, '0')}° ${String(min).padStart(2, '0')}′ ${sec
    .toFixed(0)
    .padStart(2, '0')}″`;
}

/** Format an ISO UTC timestamp concisely (YYYY-MM-DD HH:MM UTC). */
export function formatUtcShort(iso: string): string {
  if (!iso) return '—';
  const clean = iso.replace('T', ' ').replace(/\.\d+/, '').replace(/\+00:00$/, '').replace(/Z$/, '');
  return `${clean.slice(0, 16)} UTC`;
}

/** Format an ISO UTC timestamp for observation tables (YYYY-MM-DD HH:MM:SS). */
export function formatObsUtc(iso: string): string {
  if (!iso) return '—';
  return iso.replace('T', ' ').replace(/\.\d+Z$/, '').replace(/Z$/, '');
}

/**
 * Deterministic visual orientation angle (radians) for plotting an orbit
 * in a top-down schematic when only (a, e, q, RA) are known from a short arc.
 * Keeps Jupiter L4 Trojans visibly clustered around the L4 Lagrange wedge (+60 deg
 * ahead of Jupiter) while spreading Main-Belt orbits smoothly by sky longitude.
 */
export function getSchematicOrbitAngleRad(
  orbitalClass: OrbitalClass,
  raMed: number,
  indexSeed: number
): number {
  if (orbitalClass === 'Jupiter L4 Trojan' || orbitalClass === 'Jupiter Trojan') {
    // Jupiter is placed at 0 deg (3 o'clock); L4 leads counter-clockwise at -60 deg in SVG coords
    const spread = ((indexSeed % 4) - 1.5) * 0.14;
    return -Math.PI / 3 + spread;
  }
  return ((raMed * 2.7 + indexSeed * 37) % 360) * (Math.PI / 180);
}

/**
 * Compute SVG ellipse geometry for a Keplerian orbit centered at a Sun focus (cx, cy).
 * In SVG coordinates, rotating around the Sun by `angleRad` places perihelion at `angleRad`.
 */
export function keplerEllipseGeometry(
  a: number,
  e: number,
  scalePxPerAu: number,
  sunX: number,
  sunY: number,
  angleRad: number
) {
  const rx = a * scalePxPerAu;
  const clampedE = Math.min(Math.max(e, 0), 0.92);
  const ry = rx * Math.sqrt(1 - clampedE * clampedE);
  const c = rx * clampedE; // Sun-to-ellipse-center offset toward aphelion
  const deg = (angleRad * 180) / Math.PI;

  // Perihelion sits at angleRad + PI? No: if ellipse center is shifted by (-c, 0) in local coords,
  // then perihelion is at (+rx - c, 0) = (+q*scale, 0), i.e., along `angleRad`, and aphelion is at (-Q*scale, 0).
  const qPx = a * (1 - clampedE) * scalePxPerAu;
  const aphelionPx = a * (1 + clampedE) * scalePxPerAu;

  return {
    rx,
    ry,
    c,
    deg,
    transform: `translate(${sunX} ${sunY}) rotate(${deg.toFixed(2)})`,
    perihelion: {
      x: sunX + Math.cos(angleRad) * qPx,
      y: sunY + Math.sin(angleRad) * qPx,
    },
    aphelion: {
      x: sunX - Math.cos(angleRad) * aphelionPx,
      y: sunY - Math.sin(angleRad) * aphelionPx,
    },
  };
}

export const MPEC_CREDIT_NOTE =
  'Every published minor planet is live-MPChecker-clean, live-CND-clean, accepted by the IAU Minor Planet Center with 0 faults, and confirmed in the live MPC WAMO whatcode processing queue. Per IAU / MPC policy (MPEC 2010-U20), provisional designations, multi-opposition linkages, and formal discovery credit are assigned by the MPC upon orbit verification and future numbering.';

/** Exact stamp cell crop boxes inside every 1512×504 DECam montage (6 cols × 2 rows). */
export const MONTAGE_STAMP_BOXES: ReadonlyArray<{
  x: number;
  y: number;
  w: number;
  h: number;
}> = [
  { x: 44, y: 83, w: 179, h: 180 },
  { x: 293, y: 83, w: 179, h: 180 },
  { x: 542, y: 83, w: 179, h: 180 },
  { x: 791, y: 83, w: 179, h: 180 },
  { x: 1040, y: 83, w: 179, h: 180 },
  { x: 1289, y: 83, w: 179, h: 180 },
  { x: 44, y: 306, w: 179, h: 180 },
  { x: 293, y: 306, w: 179, h: 180 },
  { x: 542, y: 306, w: 179, h: 180 },
  { x: 791, y: 306, w: 179, h: 180 },
  { x: 1040, y: 306, w: 179, h: 180 },
  { x: 1289, y: 306, w: 179, h: 180 },
];

/** Maps a montage stamp index (0..frameCount-1) to its closest observation index. */
export function mapFrameToObsIndex(
  frameIdx: number,
  frameCount: number,
  totalObs: number
): number {
  if (totalObs <= 0) return 0;
  if (frameCount <= 1) return 0;
  const idx = Math.round((frameIdx * (totalObs - 1)) / (frameCount - 1));
  return Math.min(Math.max(idx, 0), totalObs - 1);
}
