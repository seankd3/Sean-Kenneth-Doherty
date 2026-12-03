'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import type { FiledDiscovery, OrbitalClass } from '@/lib/content/astronomy-data';
import {
  ORBITAL_CLASS_ORDER,
  ORBITAL_CLASS_STYLES,
  formatDecDms,
  formatRaHms,
  getSchematicOrbitAngleRad,
  keplerEllipseGeometry,
} from '@/lib/astronomy';
import { withBasePath } from '@/lib/site-paths';

interface OrbitalExplorerProps {
  discoveries: FiledDiscovery[];
  allDiscoveries: FiledDiscovery[];
  selectedClass: OrbitalClass | 'ALL';
  onSelectClass: (cls: OrbitalClass | 'ALL') => void;
}

type ViewMode = 'map' | 'ae' | 'sky';

const MAP_SIZE = 540;
const MAP_CENTER = MAP_SIZE / 2;
const MAP_SCALE = 36;

const AE_W = 560;
const AE_H = 380;
const AE_PAD = { top: 24, right: 24, bottom: 48, left: 54 };
const AE_A_MIN = 1.6;
const AE_A_MAX = 7.0;
const AE_E_MIN = 0;
const AE_E_MAX = 0.64;

const SKY_DEC_MIN = -45;
const SKY_DEC_MAX = 45;

function mapA(a: number) {
  const usableW = AE_W - AE_PAD.left - AE_PAD.right;
  return AE_PAD.left + ((a - AE_A_MIN) / (AE_A_MAX - AE_A_MIN)) * usableW;
}

function mapE(e: number) {
  const usableH = AE_H - AE_PAD.top - AE_PAD.bottom;
  return AE_PAD.top + (1 - (e - AE_E_MIN) / (AE_E_MAX - AE_E_MIN)) * usableH;
}

/** Astronomical sky chart convention: RA runs 24h (360°) on left to 0h (0°) on right. */
function mapRa(raDeg: number) {
  const usableW = AE_W - AE_PAD.left - AE_PAD.right;
  const clamped = ((raDeg % 360) + 360) % 360;
  return AE_PAD.left + ((360 - clamped) / 360) * usableW;
}

function mapDec(decDeg: number) {
  const usableH = AE_H - AE_PAD.top - AE_PAD.bottom;
  const clamped = Math.min(Math.max(decDeg, SKY_DEC_MIN), SKY_DEC_MAX);
  return AE_PAD.top + (1 - (clamped - SKY_DEC_MIN) / (SKY_DEC_MAX - SKY_DEC_MIN)) * usableH;
}

export default function OrbitalExplorer({
  discoveries,
  allDiscoveries,
  selectedClass,
  onSelectClass,
}: OrbitalExplorerProps) {
  const reduceMotion = useReducedMotion();
  const [view, setView] = useState<ViewMode>('map');
  const [previewMode, setPreviewMode] = useState<'blink' | 'sheet'>('blink');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [pinnedId, setPinnedId] = useState<string>('AHT0027');

  useEffect(() => {
    if (reduceMotion) setPreviewMode('sheet');
  }, [reduceMotion]);

  const activeDiscovery = useMemo(() => {
    const candidateId = hoveredId || pinnedId;
    return (
      discoveries.find((d) => d.id === candidateId) ||
      discoveries[0] ||
      allDiscoveries[0]
    );
  }, [hoveredId, pinnedId, discoveries, allDiscoveries]);

  const indexMap = useMemo(() => {
    const map = new Map<string, number>();
    allDiscoveries.forEach((d, idx) => map.set(d.id, idx));
    return map;
  }, [allDiscoveries]);

  const marsCrosserPath = useMemo(() => {
    const pts: string[] = [];
    for (let a = 1.666; a <= 4.7; a += 0.08) {
      const e = 1 - 1.666 / a;
      if (e >= AE_E_MIN && e <= AE_E_MAX) {
        pts.push(
          `${pts.length === 0 ? 'M' : 'L'} ${mapA(a).toFixed(1)} ${mapE(e).toFixed(1)}`
        );
      }
    }
    return pts.join(' ');
  }, []);

  // Exact ecliptic plane curve on equatorial (RA, Dec) sky chart: tan(dec) = tan(eps) * sin(ra)
  const eclipticPath = useMemo(() => {
    const epsRad = (23.439 * Math.PI) / 180;
    const tanEps = Math.tan(epsRad);
    const pts: string[] = [];
    for (let ra = 360; ra >= 0; ra -= 4) {
      const raRad = (ra * Math.PI) / 180;
      const dec = (Math.atan(tanEps * Math.sin(raRad)) * 180) / Math.PI;
      pts.push(
        `${pts.length === 0 ? 'M' : 'L'} ${mapRa(ra).toFixed(1)} ${mapDec(dec).toFixed(1)}`
      );
    }
    return pts.join(' ');
  }, []);

  const activeStyle = activeDiscovery
    ? ORBITAL_CLASS_STYLES[activeDiscovery.orbitalClass]
    : ORBITAL_CLASS_STYLES['Main-Belt Asteroid'];

  const l4WedgePath = useMemo(() => {
    const rInner = 4.65 * MAP_SCALE;
    const rOuter = 5.75 * MAP_SCALE;
    const a1 = ((-60 - 18) * Math.PI) / 180;
    const a2 = ((-60 + 18) * Math.PI) / 180;
    const x1i = MAP_CENTER + Math.cos(a1) * rInner;
    const y1i = MAP_CENTER + Math.sin(a1) * rInner;
    const x2i = MAP_CENTER + Math.cos(a2) * rInner;
    const y2i = MAP_CENTER + Math.sin(a2) * rInner;
    const x2o = MAP_CENTER + Math.cos(a2) * rOuter;
    const y2o = MAP_CENTER + Math.sin(a2) * rOuter;
    const x1o = MAP_CENTER + Math.cos(a1) * rOuter;
    const y1o = MAP_CENTER + Math.sin(a1) * rOuter;
    return `M ${x1i.toFixed(1)} ${y1i.toFixed(1)} A ${rInner} ${rInner} 0 0 1 ${x2i.toFixed(1)} ${y2i.toFixed(1)} L ${x2o.toFixed(1)} ${y2o.toFixed(1)} A ${rOuter} ${rOuter} 0 0 0 ${x1o.toFixed(1)} ${y1o.toFixed(1)} Z`;
  }, []);

  return (
    <section
      aria-labelledby="orbital-explorer-heading"
      className="border-y border-[#222] bg-[#0a0a0a]"
    >
      {/* Clean section header */}
      <div className="py-4 border-b border-[#1c1c1c] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h2
          id="orbital-explorer-heading"
          className="font-wedding-display text-2xl sm:text-3xl text-white"
        >
          Orbital Distribution
        </h2>

        <div
          className="inline-flex border border-[#262626] p-0.5 self-start sm:self-auto"
          role="tablist"
          aria-label="Orbital plot view"
        >
          <button
            type="button"
            role="tab"
            aria-selected={view === 'map'}
            onClick={() => setView('map')}
            className={`px-3 py-1 text-[11px] font-aerospace-display tracking-wider uppercase transition-colors ${
              view === 'map'
                ? 'bg-[#c9a962] text-[#0a0a0a] font-bold'
                : 'text-[#8a8a8a] hover:text-white'
            }`}
          >
            Solar System
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={view === 'ae'}
            onClick={() => setView('ae')}
            className={`px-3 py-1 text-[11px] font-aerospace-display tracking-wider uppercase transition-colors ${
              view === 'ae'
                ? 'bg-[#c9a962] text-[#0a0a0a] font-bold'
                : 'text-[#8a8a8a] hover:text-white'
            }`}
          >
            (a, e) Space
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={view === 'sky'}
            onClick={() => setView('sky')}
            className={`px-3 py-1 text-[11px] font-aerospace-display tracking-wider uppercase transition-colors ${
              view === 'sky'
                ? 'bg-[#c9a962] text-[#0a0a0a] font-bold'
                : 'text-[#8a8a8a] hover:text-white'
            }`}
          >
            Sky Map
          </button>
        </div>
      </div>

      {/* Main split: SVG chart + calm inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-7 xl:col-span-8 py-5 sm:py-6 lg:pr-8 border-b lg:border-b-0 lg:border-r border-[#1c1c1c] flex flex-col justify-between">
          {view === 'map' ? (
            <div className="w-full max-w-[520px] mx-auto">
              <svg
                viewBox={`0 0 ${MAP_SIZE} ${MAP_SIZE}`}
                className="w-full h-auto select-none"
                role="img"
                aria-label="Top-down schematic of filed minor planet orbits around the Sun relative to Earth, Mars, and Jupiter"
              >
                <defs>
                  <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#fde68a" stopOpacity="0.95" />
                    <stop offset="40%" stopColor="#c9a962" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#c9a962" stopOpacity="0" />
                  </radialGradient>
                </defs>

                {/* Main belt subtle annulus */}
                <circle
                  cx={MAP_CENTER}
                  cy={MAP_CENTER}
                  r={2.7 * MAP_SCALE}
                  fill="none"
                  stroke="#c9a962"
                  strokeOpacity="0.05"
                  strokeWidth={1.0 * MAP_SCALE}
                />

                {/* L4 Trojan stability wedge */}
                <path
                  d={l4WedgePath}
                  fill="#38bdf8"
                  fillOpacity="0.06"
                  stroke="#38bdf8"
                  strokeOpacity="0.2"
                  strokeDasharray="3 3"
                />
                <text
                  x={MAP_CENTER + Math.cos((-60 * Math.PI) / 180) * (5.92 * MAP_SCALE)}
                  y={MAP_CENTER + Math.sin((-60 * Math.PI) / 180) * (5.92 * MAP_SCALE)}
                  fill="#38bdf8"
                  fillOpacity="0.75"
                  fontSize="9.5"
                  fontFamily="var(--font-space-mono), monospace"
                  textAnchor="middle"
                >
                  L4
                </text>

                {/* Reference planet orbits */}
                {[
                  { name: 'EARTH', r: 1.0, stroke: '#737373', opacity: 0.45 },
                  { name: 'MARS', r: 1.52, stroke: '#f87171', opacity: 0.35 },
                  { name: 'HILDA 3:2', r: 3.97, stroke: '#c084fc', opacity: 0.25 },
                  { name: 'JUPITER 5.2 AU', r: 5.2, stroke: '#737373', opacity: 0.45 },
                ].map((planet) => (
                  <g key={planet.name}>
                    <circle
                      cx={MAP_CENTER}
                      cy={MAP_CENTER}
                      r={planet.r * MAP_SCALE}
                      fill="none"
                      stroke={planet.stroke}
                      strokeOpacity={planet.opacity}
                      strokeWidth={1}
                      strokeDasharray="3 4"
                    />
                    <text
                      x={MAP_CENTER}
                      y={MAP_CENTER + planet.r * MAP_SCALE + 11}
                      fill={planet.stroke}
                      fillOpacity={0.75}
                      fontSize="8.5"
                      fontFamily="var(--font-space-mono), monospace"
                      textAnchor="middle"
                    >
                      {planet.name}
                    </text>
                  </g>
                ))}

                {/* Jupiter dot */}
                <circle
                  cx={MAP_CENTER + 5.2 * MAP_SCALE}
                  cy={MAP_CENTER}
                  r={4}
                  fill="#d4d4d4"
                />
                <text
                  x={MAP_CENTER + 5.2 * MAP_SCALE - 6}
                  y={MAP_CENTER - 9}
                  fill="#a3a3a3"
                  fontSize="8.5"
                  fontFamily="var(--font-space-mono), monospace"
                  textAnchor="end"
                >
                  JUPITER
                </text>

                {/* Discovery Keplerian ellipses */}
                {discoveries.map((d) => {
                  const isActive = activeDiscovery?.id === d.id;
                  const style = ORBITAL_CLASS_STYLES[d.orbitalClass];
                  const seed = indexMap.get(d.id) ?? 0;
                  const angleRad = getSchematicOrbitAngleRad(d.orbitalClass, d.raMed, seed);
                  const geom = keplerEllipseGeometry(
                    d.a,
                    d.e,
                    MAP_SCALE,
                    MAP_CENTER,
                    MAP_CENTER,
                    angleRad
                  );

                  return (
                    <g
                      key={d.id}
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredId(d.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      onClick={() => setPinnedId(d.id)}
                    >
                      <g transform={geom.transform}>
                        <ellipse
                          cx={-geom.c}
                          cy={0}
                          rx={geom.rx}
                          ry={geom.ry}
                          fill="none"
                          stroke={style.color}
                          strokeWidth={isActive ? 2 : 0.95}
                          strokeOpacity={isActive ? 0.95 : 0.3}
                        />
                      </g>
                      <circle
                        cx={geom.perihelion.x}
                        cy={geom.perihelion.y}
                        r={isActive ? 5 : 3}
                        fill={style.color}
                        stroke="#0a0a0a"
                        strokeWidth={isActive ? 1.4 : 0.7}
                      />
                      <circle
                        cx={geom.perihelion.x}
                        cy={geom.perihelion.y}
                        r={10}
                        fill="transparent"
                      />
                    </g>
                  );
                })}

                <circle cx={MAP_CENTER} cy={MAP_CENTER} r={13} fill="url(#sunGlow)" />
                <circle cx={MAP_CENTER} cy={MAP_CENTER} r={3.5} fill="#fef3c7" />
              </svg>
            </div>
          ) : view === 'ae' ? (
            <div className="w-full max-w-[560px] mx-auto my-auto">
              <svg
                viewBox={`0 0 ${AE_W} ${AE_H}`}
                className="w-full h-auto select-none"
                role="img"
                aria-label="Scatter plot of semi-major axis versus eccentricity for all filed discoveries"
              >
                {[2, 3, 4, 5, 6].map((aTick) => (
                  <g key={`a-${aTick}`}>
                    <line
                      x1={mapA(aTick)}
                      y1={AE_PAD.top}
                      x2={mapA(aTick)}
                      y2={AE_H - AE_PAD.bottom}
                      stroke="#1c1c1c"
                      strokeWidth={1}
                    />
                    <text
                      x={mapA(aTick)}
                      y={AE_H - AE_PAD.bottom + 18}
                      fill="#737373"
                      fontSize="10"
                      fontFamily="var(--font-space-mono), monospace"
                      textAnchor="middle"
                    >
                      {aTick}.0
                    </text>
                  </g>
                ))}
                {[0, 0.15, 0.3, 0.45, 0.6].map((eTick) => (
                  <g key={`e-${eTick}`}>
                    <line
                      x1={AE_PAD.left}
                      y1={mapE(eTick)}
                      x2={AE_W - AE_PAD.right}
                      y2={mapE(eTick)}
                      stroke="#1c1c1c"
                      strokeWidth={1}
                    />
                    <text
                      x={AE_PAD.left - 10}
                      y={mapE(eTick) + 3}
                      fill="#737373"
                      fontSize="10"
                      fontFamily="var(--font-space-mono), monospace"
                      textAnchor="end"
                    >
                      {eTick.toFixed(2)}
                    </text>
                  </g>
                ))}

                <line
                  x1={mapA(3.97)}
                  y1={AE_PAD.top}
                  x2={mapA(3.97)}
                  y2={AE_H - AE_PAD.bottom}
                  stroke="#c084fc"
                  strokeOpacity={0.3}
                  strokeDasharray="4 4"
                />
                <text
                  x={mapA(3.97) + 4}
                  y={AE_PAD.top + 14}
                  fill="#c084fc"
                  fontSize="9"
                  fontFamily="var(--font-space-mono), monospace"
                >
                  Hilda 3:2
                </text>

                <line
                  x1={mapA(5.2)}
                  y1={AE_PAD.top}
                  x2={mapA(5.2)}
                  y2={AE_H - AE_PAD.bottom}
                  stroke="#38bdf8"
                  strokeOpacity={0.35}
                  strokeDasharray="4 4"
                />
                <text
                  x={mapA(5.2) + 4}
                  y={AE_PAD.top + 14}
                  fill="#38bdf8"
                  fontSize="9"
                  fontFamily="var(--font-space-mono), monospace"
                >
                  Jupiter 1:1
                </text>

                <path
                  d={marsCrosserPath}
                  fill="none"
                  stroke="#f87171"
                  strokeOpacity={0.55}
                  strokeWidth={1.2}
                  strokeDasharray="5 4"
                />
                <text
                  x={mapA(2.25)}
                  y={mapE(0.36)}
                  fill="#f87171"
                  fontSize="9"
                  fontFamily="var(--font-space-mono), monospace"
                >
                  q = 1.666 AU
                </text>

                <rect
                  x={AE_PAD.left}
                  y={AE_PAD.top}
                  width={AE_W - AE_PAD.left - AE_PAD.right}
                  height={AE_H - AE_PAD.top - AE_PAD.bottom}
                  fill="none"
                  stroke="#2a2a2a"
                />

                <text
                  x={(AE_PAD.left + AE_W - AE_PAD.right) / 2}
                  y={AE_H - 10}
                  fill="#8a8a8a"
                  fontSize="10.5"
                  fontFamily="var(--font-space-mono), monospace"
                  textAnchor="middle"
                >
                  Semi-Major Axis a (AU)
                </text>
                <text
                  x={16}
                  y={(AE_PAD.top + AE_H - AE_PAD.bottom) / 2}
                  fill="#8a8a8a"
                  fontSize="10.5"
                  fontFamily="var(--font-space-mono), monospace"
                  textAnchor="middle"
                  transform={`rotate(-90 16 ${(AE_PAD.top + AE_H - AE_PAD.bottom) / 2})`}
                >
                  Eccentricity e
                </text>

                {discoveries.map((d) => {
                  const cx = mapA(Math.min(Math.max(d.a, AE_A_MIN), AE_A_MAX));
                  const cy = mapE(Math.min(Math.max(d.e, AE_E_MIN), AE_E_MAX));
                  const isActive = activeDiscovery?.id === d.id;
                  const style = ORBITAL_CLASS_STYLES[d.orbitalClass];

                  return (
                    <g
                      key={d.id}
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredId(d.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      onClick={() => setPinnedId(d.id)}
                    >
                      {isActive && (
                        <circle
                          cx={cx}
                          cy={cy}
                          r={10}
                          fill={style.color}
                          fillOpacity={0.16}
                          stroke={style.color}
                          strokeWidth={1}
                        />
                      )}
                      <circle
                        cx={cx}
                        cy={cy}
                        r={isActive ? 5.5 : 4}
                        fill={style.color}
                        stroke="#0a0a0a"
                        strokeWidth={1.1}
                      />
                      <circle cx={cx} cy={cy} r={12} fill="transparent" />
                      {isActive && (
                        <text
                          x={cx + (d.a > 5.7 ? -10 : 10)}
                          y={cy - 8}
                          fill="#ffffff"
                          fontSize="10"
                          fontFamily="var(--font-space-mono), monospace"
                          textAnchor={d.a > 5.7 ? 'end' : 'start'}
                        >
                          {d.id}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>
          ) : (
            <div className="w-full max-w-[560px] mx-auto my-auto">
              <svg
                viewBox={`0 0 ${AE_W} ${AE_H}`}
                className="w-full h-auto select-none"
                role="img"
                aria-label="Equatorial sky map plotting right ascension and declination of all filed discoveries relative to the ecliptic plane"
              >
                {/* RA grid lines (24h -> 0h) */}
                {[24, 20, 16, 12, 8, 4, 0].map((hr) => {
                  const x = mapRa(hr === 24 ? 359.999 : hr * 15);
                  return (
                    <g key={`ra-${hr}`}>
                      <line
                        x1={x}
                        y1={AE_PAD.top}
                        x2={x}
                        y2={AE_H - AE_PAD.bottom}
                        stroke="#1c1c1c"
                        strokeWidth={1}
                      />
                      <text
                        x={x}
                        y={AE_H - AE_PAD.bottom + 18}
                        fill="#737373"
                        fontSize="10"
                        fontFamily="var(--font-space-mono), monospace"
                        textAnchor="middle"
                      >
                        {hr}h
                      </text>
                    </g>
                  );
                })}

                {/* Dec grid lines (-45° to +45°) */}
                {[-30, -15, 0, 15, 30].map((dec) => (
                  <g key={`dec-${dec}`}>
                    <line
                      x1={AE_PAD.left}
                      y1={mapDec(dec)}
                      x2={AE_W - AE_PAD.right}
                      y2={mapDec(dec)}
                      stroke={dec === 0 ? '#2a2a2a' : '#1c1c1c'}
                      strokeWidth={1}
                      strokeDasharray={dec === 0 ? '4 4' : undefined}
                    />
                    <text
                      x={AE_PAD.left - 10}
                      y={mapDec(dec) + 3}
                      fill="#737373"
                      fontSize="10"
                      fontFamily="var(--font-space-mono), monospace"
                      textAnchor="end"
                    >
                      {dec > 0 ? `+${dec}°` : `${dec}°`}
                    </text>
                  </g>
                ))}

                {/* Ecliptic Plane curve */}
                <path
                  d={eclipticPath}
                  fill="none"
                  stroke="#c9a962"
                  strokeOpacity={0.5}
                  strokeWidth={1.3}
                  strokeDasharray="5 4"
                />
                <text
                  x={mapRa(90)}
                  y={mapDec(23.439) - 8}
                  fill="#c9a962"
                  fillOpacity={0.8}
                  fontSize="9"
                  fontFamily="var(--font-space-mono), monospace"
                  textAnchor="middle"
                >
                  ECLIPTIC PLANE
                </text>

                {/* Celestial Equator label */}
                <text
                  x={AE_W - AE_PAD.right - 6}
                  y={mapDec(0) - 5}
                  fill="#666"
                  fontSize="8.5"
                  fontFamily="var(--font-space-mono), monospace"
                  textAnchor="end"
                >
                  EQUATOR
                </text>

                {/* Plot border */}
                <rect
                  x={AE_PAD.left}
                  y={AE_PAD.top}
                  width={AE_W - AE_PAD.left - AE_PAD.right}
                  height={AE_H - AE_PAD.top - AE_PAD.bottom}
                  fill="none"
                  stroke="#2a2a2a"
                />

                {/* Axis labels */}
                <text
                  x={(AE_PAD.left + AE_W - AE_PAD.right) / 2}
                  y={AE_H - 10}
                  fill="#8a8a8a"
                  fontSize="10.5"
                  fontFamily="var(--font-space-mono), monospace"
                  textAnchor="middle"
                >
                  Right Ascension (J2000 · East Left)
                </text>
                <text
                  x={16}
                  y={(AE_PAD.top + AE_H - AE_PAD.bottom) / 2}
                  fill="#8a8a8a"
                  fontSize="10.5"
                  fontFamily="var(--font-space-mono), monospace"
                  textAnchor="middle"
                  transform={`rotate(-90 16 ${(AE_PAD.top + AE_H - AE_PAD.bottom) / 2})`}
                >
                  Declination (°)
                </text>

                {/* Discovery sky positions */}
                {discoveries.map((d) => {
                  const cx = mapRa(d.raMed);
                  const cy = mapDec(d.decMed);
                  const isActive = activeDiscovery?.id === d.id;
                  const style = ORBITAL_CLASS_STYLES[d.orbitalClass];

                  return (
                    <g
                      key={d.id}
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredId(d.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      onClick={() => setPinnedId(d.id)}
                    >
                      {isActive && (
                        <circle
                          cx={cx}
                          cy={cy}
                          r={11}
                          fill={style.color}
                          fillOpacity={0.18}
                          stroke={style.color}
                          strokeWidth={1}
                        />
                      )}
                      <circle
                        cx={cx}
                        cy={cy}
                        r={isActive ? 5.5 : 3.8}
                        fill={style.color}
                        stroke="#0a0a0a"
                        strokeWidth={1}
                      />
                      <circle cx={cx} cy={cy} r={12} fill="transparent" />
                      {isActive && (
                        <text
                          x={cx + (d.raMed < 60 ? -10 : 10)}
                          y={cy - 9}
                          fill="#ffffff"
                          fontSize="10"
                          fontFamily="var(--font-space-mono), monospace"
                          textAnchor={d.raMed < 60 ? 'end' : 'start'}
                        >
                          {d.id}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>
          )}

          {/* Subtle legend / filter */}
          <div className="mt-4 pt-3 border-t border-[#181818] flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-3">
              {ORBITAL_CLASS_ORDER.map((cls) => {
                const st = ORBITAL_CLASS_STYLES[cls];
                const isSelected = selectedClass === cls;
                return (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => onSelectClass(isSelected ? 'ALL' : cls)}
                    className={`inline-flex items-center gap-1.5 font-aerospace-display text-[11px] transition-colors ${
                      isSelected
                        ? 'text-white underline underline-offset-4 decoration-[#c9a962]'
                        : 'text-[#8a8a8a] hover:text-white'
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: st.color }}
                    />
                    {st.shortLabel}
                  </button>
                );
              })}
            </div>
            <span className="font-aerospace-display text-[10px] text-[#666]">
              {view === 'map'
                ? 'Click any orbit · schematic orientation'
                : view === 'ae'
                  ? 'Click any point to inspect'
                  : 'J2000 equatorial · all 4 DECam fields'}
            </span>
          </div>
        </div>

        {/* Calm Telemetry Inspector */}
        {activeDiscovery && (
          <div className="lg:col-span-5 xl:col-span-4 py-5 sm:py-6 lg:pl-8 flex flex-col justify-between">
            <div>
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="font-aerospace-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                  {activeDiscovery.id}
                </h3>
                <span className="inline-flex items-center gap-1.5 font-aerospace-display text-xs text-[#b5b5b5]">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: activeStyle.color }}
                  />
                  {activeDiscovery.orbitalClass}
                </span>
              </div>

              <p className="mt-1.5 text-xs text-[#8a8a8a] leading-relaxed">
                {activeDiscovery.batchTitle} · {activeDiscovery.proposal}
              </p>

              {/* Blink / Sheet preview */}
              <div className="mt-5">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="font-aerospace-display text-[10px] text-[#737373]">
                    {previewMode === 'blink'
                      ? `${activeDiscovery.blink.frameCount}-frame CCD blink`
                      : `${activeDiscovery.nObs} observations`}
                  </span>
                  <div className="inline-flex border border-[#262626] p-0.5">
                    <button
                      type="button"
                      onClick={() => setPreviewMode('blink')}
                      className={`px-2 py-0.5 text-[10px] font-aerospace-display uppercase transition-colors ${
                        previewMode === 'blink'
                          ? 'bg-[#c9a962] text-[#0a0a0a] font-bold'
                          : 'text-[#8a8a8a] hover:text-white'
                      }`}
                    >
                      Blink
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewMode('sheet')}
                      className={`px-2 py-0.5 text-[10px] font-aerospace-display uppercase transition-colors ${
                        previewMode === 'sheet'
                          ? 'bg-[#c9a962] text-[#0a0a0a] font-bold'
                          : 'text-[#8a8a8a] hover:text-white'
                      }`}
                    >
                      Sheet
                    </button>
                  </div>
                </div>

                {previewMode === 'blink' ? (
                  <Link
                    href={`/astronomy/${activeDiscovery.id}`}
                    className="block border border-[#222] bg-black p-2 hover:border-[#c9a962] transition-colors"
                    aria-label={`Open full discovery page for ${activeDiscovery.id}`}
                  >
                    <img
                      key={activeDiscovery.blink.src}
                      src={withBasePath(activeDiscovery.blink.src)}
                      alt={`${activeDiscovery.id} animated CCD blink timelapse`}
                      width={activeDiscovery.blink.width}
                      height={activeDiscovery.blink.height}
                      className="w-full max-w-[200px] mx-auto h-auto block"
                    />
                  </Link>
                ) : (
                  <Link
                    href={`/astronomy/${activeDiscovery.id}`}
                    className="block border border-[#222] bg-[#f8f8f6] p-1 hover:border-[#c9a962] transition-colors"
                    aria-label={`Open full discovery page for ${activeDiscovery.id}`}
                  >
                    <img
                      src={withBasePath(activeDiscovery.montage.src)}
                      alt={`${activeDiscovery.id} CCD detection stamp sheet`}
                      width={activeDiscovery.montage.width}
                      height={activeDiscovery.montage.height}
                      className="w-full h-auto block"
                    />
                  </Link>
                )}
              </div>

              {/* Clean ruled specification table */}
              <dl className="mt-5 divide-y divide-[#1c1c1c] font-aerospace-display text-xs tabular-nums">
                <div className="py-2 flex justify-between gap-2">
                  <dt className="text-[#737373]">Orbit (a, e)</dt>
                  <dd className="text-white">
                    {activeDiscovery.a.toFixed(3)} AU · e = {activeDiscovery.e.toFixed(4)}
                  </dd>
                </div>
                <div className="py-2 flex justify-between gap-2">
                  <dt className="text-[#737373]">Perihelion / Aphelion</dt>
                  <dd className="text-white">
                    {activeDiscovery.q.toFixed(2)} – {activeDiscovery.aphelionQ.toFixed(2)} AU
                  </dd>
                </div>
                <div className="py-2 flex justify-between gap-2">
                  <dt className="text-[#737373]">DE440s Radial RMS</dt>
                  <dd className="text-[#c9a962]">{activeDiscovery.pixRms.toFixed(4)}&Prime;</dd>
                </div>
                <div className="py-2 flex justify-between gap-2">
                  <dt className="text-[#737373]">Magnitude / SNR</dt>
                  <dd className="text-white">
                    {activeDiscovery.magMed.toFixed(2)} mag · {activeDiscovery.snrMed.toFixed(1)}σ
                  </dd>
                </div>
                <div className="py-2 flex justify-between gap-2">
                  <dt className="text-[#737373]">Coordinates</dt>
                  <dd className="text-[#b5b5b5]">
                    {formatRaHms(activeDiscovery.raMed)} {formatDecDms(activeDiscovery.decMed)}
                  </dd>
                </div>
              </dl>
            </div>

            <Link
              href={`/astronomy/${activeDiscovery.id}`}
              className="mt-5 w-full inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#c9a962] text-[#0a0a0a] hover:bg-white transition-colors font-aerospace-display text-xs tracking-[0.14em] uppercase font-bold"
            >
              Open {activeDiscovery.id}
              <ArrowUpRight size={15} />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
