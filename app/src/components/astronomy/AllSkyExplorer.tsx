'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { astronomyAtlas } from '@/lib/content/astronomy-atlas';
import type { FiledDiscovery } from '@/lib/content/astronomy-data';
import type { WavelengthBandId } from '@/lib/content/astronomy-summary';
import {
  WAVELENGTH_BAND_COLORS,
  buildAitoffOutlinePath,
  buildEclipticAitoffPath,
  buildGalacticLatitudePath,
  buildSkyCellPath,
  densityCellColor,
  formatCompactCount,
  projectHammerAitoff,
} from '@/lib/astronomy-atlas-utils';
import { ORBITAL_CLASS_STYLES } from '@/lib/astronomy';

interface AllSkyExplorerProps {
  selectedDomain: string | 'ALL';
  onSelectDomain: (domain: string | 'ALL') => void;
  filedDiscoveries: FiledDiscovery[];
}

type AtlasTab = 'sky' | 'spectrum' | 'velocity';

const SVG_W = 760;
const SVG_H = 396;
const CX = SVG_W / 2;
const CY = SVG_H / 2 + 4;
const RX = 338;
const RY = 169;

const CHART_W = 740;
const CHART_H = 260;
const CHART_PAD = { top: 20, right: 20, bottom: 38, left: 60 };

export default function AllSkyExplorer({
  selectedDomain,
  onSelectDomain,
  filedDiscoveries,
}: AllSkyExplorerProps) {
  const [activeTab, setActiveTab] = useState<AtlasTab>('sky');
  const [selectedBand, setSelectedBand] = useState<WavelengthBandId | 'ALL'>('ALL');
  const [showGalactic, setShowGalactic] = useState(true);
  const [showEcliptic, setShowEcliptic] = useState(true);
  const [showFiledMarkers, setShowFiledMarkers] = useState(true);
  const [hoveredCell, setHoveredCell] = useState<{
    ra0: number;
    ra1: number;
    dec0: number;
    dec1: number;
    count: number;
  } | null>(null);
  const [hoveredTimeIdx, setHoveredTimeIdx] = useState<number | null>(null);

  const activeDomainObj = useMemo(
    () =>
      selectedDomain === 'ALL'
        ? null
        : astronomyAtlas.domains.find((d) => d.domain === selectedDomain) || null,
    [selectedDomain]
  );

  // Determine active sparse sky cells & accent color based on domain or band selection
  const { activeCells, activeTotal, activeAccent, activeScopeLabel } = useMemo(() => {
    const grid = astronomyAtlas.skyGrid;
    if (activeDomainObj) {
      const cells = grid.byDomain[activeDomainObj.domain] || [];
      return {
        activeCells: cells,
        activeTotal: activeDomainObj.count,
        activeAccent: activeDomainObj.color,
        activeScopeLabel: activeDomainObj.label,
      };
    }
    if (selectedBand !== 'ALL') {
      const band = astronomyAtlas.wavelengthBands.find((b) => b.id === selectedBand);
      if (band) {
        const merged = new Map<string, [number, number, number]>();
        for (const dom of band.domains) {
          for (const [ri, di, cnt] of grid.byDomain[dom] || []) {
            const key = `${ri},${di}`;
            const prev = merged.get(key);
            if (prev) prev[2] += cnt;
            else merged.set(key, [ri, di, cnt]);
          }
        }
        return {
          activeCells: Array.from(merged.values()),
          activeTotal: band.count,
          activeAccent: band.color,
          activeScopeLabel: `${band.label} (${band.range})`,
        };
      }
    }
    return {
      activeCells: grid.all,
      activeTotal: grid.totalMapped,
      activeAccent: '#c9a962',
      activeScopeLabel: `All ${astronomyAtlas.domains.length} Multi-Domain Surveys`,
    };
  }, [activeDomainObj, selectedBand]);

  // Static projection geometry (outline, graticule, Galactic plane, Ecliptic)
  const projectionStatic = useMemo(() => {
    const outline = buildAitoffOutlinePath(CX, CY, RX, RY);
    const galacticEq = buildGalacticLatitudePath(0, CX, CY, RX, RY, 3);
    const galacticPlus20 = buildGalacticLatitudePath(20, CX, CY, RX, RY, 3);
    const galacticMinus20 = buildGalacticLatitudePath(-20, CX, CY, RX, RY, 3);
    const ecliptic = buildEclipticAitoffPath(CX, CY, RX, RY, 4);

    // Parallels of declination
    const decLines = [-60, -30, 0, 30, 60].map((dec) => {
      const pts: string[] = [];
      for (let ra = 360; ra >= 0; ra -= 6) {
        const p = projectHammerAitoff(ra, dec, CX, CY, RX, RY);
        pts.push(`${pts.length === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`);
      }
      const labelPt = projectHammerAitoff(360, dec, CX, CY, RX, RY);
      return { dec, d: pts.join(' '), labelPt };
    });

    // Meridians of right ascension (every 4h = 60°)
    const raLines = [60, 120, 180, 240, 300].map((ra) => {
      const pts: string[] = [];
      for (let dec = -90; dec <= 90; dec += 6) {
        const p = projectHammerAitoff(ra, dec, CX, CY, RX, RY);
        pts.push(`${pts.length === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`);
      }
      const labelPt = projectHammerAitoff(ra, 0, CX, CY, RX, RY);
      return { ra, hour: `${ra / 15}h`, d: pts.join(' '), labelPt };
    });

    return {
      outline,
      galacticEq,
      galacticPlus20,
      galacticMinus20,
      ecliptic,
      decLines,
      raLines,
    };
  }, []);

  // Projected sky density cells (memoized per filter)
  const projectedCells = useMemo(() => {
    const { raBinDeg, decBinDeg } = astronomyAtlas.skyGrid;
    let maxCount = 1;
    for (const [, , c] of activeCells) {
      if (c > maxCount) maxCount = c;
    }
    const logMax = Math.log10(maxCount + 1);
    let coveredSolid = 0;

    const items = activeCells.map(([ri, di, count]) => {
      const ra0 = ri * raBinDeg;
      const ra1 = ra0 + raBinDeg;
      const dec0 = -90 + di * decBinDeg;
      const dec1 = dec0 + decBinDeg;
      const d0 = (dec0 * Math.PI) / 180;
      const d1 = (dec1 * Math.PI) / 180;
      coveredSolid += Math.sin(d1) - Math.sin(d0);

      const t = logMax > 0 ? Math.log10(count + 1) / logMax : 0;
      return {
        key: `${ri}-${di}`,
        ra0,
        ra1,
        dec0,
        dec1,
        count,
        d: buildSkyCellPath(ra0, ra1, dec0, dec1, CX, CY, RX, RY),
        fill: densityCellColor(t, activeAccent),
      };
    });

    const coveragePct = ((coveredSolid / (astronomyAtlas.skyGrid.nRa * 2)) * 100).toFixed(1);
    return { items, maxCount, coveragePct };
  }, [activeCells, activeAccent]);

  const filedMarkers = useMemo(
    () =>
      filedDiscoveries.map((d) => ({
        id: d.id,
        orbitalClass: d.orbitalClass,
        color: ORBITAL_CLASS_STYLES[d.orbitalClass].color,
        pt: projectHammerAitoff(d.raMed, d.decMed, CX, CY, RX, RY),
      })),
    [filedDiscoveries]
  );

  // Velocity timeline geometry
  const timelineChart = useMemo(() => {
    const pts = astronomyAtlas.timeline;
    if (pts.length === 0) return null;
    const usableW = CHART_W - CHART_PAD.left - CHART_PAD.right;
    const usableH = CHART_H - CHART_PAD.top - CHART_PAD.bottom;
    const maxCum = Math.max(1, pts[pts.length - 1].cumulative);
    const maxAdded = Math.max(1, ...pts.map((p) => p.added));
    const stepX = pts.length > 1 ? usableW / (pts.length - 1) : usableW;
    const barW = Math.max(3, Math.min(12, usableW / Math.max(pts.length, 1) - 2));

    const coords = pts.map((p, i) => {
      const x = CHART_PAD.left + (pts.length > 1 ? i * stepX : usableW / 2);
      const yCum = CHART_PAD.top + (1 - p.cumulative / maxCum) * usableH;
      const barH = (p.added / maxAdded) * (usableH * 0.52);
      return { ...p, i, x, yCum, barH, barY: CHART_PAD.top + usableH - barH };
    });

    const linePath = coords
      .map((c, i) => `${i === 0 ? 'M' : 'L'}${c.x.toFixed(1)},${c.yCum.toFixed(1)}`)
      .join(' ');
    const areaPath = `${linePath} L${coords[coords.length - 1].x.toFixed(1)},${(
      CHART_PAD.top + usableH
    ).toFixed(1)} L${coords[0].x.toFixed(1)},${(CHART_PAD.top + usableH).toFixed(1)} Z`;

    return { coords, linePath, areaPath, maxCum, maxAdded, usableH, barW };
  }, []);

  const maxArchiveCount = useMemo(
    () => Math.max(1, ...astronomyAtlas.archives.map((a) => a.count)),
    []
  );

  const totalBandCount = useMemo(
    () => Math.max(1, astronomyAtlas.wavelengthBands.reduce((s, b) => s + b.count, 0)),
    []
  );

  const activeHoverTime =
    hoveredTimeIdx !== null && timelineChart
      ? timelineChart.coords[hoveredTimeIdx] ?? null
      : null;

  return (
    <section id="all-sky-atlas" aria-labelledby="atlas-heading" className="pb-12">
      {/* Header + Tabs */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-[#222]">
        <div>
          <p className="font-aerospace-display text-[10px] uppercase tracking-[0.2em] text-[#c9a962]">
            Multi-Messenger Sky Atlas
          </p>
          <h2
            id="atlas-heading"
            className="font-wedding-display text-2xl sm:text-3xl text-white mt-1"
          >
            All-Sky Discovery Footprint &amp; Survey Coverage
          </h2>
        </div>

        <div
          className="inline-flex border border-[#262626] p-0.5 self-start md:self-auto"
          role="tablist"
          aria-label="Sky atlas views"
        >
          {(
            [
              { id: 'sky', label: 'All-Sky Map' },
              { id: 'spectrum', label: 'Wavelength & Surveys' },
              { id: 'velocity', label: 'Discovery Growth' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 text-[11px] font-aerospace-display uppercase tracking-wider transition-colors ${
                activeTab === tab.id
                  ? 'bg-[#c9a962] text-[#0a0a0a] font-bold'
                  : 'text-[#8a8a8a] hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: All-Sky Hammer-Aitoff Density Map */}
      {activeTab === 'sky' && (
        <div className="mt-5 bg-[#0e0e0e] border border-[#1f1f1f] p-4 sm:p-6">
          {/* Filter controls */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 border-b border-[#1c1c1c]">
            <div className="flex flex-wrap items-center gap-2 font-aerospace-display text-[11px]">
              <button
                type="button"
                onClick={() => {
                  onSelectDomain('ALL');
                  setSelectedBand('ALL');
                }}
                className={`px-2.5 py-1 border transition-colors ${
                  selectedDomain === 'ALL' && selectedBand === 'ALL'
                    ? 'border-[#c9a962] bg-[#c9a962]/15 text-[#c9a962]'
                    : 'border-[#262626] text-[#8a8a8a] hover:text-white'
                }`}
              >
                All Sky ({formatCompactCount(astronomyAtlas.skyGrid.totalMapped)})
              </button>

              {astronomyAtlas.wavelengthBands.map((b) => {
                const active = selectedDomain === 'ALL' && selectedBand === b.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      onSelectDomain('ALL');
                      setSelectedBand(active ? 'ALL' : b.id);
                    }}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 border transition-colors ${
                      active
                        ? 'border-white/50 bg-white/10 text-white'
                        : 'border-[#222] text-[#8a8a8a] hover:text-white'
                    }`}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: b.color }}
                    />
                    {b.label.split(' ')[0]}
                  </button>
                );
              })}

              {activeDomainObj && (
                <span className="inline-flex items-center gap-2 px-2.5 py-1 border border-[#c9a962]/60 bg-[#c9a962]/10 text-white">
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: activeDomainObj.color }}
                  />
                  {activeDomainObj.shortLabel} ({activeDomainObj.count.toLocaleString()})
                  <button
                    type="button"
                    onClick={() => onSelectDomain('ALL')}
                    className="text-[#a3a3a3] hover:text-white ml-1"
                    aria-label="Clear domain filter"
                  >
                    ×
                  </button>
                </span>
              )}
            </div>

            {/* Overlay toggles */}
            <div className="flex flex-wrap items-center gap-3 font-aerospace-display text-[10px] uppercase tracking-wider text-[#8a8a8a]">
              <label className="inline-flex items-center gap-1.5 cursor-pointer hover:text-white">
                <input
                  type="checkbox"
                  checked={showGalactic}
                  onChange={(e) => setShowGalactic(e.target.checked)}
                  className="accent-[#c9a962]"
                />
                Galactic |b|=20°
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer hover:text-white">
                <input
                  type="checkbox"
                  checked={showEcliptic}
                  onChange={(e) => setShowEcliptic(e.target.checked)}
                  className="accent-[#c9a962]"
                />
                Ecliptic
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer hover:text-white">
                <input
                  type="checkbox"
                  checked={showFiledMarkers}
                  onChange={(e) => setShowFiledMarkers(e.target.checked)}
                  className="accent-[#c9a962]"
                />
                {filedDiscoveries.length} MPC Filed
              </label>
            </div>
          </div>

          {/* Hammer-Aitoff SVG */}
          <div className="mt-4 relative">
            <svg
              viewBox={`0 0 ${SVG_W} ${SVG_H}`}
              className="w-full h-auto block select-none"
              role="img"
              aria-label={`All-sky Hammer-Aitoff density heatmap for ${activeScopeLabel}`}
            >
              <defs>
                <clipPath id="aitoff-clip">
                  <path d={projectionStatic.outline} />
                </clipPath>
              </defs>

              {/* Background sky sphere */}
              <path
                d={projectionStatic.outline}
                fill="#090909"
                stroke="#2a2a2a"
                strokeWidth="1.2"
              />

              {/* Subtle graticule */}
              <g clipPath="url(#aitoff-clip)" stroke="#1b1b1b" strokeWidth="0.7" fill="none">
                {projectionStatic.decLines.map((l) => (
                  <path key={`dec-${l.dec}`} d={l.d} />
                ))}
                {projectionStatic.raLines.map((l) => (
                  <path key={`ra-${l.ra}`} d={l.d} />
                ))}
              </g>

              {/* Coarse 6°x6° anonymous density cells */}
              <g clipPath="url(#aitoff-clip)">
                {projectedCells.items.map((cell) => (
                  <path
                    key={cell.key}
                    d={cell.d}
                    fill={cell.fill}
                    stroke="#090909"
                    strokeWidth="0.3"
                    className="cursor-crosshair transition-opacity hover:opacity-80"
                    onMouseEnter={() =>
                      setHoveredCell({
                        ra0: cell.ra0,
                        ra1: cell.ra1,
                        dec0: cell.dec0,
                        dec1: cell.dec1,
                        count: cell.count,
                      })
                    }
                    onMouseLeave={() => setHoveredCell(null)}
                  />
                ))}
              </g>

              {/* Galactic Plane & |b|=20° extragalactic cut */}
              {showGalactic && (
                <g clipPath="url(#aitoff-clip)" fill="none" pointerEvents="none">
                  <path
                    d={projectionStatic.galacticEq}
                    stroke="#737373"
                    strokeWidth="1.1"
                    strokeOpacity="0.65"
                  />
                  <path
                    d={projectionStatic.galacticPlus20}
                    stroke="#525252"
                    strokeWidth="0.8"
                    strokeDasharray="3 3"
                    strokeOpacity="0.6"
                  />
                  <path
                    d={projectionStatic.galacticMinus20}
                    stroke="#525252"
                    strokeWidth="0.8"
                    strokeDasharray="3 3"
                    strokeOpacity="0.6"
                  />
                </g>
              )}

              {/* Ecliptic Plane */}
              {showEcliptic && (
                <path
                  d={projectionStatic.ecliptic}
                  clipPath="url(#aitoff-clip)"
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="0.9"
                  strokeDasharray="4 4"
                  strokeOpacity="0.5"
                  pointerEvents="none"
                />
              )}

              {/* Officially Filed MPC Minor Planet Markers */}
              {showFiledMarkers && (
                <g clipPath="url(#aitoff-clip)">
                  {filedMarkers.map((m) => (
                    <Link key={m.id} href={`/astronomy/${m.id}`}>
                      <circle
                        cx={m.pt.x}
                        cy={m.pt.y}
                        r="3.2"
                        fill={m.color}
                        stroke="#0a0a0a"
                        strokeWidth="0.9"
                        className="opacity-90 hover:opacity-100 transition-opacity"
                      >
                        <title>{`${m.id} (${m.orbitalClass}) — MPC Filed`}</title>
                      </circle>
                    </Link>
                  ))}
                </g>
              )}

              {/* Outer rim */}
              <path
                d={projectionStatic.outline}
                fill="none"
                stroke="#333"
                strokeWidth="1.2"
                pointerEvents="none"
              />

              {/* RA hour labels along equator */}
              <g className="font-aerospace-display" fontSize="9" fill="#737373" textAnchor="middle">
                {projectionStatic.raLines.map((l) => (
                  <text key={`ral-${l.ra}`} x={l.labelPt.x} y={l.labelPt.y + 12}>
                    {l.hour}
                  </text>
                ))}
                <text x={CX - RX - 14} y={CY + 3}>
                  24h
                </text>
                <text x={CX + RX + 14} y={CY + 3}>
                  0h
                </text>
                <text x={CX} y={CY - RY - 8}>
                  +90° Dec
                </text>
                <text x={CX} y={CY + RY + 14}>
                  −90° Dec
                </text>
              </g>
            </svg>
          </div>

          {/* Readout + Colorbar + Privacy Note */}
          <div className="mt-4 pt-3 border-t border-[#1c1c1c] flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-aerospace-display text-[11px] tabular-nums">
            <div className="text-[#a3a3a3]">
              {hoveredCell ? (
                <span>
                  Patch{' '}
                  <span className="text-white">
                    RA {hoveredCell.ra0}°–{hoveredCell.ra1}° · Dec{' '}
                    {hoveredCell.dec0 >= 0 ? `+${hoveredCell.dec0}` : hoveredCell.dec0}° to{' '}
                    {hoveredCell.dec1 >= 0 ? `+${hoveredCell.dec1}` : hoveredCell.dec1}°
                  </span>{' '}
                  —{' '}
                  <span className="text-[#c9a962] font-bold">
                    {hoveredCell.count.toLocaleString()} verified
                  </span>
                </span>
              ) : (
                <span>
                  <span className="text-white">{activeScopeLabel}</span> ·{' '}
                  <span className="text-[#c9a962]">{activeTotal.toLocaleString()}</span> mapped ·{' '}
                  <span className="text-white">{projectedCells.coveragePct}%</span> of celestial
                  sphere (6°×6° anonymous cells)
                </span>
              )}
            </div>

            {/* Log-density legend */}
            <div className="flex items-center gap-2 shrink-0 text-[10px] text-[#737373]">
              <span>1</span>
              <div className="flex h-2 w-24 overflow-hidden border border-[#262626]">
                {[0.08, 0.25, 0.45, 0.65, 0.85, 1].map((t) => (
                  <span
                    key={t}
                    className="flex-1"
                    style={{ backgroundColor: densityCellColor(t, activeAccent) }}
                  />
                ))}
              </div>
              <span>{projectedCells.maxCount.toLocaleString()}/cell (log)</span>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Multi-Wavelength Spectrum & Observatory Stack */}
      {activeTab === 'spectrum' && (
        <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Electromagnetic Spectrum Panel */}
          <div className="lg:col-span-5 bg-[#0e0e0e] border border-[#1f1f1f] p-5 flex flex-col justify-between">
            <div>
              <p className="font-aerospace-display text-[10px] uppercase tracking-[0.18em] text-[#737373]">
                Electromagnetic Coverage · 10+ Orders of Magnitude
              </p>
              <h3 className="font-wedding-display text-xl text-white mt-1">
                Radio to Gamma-Ray Spectrum
              </h3>

              {/* Proportional Log-Visualized Band Bar */}
              <div className="mt-5 flex h-3 w-full overflow-hidden border border-[#262626] bg-[#141414]">
                {astronomyAtlas.wavelengthBands.map((b) => {
                  const pct = Math.max(4, (b.count / totalBandCount) * 100);
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => {
                        onSelectDomain('ALL');
                        setSelectedBand(b.id);
                        setActiveTab('sky');
                      }}
                      title={`${b.label}: ${b.count.toLocaleString()} verified — click to view on sky map`}
                      style={{ width: `${pct}%`, backgroundColor: b.color }}
                      className="h-full hover:opacity-80 transition-opacity"
                    />
                  );
                })}
              </div>

              {/* Band Rows */}
              <div className="mt-5 divide-y divide-[#1a1a1a]">
                {astronomyAtlas.wavelengthBands.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      onSelectDomain('ALL');
                      setSelectedBand(b.id);
                      setActiveTab('sky');
                    }}
                    className="w-full py-3 text-left group hover:bg-[#141414] px-2 -mx-2 transition-colors"
                  >
                    <div className="flex items-baseline justify-between gap-3 font-aerospace-display text-xs tabular-nums">
                      <span className="inline-flex items-center gap-2 text-white group-hover:text-[#c9a962] transition-colors">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: b.color }}
                        />
                        {b.label}
                        <span className="text-[10px] text-[#666]">{b.range}</span>
                      </span>
                      <span className="text-white font-bold shrink-0">
                        {b.count.toLocaleString()}
                      </span>
                    </div>
                    <p className="mt-1 pl-4 text-[11px] text-[#737373] leading-snug">
                      {b.surveys}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            <p className="mt-4 pt-3 border-t border-[#1c1c1c] text-[11px] text-[#666]">
              Click any wavelength regime to inspect its sky footprint on the Hammer-Aitoff map.
            </p>
          </div>

          {/* Space & Ground Archives Stack */}
          <div className="lg:col-span-7 bg-[#0e0e0e] border border-[#1f1f1f] p-5">
            <div className="flex items-baseline justify-between gap-2 mb-4">
              <div>
                <p className="font-aerospace-display text-[10px] uppercase tracking-[0.18em] text-[#737373]">
                  Cross-Matched Public Archives ({astronomyAtlas.archives.length} Observatories)
                </p>
                <h3 className="font-wedding-display text-xl text-white mt-1">
                  Discoveries by Observatory &amp; Survey
                </h3>
              </div>
              <span className="font-aerospace-display text-[10px] text-[#666]">
                Multi-archive matches counted per contributing survey
              </span>
            </div>

            <div className="space-y-2.5 font-aerospace-display text-xs tabular-nums">
              {astronomyAtlas.archives.map((a) => {
                const logPct = Math.max(
                  3,
                  (Math.log10(a.count + 1) / Math.log10(maxArchiveCount + 1)) * 100
                );
                const bandColor = WAVELENGTH_BAND_COLORS[a.band] || '#c9a962';
                return (
                  <div key={a.id} className="space-y-1">
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-2 text-[#d4d4d4] truncate">
                        <span
                          className="w-1.5 h-1.5 rounded-full shrink-0"
                          style={{ backgroundColor: bandColor }}
                        />
                        {a.name}
                      </span>
                      <span className="text-white shrink-0">{a.count.toLocaleString()}</span>
                    </div>
                    <div className="h-1.5 w-full bg-[#161616] overflow-hidden">
                      <div
                        className="h-full transition-all"
                        style={{
                          width: `${logPct}%`,
                          backgroundColor: bandColor,
                          opacity: 0.82,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Discovery Velocity & Cumulative Growth */}
      {activeTab === 'velocity' && timelineChart && (
        <div className="mt-5 bg-[#0e0e0e] border border-[#1f1f1f] p-5">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-4 border-b border-[#1c1c1c]">
            <div>
              <p className="font-aerospace-display text-[10px] uppercase tracking-[0.18em] text-[#737373]">
                AstroOS Cloud Throughput ({astronomyAtlas.uniqueRuns.toLocaleString()} Survey Runs)
              </p>
              <h3 className="font-wedding-display text-xl text-white mt-1">
                Cumulative Multi-Domain Verification Curve
              </h3>
            </div>
            <div className="font-aerospace-display text-xs text-[#a3a3a3] tabular-nums">
              {activeHoverTime ? (
                <span>
                  <span className="text-white">{activeHoverTime.hourUtc.replace('T', ' ')}</span> ·{' '}
                  <span className="text-[#c9a962]">
                    +{activeHoverTime.added.toLocaleString()}/hr
                  </span>{' '}
                  · Total {activeHoverTime.cumulative.toLocaleString()}
                </span>
              ) : (
                <span>
                  Peak hour:{' '}
                  <span className="text-[#c9a962]">
                    +{timelineChart.maxAdded.toLocaleString()}/hr
                  </span>{' '}
                  · Cumulative:{' '}
                  <span className="text-white">
                    {timelineChart.maxCum.toLocaleString()}
                  </span>
                </span>
              )}
            </div>
          </div>

          <div className="mt-4">
            <svg
              viewBox={`0 0 ${CHART_W} ${CHART_H}`}
              className="w-full h-auto block select-none"
              role="img"
              aria-label="Hourly additions and cumulative verified discovery growth curve"
            >
              {/* Horizontal grid lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                const y = CHART_PAD.top + (1 - frac) * timelineChart.usableH;
                const val = Math.round(frac * timelineChart.maxCum);
                return (
                  <g key={frac}>
                    <line
                      x1={CHART_PAD.left}
                      x2={CHART_W - CHART_PAD.right}
                      y1={y}
                      y2={y}
                      stroke="#1b1b1b"
                      strokeWidth="1"
                    />
                    <text
                      x={CHART_PAD.left - 8}
                      y={y + 3}
                      textAnchor="end"
                      fill="#666"
                      fontSize="9"
                      className="font-aerospace-display"
                    >
                      {formatCompactCount(val)}
                    </text>
                  </g>
                );
              })}

              {/* Cumulative area fill */}
              <path d={timelineChart.areaPath} fill="#c9a962" fillOpacity="0.1" />

              {/* Hourly surge bars */}
              {timelineChart.coords.map((c) => (
                <rect
                  key={c.hourUtc}
                  x={c.x - timelineChart.barW / 2}
                  y={c.barY}
                  width={timelineChart.barW}
                  height={Math.max(1, c.barH)}
                  fill={hoveredTimeIdx === c.i ? '#38bdf8' : '#38bdf8'}
                  fillOpacity={hoveredTimeIdx === c.i ? 0.85 : 0.35}
                />
              ))}

              {/* Cumulative curve */}
              <path
                d={timelineChart.linePath}
                fill="none"
                stroke="#c9a962"
                strokeWidth="2"
              />

              {/* Hover targets */}
              {timelineChart.coords.map((c) => (
                <rect
                  key={`hit-${c.hourUtc}`}
                  x={c.x - Math.max(6, timelineChart.barW)}
                  y={CHART_PAD.top}
                  width={Math.max(12, timelineChart.barW * 2)}
                  height={timelineChart.usableH}
                  fill="transparent"
                  className="cursor-crosshair"
                  onMouseEnter={() => setHoveredTimeIdx(c.i)}
                  onMouseLeave={() => setHoveredTimeIdx(null)}
                />
              ))}

              {/* Active hover dot */}
              {activeHoverTime && (
                <circle
                  cx={activeHoverTime.x}
                  cy={activeHoverTime.yCum}
                  r="4"
                  fill="#c9a962"
                  stroke="#0a0a0a"
                  strokeWidth="1.5"
                  pointerEvents="none"
                />
              )}

              {/* X-axis tick labels (start, mid, end) */}
              {[
                timelineChart.coords[0],
                timelineChart.coords[Math.floor(timelineChart.coords.length / 2)],
                timelineChart.coords[timelineChart.coords.length - 1],
              ]
                .filter(Boolean)
                .map((c, idx) => (
                  <text
                    key={`x-${idx}`}
                    x={c.x}
                    y={CHART_H - 12}
                    textAnchor={idx === 0 ? 'start' : idx === 2 ? 'end' : 'middle'}
                    fill="#737373"
                    fontSize="9"
                    className="font-aerospace-display"
                  >
                    {c.hourUtc.slice(5, 16).replace('T', ' ')} UTC
                  </text>
                ))}
            </svg>

            <div className="mt-2 flex items-center gap-5 font-aerospace-display text-[10px] text-[#737373]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-[#c9a962]" /> Cumulative verified total
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-[#38bdf8]/45" /> Hourly ingestion surge
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
