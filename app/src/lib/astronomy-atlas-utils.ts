/**
 * Pure astronomical sky-projection and color-mapping helpers for the
 * All-Sky Hammer-Aitoff Discovery Atlas.
 */

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

// J2000 IAU Galactic coordinate pole constants
const A_NGP = 192.85948 * DEG2RAD;
const D_NGP = 27.12825 * DEG2RAD;
const L_NCP = 122.93192 * DEG2RAD;
const SIN_DNGP = Math.sin(D_NGP);
const COS_DNGP = Math.cos(D_NGP);

export interface Point2D {
  x: number;
  y: number;
}

/**
 * Exact Hammer-Aitoff equal-area projection in astronomical sky convention:
 * RA runs 24h (360°) on the left → 12h (180°) at center → 0h (0°) on the right.
 * Returns pixel coordinates inside an ellipse centered at (cx, cy) with semi-axes (rx, ry).
 */
export function projectHammerAitoff(
  raDeg: number,
  decDeg: number,
  cx: number,
  cy: number,
  rx: number,
  ry: number
): Point2D {
  const clampedRa = Math.min(Math.max(raDeg, 0), 360);
  const clampedDec = Math.min(Math.max(decDeg, -90), 90);
  const lam = (180 - clampedRa) * DEG2RAD; // -pi (left, 24h) .. +pi (right, 0h)
  const phi = clampedDec * DEG2RAD;

  const cosPhi = Math.cos(phi);
  const halfLam = lam * 0.5;
  const denom = Math.sqrt(Math.max(1e-9, 1 + cosPhi * Math.cos(halfLam)));

  // Normalized Hammer coordinates in [-1, 1]
  const nx = (cosPhi * Math.sin(halfLam)) / denom;
  const ny = Math.sin(phi) / denom;

  return {
    x: cx + nx * rx,
    y: cy - ny * ry,
  };
}

/** Convert Galactic (lDeg, bDeg) to J2000 Equatorial (raDeg in [0, 360), decDeg in [-90, 90]). */
export function galacticToEquatorial(lDeg: number, bDeg: number): { ra: number; dec: number } {
  const l = lDeg * DEG2RAD;
  const b = bDeg * DEG2RAD;
  const sinB = Math.sin(b);
  const cosB = Math.cos(b);
  const dl = L_NCP - l;

  const sinDec = Math.min(1, Math.max(-1, sinB * SIN_DNGP + cosB * COS_DNGP * Math.cos(dl)));
  const dec = Math.asin(sinDec) * RAD2DEG;

  const y = cosB * Math.sin(dl);
  const x = sinB * COS_DNGP - cosB * SIN_DNGP * Math.cos(dl);
  const ra = ((Math.atan2(y, x) + A_NGP) * RAD2DEG % 360 + 360) % 360;

  return { ra, dec };
}

/** Build one or more SVG path segments for a constant Galactic latitude curve (splits across RA 0°/360°). */
export function buildGalacticLatitudePath(
  bDeg: number,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  stepDeg = 3
): string {
  const segments: string[] = [];
  let prevRa: number | null = null;
  let current: string[] = [];

  for (let l = 0; l <= 360; l += stepDeg) {
    const { ra, dec } = galacticToEquatorial(l, bDeg);
    const pt = projectHammerAitoff(ra, dec, cx, cy, rx, ry);
    if (prevRa !== null && Math.abs(ra - prevRa) > 90) {
      if (current.length > 1) segments.push(current.join(' '));
      current = [`M ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`];
    } else {
      current.push(`${current.length === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`);
    }
    prevRa = ra;
  }
  if (current.length > 1) segments.push(current.join(' '));
  return segments.join(' ');
}

/** Build SVG path for the Ecliptic plane (obliquity 23.4393°) in Hammer-Aitoff. */
export function buildEclipticAitoffPath(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  stepDeg = 4
): string {
  const tanEps = Math.tan(23.4393 * DEG2RAD);
  const cmds: string[] = [];
  for (let ra = 360; ra >= 0; ra -= stepDeg) {
    const dec = Math.atan(tanEps * Math.sin(ra * DEG2RAD)) * RAD2DEG;
    const pt = projectHammerAitoff(ra, dec, cx, cy, rx, ry);
    cmds.push(`${cmds.length === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`);
  }
  return cmds.join(' ');
}

/** Build projected quad path for an equatorial sky cell [ra0, ra1] x [dec0, dec1]. */
export function buildSkyCellPath(
  ra0: number,
  ra1: number,
  dec0: number,
  dec1: number,
  cx: number,
  cy: number,
  rx: number,
  ry: number
): string {
  const p0 = projectHammerAitoff(ra0, dec0, cx, cy, rx, ry);
  const p1 = projectHammerAitoff(ra1, dec0, cx, cy, rx, ry);
  const p2 = projectHammerAitoff(ra1, dec1, cx, cy, rx, ry);
  const p3 = projectHammerAitoff(ra0, dec1, cx, cy, rx, ry);
  return `M${p0.x.toFixed(1)},${p0.y.toFixed(1)}L${p1.x.toFixed(1)},${p1.y.toFixed(1)}L${p2.x.toFixed(1)},${p2.y.toFixed(1)}L${p3.x.toFixed(1)},${p3.y.toFixed(1)}Z`;
}

/** Build outer boundary ellipse-like Hammer-Aitoff border path (RA 360° left edge + RA 0° right edge). */
export function buildAitoffOutlinePath(cx: number, cy: number, rx: number, ry: number): string {
  const pts: Point2D[] = [];
  for (let dec = -90; dec <= 90; dec += 3) {
    pts.push(projectHammerAitoff(360, dec, cx, cy, rx, ry));
  }
  for (let dec = 90; dec >= -90; dec -= 3) {
    pts.push(projectHammerAitoff(0, dec, cx, cy, rx, ry));
  }
  return (
    pts
      .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
      .join(' ') + 'Z'
  );
}

/** Parse a hex color (#rrggbb) into [r, g, b]. */
function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const n = parseInt(clean.length === 3 ? clean.replace(/(.)/g, '$1$1') : clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/**
 * Maps a normalized density t in [0, 1] to a legible dark-mode luminance ramp
 * anchored on `accentHex` (dark floor → saturated accent → warm high-density highlight).
 */
export function densityCellColor(t: number, accentHex: string): string {
  const clamped = Math.min(1, Math.max(0, t));
  const [ar, ag, ab] = hexToRgb(accentHex);

  if (clamped < 0.72) {
    const u = clamped / 0.72;
    const base = 18;
    const r = Math.round(base + (ar - base) * (0.18 + 0.82 * u));
    const g = Math.round(base + (ag - base) * (0.18 + 0.82 * u));
    const b = Math.round(base + (ab - base) * (0.18 + 0.82 * u));
    return `rgb(${r},${g},${b})`;
  }
  const u = (clamped - 0.72) / 0.28;
  const r = Math.round(ar + (255 - ar) * u * 0.62);
  const g = Math.round(ag + (248 - ag) * u * 0.62);
  const b = Math.round(ab + (225 - ab) * u * 0.55);
  return `rgb(${r},${g},${b})`;
}

/** Format large counts cleanly for compact labels (e.g., 464,686 or 281.1k). */
export function formatCompactCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 10_000) return `${(n / 1_000).toFixed(1)}k`;
  return n.toLocaleString();
}

export const WAVELENGTH_BAND_COLORS: Record<string, string> = {
  radio: '#fb923c',
  infrared: '#f472b6',
  optical: '#c9a962',
  xray: '#818cf8',
  gamma: '#f43f5e',
};

export const WAVELENGTH_BAND_LABELS: Record<string, string> = {
  radio: 'Radio',
  infrared: 'Infrared',
  optical: 'Optical',
  xray: 'X-Ray',
  gamma: 'Gamma-Ray',
};
