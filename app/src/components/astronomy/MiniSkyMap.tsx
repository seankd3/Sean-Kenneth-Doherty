'use client';

import { useMemo } from 'react';
import {
  buildAitoffOutlinePath,
  buildGalacticLatitudePath,
  buildSkyCellPath,
  densityCellColor,
} from '@/lib/astronomy-atlas-utils';

interface MiniSkyMapProps {
  /** Coarse 12°×12° sky bins: [raIdx(0..29), decIdx(0..14), count]. */
  bins: Array<[number, number, number]>;
  skyCoveragePct: number;
}

const W = 320;
const H = 168;
const CX = W / 2;
const CY = H / 2;
const RX = 152;
const RY = 76;

export default function MiniSkyMap({ bins, skyCoveragePct }: MiniSkyMapProps) {
  const { outline, galacticEq, cells } = useMemo(() => {
    const out = buildAitoffOutlinePath(CX, CY, RX, RY);
    const gal = buildGalacticLatitudePath(0, CX, CY, RX, RY, 6);
    let maxCount = 1;
    for (const [, , c] of bins) {
      if (c > maxCount) maxCount = c;
    }
    const logMax = Math.log10(maxCount + 1);
    const projected = bins.map(([ri, di, cnt]) => {
      const ra0 = ri * 12;
      const dec0 = -90 + di * 12;
      const t = logMax > 0 ? Math.log10(cnt + 1) / logMax : 0;
      return {
        key: `${ri}-${di}`,
        d: buildSkyCellPath(ra0, ra0 + 12, dec0, dec0 + 12, CX, CY, RX, RY),
        fill: densityCellColor(t, '#c9a962'),
      };
    });
    return { outline: out, galacticEq: gal, cells: projected };
  }, [bins]);

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full h-auto block"
      role="img"
      aria-label={`All-sky discovery footprint covering ${skyCoveragePct}% of the celestial sphere`}
    >
      <defs>
        <clipPath id="mini-aitoff-clip">
          <path d={outline} />
        </clipPath>
      </defs>
      <path d={outline} fill="#080808" stroke="#262626" strokeWidth="1" />
      <g clipPath="url(#mini-aitoff-clip)">
        {cells.map((c) => (
          <path key={c.key} d={c.d} fill={c.fill} stroke="#080808" strokeWidth="0.25" />
        ))}
        <path
          d={galacticEq}
          fill="none"
          stroke="#737373"
          strokeWidth="0.8"
          strokeDasharray="2 2"
          strokeOpacity="0.6"
        />
      </g>
      <path d={outline} fill="none" stroke="#333" strokeWidth="1" />
    </svg>
  );
}
