'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Maximize2,
} from 'lucide-react';
import type { FiledDiscovery } from '@/lib/content/astronomy-data';
import {
  MPEC_CREDIT_NOTE,
  ORBITAL_CLASS_STYLES,
  formatDecDms,
  formatObsUtc,
  formatRaHms,
  formatUtcShort,
  getSchematicOrbitAngleRad,
  keplerEllipseGeometry,
} from '@/lib/astronomy';
import { withBasePath } from '@/lib/site-paths';
import GalleryLightbox, { type LightboxPosition } from '@/components/GalleryLightbox';
import BlinkComparator from './BlinkComparator';

interface DiscoveryDetailClientProps {
  discovery: FiledDiscovery;
  index: number;
  total: number;
  prevId: string | null;
  nextId: string | null;
}

const NIGHT_COLORS = ['#c9a962', '#38bdf8', '#a3a3a3', '#f472b6'];

const ORBIT_SIZE = 380;
const ORBIT_CENTER = ORBIT_SIZE / 2;

const BULLSEYE_SIZE = 340;
const BULLSEYE_CENTER = BULLSEYE_SIZE / 2;
const BULLSEYE_RADIUS_PX = 132;

export default function DiscoveryDetailClient({
  discovery,
  index,
  total,
  prevId,
  nextId,
}: DiscoveryDetailClientProps) {
  const [lightboxPos, setLightboxPos] = useState<LightboxPosition | null>(null);
  const [activeObsIdx, setActiveObsIdx] = useState<number | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const style = ORBITAL_CLASS_STYLES[discovery.orbitalClass];
  const montageSrc = withBasePath(discovery.montage.src);

  const lightboxAlbums = useMemo(
    () => [
      {
        title: `${discovery.id} — DECam CCD Detection Stamps (${discovery.nObs} obs)`,
        images: [
          {
            src: montageSrc,
            name: `${discovery.id} montage`,
            width: discovery.montage.width,
            height: discovery.montage.height,
          },
        ],
      },
    ],
    [discovery.id, discovery.nObs, discovery.montage.width, discovery.montage.height, montageSrc]
  );

  const maxAuExtent = Math.max(5.6, discovery.aphelionQ * 1.12);
  const orbitScale = (ORBIT_SIZE / 2 - 22) / maxAuExtent;
  const orbitAngleRad = getSchematicOrbitAngleRad(discovery.orbitalClass, discovery.raMed, index);
  const orbitGeom = useMemo(
    () =>
      keplerEllipseGeometry(
        discovery.a,
        discovery.e,
        orbitScale,
        ORBIT_CENTER,
        ORBIT_CENTER,
        orbitAngleRad
      ),
    [discovery.a, discovery.e, orbitScale, orbitAngleRad]
  );

  const bullseyeMaxArcsec = useMemo(() => {
    const peak = Math.max(
      0.26,
      ...discovery.observations.map((o) => Math.hypot(o.resE, o.resN))
    );
    return peak > 0.28 ? 0.35 : 0.3;
  }, [discovery.observations]);

  const bullseyeScale = BULLSEYE_RADIUS_PX / bullseyeMaxArcsec;
  const activeObs =
    activeObsIdx !== null ? discovery.observations[activeObsIdx] ?? null : null;

  const copyText = (key: string, value: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(value).catch(() => {});
      setCopiedKey(key);
      setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 1800);
    }
  };

  const distinctNights = useMemo(
    () => [...new Set(discovery.observations.map((o) => o.night))].sort((a, b) => a - b),
    [discovery.observations]
  );

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white pb-24">
      {/* Compact navigation bar */}
      <div className="border-b border-[#1c1c1c]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/astronomy"
            className="inline-flex items-center gap-2 font-aerospace-display text-xs tracking-wider uppercase text-[#8a8a8a] hover:text-[#c9a962] transition-colors"
          >
            <ArrowLeft size={14} />
            All Discoveries
          </Link>

          <div className="flex items-center gap-2 font-aerospace-display text-xs">
            {prevId ? (
              <Link
                href={`/astronomy/${prevId}`}
                className="inline-flex items-center gap-1 px-2 py-1 border border-[#262626] text-[#b5b5b5] hover:border-[#c9a962] hover:text-[#c9a962] transition-colors"
              >
                <ChevronLeft size={13} />
                {prevId}
              </Link>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 py-1 border border-[#1a1a1a] text-[#444]">
                <ChevronLeft size={13} />
                Start
              </span>
            )}

            <span className="px-1.5 text-[11px] text-[#666] tabular-nums">
              {index + 1}/{total}
            </span>

            {nextId ? (
              <Link
                href={`/astronomy/${nextId}`}
                className="inline-flex items-center gap-1 px-2 py-1 border border-[#262626] text-[#b5b5b5] hover:border-[#c9a962] hover:text-[#c9a962] transition-colors"
              >
                {nextId}
                <ChevronRight size={13} />
              </Link>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 py-1 border border-[#1a1a1a] text-[#444]">
                End
                <ChevronRight size={13} />
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Clean Object Header + Hairline Spec Bar */}
        <header className="pt-8 pb-8 sm:pt-10 sm:pb-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
                <h1 className="font-aerospace-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-white">
                  {discovery.id}
                </h1>
                {discovery.iauDesignation && (
                  <span className="font-aerospace-display text-xl sm:text-2xl text-[#c9a962]">
                    {discovery.iauDesignation}
                  </span>
                )}
                <span className="inline-flex items-center gap-2 font-aerospace-display text-sm text-[#b5b5b5]">
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: style.color }}
                  />
                  {discovery.orbitalClass}
                </span>
              </div>

              <p className="mt-3 text-sm sm:text-base text-[#a3a3a3] max-w-2xl leading-relaxed">
                {discovery.batchTitle} ({discovery.proposal}) · {discovery.nObs} Gaia DR3
                observations across {discovery.nNights} nights ({discovery.arcDays.toFixed(2)}-day
                arc).
              </p>

              <p className="mt-2 font-aerospace-display text-xs text-[#737373] tabular-nums">
                RA {formatRaHms(discovery.raMed)} ({discovery.raMed.toFixed(5)}°) · Dec{' '}
                {formatDecDms(discovery.decMed)} ({discovery.decMed >= 0 ? '+' : ''}
                {discovery.decMed.toFixed(5)}°)
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5 shrink-0">
              {discovery.iauDesignation && (
                <>
                  <a
                    href={`https://ssd.jpl.nasa.gov/tools/sbdb_lookup.html#/?sstr=${encodeURIComponent(discovery.iauDesignation)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#c9a962] text-[#0a0a0a] hover:bg-white transition-colors font-aerospace-display text-xs tracking-wider uppercase font-bold"
                  >
                    JPL SBDB
                    <ArrowUpRight size={13} />
                  </a>
                  <a
                    href={`https://data.minorplanetcenter.net/explorer/?desig=${encodeURIComponent(discovery.iauDesignation)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#262626] text-[#d4d4d4] hover:border-[#c9a962] hover:text-[#c9a962] transition-colors font-aerospace-display text-xs tracking-wider uppercase"
                  >
                    MPC Explorer
                    <ArrowUpRight size={13} />
                  </a>
                </>
              )}
              <a
                href={withBasePath(discovery.adesXmlHref)}
                download={`${discovery.id}.xml`}
                className="inline-flex items-center gap-2 px-4 py-2 border border-[#c9a962] text-[#c9a962] hover:bg-[#c9a962] hover:text-[#0a0a0a] transition-colors font-aerospace-display text-xs tracking-wider uppercase"
              >
                <Download size={13} />
                ADES 2022 XML
              </a>
              <button
                type="button"
                onClick={() => setLightboxPos({ albumIndex: 0, imageIndex: 0 })}
                className="inline-flex items-center gap-2 px-4 py-2 border border-[#262626] text-[#d4d4d4] hover:border-[#c9a962] hover:text-[#c9a962] transition-colors font-aerospace-display text-xs tracking-wider uppercase"
              >
                <Maximize2 size={13} />
                Zoom Sheet
              </button>
            </div>
          </div>

          {/* Hairline specification strip — no 6-box card wall */}
          <dl className="mt-7 pt-5 border-t border-[#222] grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-y-4 gap-x-6 font-aerospace-display tabular-nums">
            <div>
              <dt className="text-[10px] uppercase tracking-[0.14em] text-[#737373]">
                Semi-Major Axis
              </dt>
              <dd className="text-lg text-white mt-0.5">{discovery.a.toFixed(4)} AU</dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-[0.14em] text-[#737373]">
                Eccentricity
              </dt>
              <dd className="text-lg text-white mt-0.5">{discovery.e.toFixed(4)}</dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-[0.14em] text-[#737373]">
                Perihelion (q)
              </dt>
              <dd className="text-lg text-white mt-0.5">{discovery.q.toFixed(3)} AU</dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-[0.14em] text-[#737373]">
                Aphelion (Q)
              </dt>
              <dd className="text-lg text-white mt-0.5">{discovery.aphelionQ.toFixed(3)} AU</dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-[0.14em] text-[#737373]">
                DE440s RMS
              </dt>
              <dd className="text-lg text-[#c9a962] mt-0.5">{discovery.pixRms.toFixed(4)}&Prime;</dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-[0.14em] text-[#737373]">
                Mag / SNR
              </dt>
              <dd className="text-lg text-white mt-0.5">
                {discovery.magMed.toFixed(2)} · {discovery.snrMed.toFixed(1)}σ
              </dd>
            </div>
          </dl>
        </header>

        <div className="space-y-12">
          {/* 1. Blink Comparator & Native CCD Stamp Sheet */}
          <section aria-labelledby="montage-heading" className="border-y border-[#222]">
            <div className="py-4 border-b border-[#1c1c1c] flex flex-wrap items-center justify-between gap-3">
              <h2
                id="montage-heading"
                className="font-wedding-display text-2xl sm:text-3xl text-white"
              >
                Blink Comparator &amp; CCD Stamps
              </h2>
              <button
                type="button"
                onClick={() => setLightboxPos({ albumIndex: 0, imageIndex: 0 })}
                className="inline-flex items-center gap-1.5 font-aerospace-display text-xs text-[#8a8a8a] hover:text-[#c9a962] transition-colors"
              >
                <Maximize2 size={13} />
                Full resolution
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-5 xl:col-span-4 py-6 lg:pr-8 border-b lg:border-b-0 lg:border-r border-[#1c1c1c]">
                <BlinkComparator
                  discovery={discovery}
                  onActiveObsChange={setActiveObsIdx}
                />
              </div>

              <div className="lg:col-span-7 xl:col-span-8 py-6 lg:pl-8 flex flex-col justify-between">
                <button
                  type="button"
                  onClick={() => setLightboxPos({ albumIndex: 0, imageIndex: 0 })}
                  className="w-full block border border-[#222] bg-[#f8f8f6] p-1.5 sm:p-2 hover:border-[#c9a962] transition-colors cursor-zoom-in"
                  aria-label={`Open full-screen lightbox of ${discovery.id} CCD detection stamp montage`}
                >
                  <img
                    src={montageSrc}
                    alt={`${discovery.id} native DECam CCD detection stamp montage across ${discovery.nObs} exposures`}
                    width={discovery.montage.width}
                    height={discovery.montage.height}
                    className="w-full h-auto block"
                  />
                </button>
                <p className="mt-4 text-xs text-[#737373] leading-relaxed">
                  Frames are centered on the predicted orbital ephemeris across{' '}
                  {discovery.nNights} nights ({discovery.dateStart} – {discovery.dateEnd}). The
                  green reticle locks onto {discovery.id} as background stars drift across the CCD
                  (median {discovery.magMed.toFixed(2)} mag, min SNR {discovery.minSnr.toFixed(1)}
                  σ).
                </p>
              </div>
            </div>
          </section>

          {/* 2. Orbit Schematic & Astrometric Residual Bullseye */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <section aria-labelledby="orbit-diagram-heading" className="flex flex-col">
              <div className="pb-3 border-b border-[#222] flex items-baseline justify-between gap-2">
                <h2
                  id="orbit-diagram-heading"
                  className="font-wedding-display text-2xl sm:text-3xl text-white"
                >
                  Heliocentric Orbit
                </h2>
                <span className="font-aerospace-display text-xs text-[#737373] tabular-nums">
                  P ≈ {discovery.periodYears.toFixed(2)} yr
                </span>
              </div>

              <div className="py-6 flex-1 flex items-center justify-center">
                <svg
                  viewBox={`0 0 ${ORBIT_SIZE} ${ORBIT_SIZE}`}
                  className="w-full max-w-[360px] h-auto select-none"
                  role="img"
                  aria-label={`Orbital diagram for ${discovery.id} with semi-major axis ${discovery.a} AU and eccentricity ${discovery.e}`}
                >
                  <defs>
                    <radialGradient id="detailSunGlow" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#fde68a" stopOpacity="0.95" />
                      <stop offset="45%" stopColor="#c9a962" stopOpacity="0.35" />
                      <stop offset="100%" stopColor="#c9a962" stopOpacity="0" />
                    </radialGradient>
                  </defs>

                  <circle
                    cx={ORBIT_CENTER}
                    cy={ORBIT_CENTER}
                    r={2.7 * orbitScale}
                    fill="none"
                    stroke="#c9a962"
                    strokeOpacity="0.05"
                    strokeWidth={1.0 * orbitScale}
                  />

                  {[
                    { label: 'Earth', r: 1.0, stroke: '#737373' },
                    { label: 'Mars', r: 1.52, stroke: '#f87171' },
                    { label: 'Jupiter', r: 5.2, stroke: '#737373' },
                  ].map((p) => (
                    <g key={p.label}>
                      <circle
                        cx={ORBIT_CENTER}
                        cy={ORBIT_CENTER}
                        r={p.r * orbitScale}
                        fill="none"
                        stroke={p.stroke}
                        strokeOpacity={0.35}
                        strokeDasharray="3 4"
                      />
                      <text
                        x={ORBIT_CENTER}
                        y={ORBIT_CENTER + p.r * orbitScale + 11}
                        fill={p.stroke}
                        fillOpacity={0.75}
                        fontSize="8.5"
                        fontFamily="var(--font-space-mono), monospace"
                        textAnchor="middle"
                      >
                        {p.label}
                      </text>
                    </g>
                  ))}

                  <g transform={orbitGeom.transform}>
                    <ellipse
                      cx={-orbitGeom.c}
                      cy={0}
                      rx={orbitGeom.rx}
                      ry={orbitGeom.ry}
                      fill={style.color}
                      fillOpacity={0.06}
                      stroke={style.color}
                      strokeWidth={2}
                    />
                  </g>

                  <circle
                    cx={orbitGeom.perihelion.x}
                    cy={orbitGeom.perihelion.y}
                    r={4.5}
                    fill={style.color}
                    stroke="#0a0a0a"
                    strokeWidth={1.3}
                  />
                  <text
                    x={orbitGeom.perihelion.x + (orbitGeom.perihelion.x >= ORBIT_CENTER ? 8 : -8)}
                    y={orbitGeom.perihelion.y + 3}
                    fill="#ffffff"
                    fontSize="10"
                    fontFamily="var(--font-space-mono), monospace"
                    textAnchor={orbitGeom.perihelion.x >= ORBIT_CENTER ? 'start' : 'end'}
                  >
                    q={discovery.q.toFixed(2)}
                  </text>

                  <circle
                    cx={orbitGeom.aphelion.x}
                    cy={orbitGeom.aphelion.y}
                    r={3}
                    fill="#0a0a0a"
                    stroke={style.color}
                    strokeWidth={1.5}
                  />
                  <text
                    x={orbitGeom.aphelion.x + (orbitGeom.aphelion.x >= ORBIT_CENTER ? 7 : -7)}
                    y={orbitGeom.aphelion.y + 3}
                    fill="#8a8a8a"
                    fontSize="9.5"
                    fontFamily="var(--font-space-mono), monospace"
                    textAnchor={orbitGeom.aphelion.x >= ORBIT_CENTER ? 'start' : 'end'}
                  >
                    Q={discovery.aphelionQ.toFixed(2)}
                  </text>

                  <circle cx={ORBIT_CENTER} cy={ORBIT_CENTER} r={11} fill="url(#detailSunGlow)" />
                  <circle cx={ORBIT_CENTER} cy={ORBIT_CENTER} r={3.5} fill="#fef3c7" />
                </svg>
              </div>
            </section>

            <section aria-labelledby="residuals-heading" className="flex flex-col">
              <div className="pb-3 border-b border-[#222] flex flex-wrap items-baseline justify-between gap-2">
                <h2
                  id="residuals-heading"
                  className="font-wedding-display text-2xl sm:text-3xl text-white"
                >
                  Astrometric Residuals
                </h2>
                <div className="flex items-center gap-3 text-[11px] font-aerospace-display">
                  {distinctNights.map((night) => (
                    <span key={night} className="inline-flex items-center gap-1.5 text-[#8a8a8a]">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{
                          backgroundColor: NIGHT_COLORS[(night - 1) % NIGHT_COLORS.length],
                        }}
                      />
                      N{night}
                    </span>
                  ))}
                </div>
              </div>

              <div className="py-6 flex-1 flex items-center justify-center">
                <svg
                  viewBox={`0 0 ${BULLSEYE_SIZE} ${BULLSEYE_SIZE}`}
                  className="w-full max-w-[330px] h-auto select-none"
                  role="img"
                  aria-label={`Astrometric residual bullseye plot for ${discovery.id}, radial RMS ${discovery.pixRms} arcseconds`}
                >
                  <line
                    x1={BULLSEYE_CENTER - BULLSEYE_RADIUS_PX - 12}
                    y1={BULLSEYE_CENTER}
                    x2={BULLSEYE_CENTER + BULLSEYE_RADIUS_PX + 12}
                    y2={BULLSEYE_CENTER}
                    stroke="#1c1c1c"
                    strokeWidth={1}
                  />
                  <line
                    x1={BULLSEYE_CENTER}
                    y1={BULLSEYE_CENTER - BULLSEYE_RADIUS_PX - 12}
                    x2={BULLSEYE_CENTER}
                    y2={BULLSEYE_CENTER + BULLSEYE_RADIUS_PX + 12}
                    stroke="#1c1c1c"
                    strokeWidth={1}
                  />

                  {[0.1, 0.2, bullseyeMaxArcsec].map((ring) => (
                    <g key={ring}>
                      <circle
                        cx={BULLSEYE_CENTER}
                        cy={BULLSEYE_CENTER}
                        r={ring * bullseyeScale}
                        fill="none"
                        stroke="#262626"
                        strokeWidth={1}
                      />
                      <text
                        x={BULLSEYE_CENTER + 4}
                        y={BULLSEYE_CENTER - ring * bullseyeScale + 11}
                        fill="#666"
                        fontSize="9"
                        fontFamily="var(--font-space-mono), monospace"
                      >
                        {ring.toFixed(2)}&Prime;
                      </text>
                    </g>
                  ))}

                  <circle
                    cx={BULLSEYE_CENTER}
                    cy={BULLSEYE_CENTER}
                    r={discovery.pixRms * bullseyeScale}
                    fill="#c9a962"
                    fillOpacity={0.06}
                    stroke="#c9a962"
                    strokeOpacity={0.75}
                    strokeWidth={1.1}
                    strokeDasharray="4 3"
                  />

                  <text
                    x={BULLSEYE_CENTER}
                    y={16}
                    fill="#666"
                    fontSize="9"
                    fontFamily="var(--font-space-mono), monospace"
                    textAnchor="middle"
                  >
                    +ΔN
                  </text>
                  <text
                    x={BULLSEYE_CENTER}
                    y={BULLSEYE_SIZE - 8}
                    fill="#666"
                    fontSize="9"
                    fontFamily="var(--font-space-mono), monospace"
                    textAnchor="middle"
                  >
                    −ΔN
                  </text>
                  <text
                    x={BULLSEYE_SIZE - 10}
                    y={BULLSEYE_CENTER - 5}
                    fill="#666"
                    fontSize="9"
                    fontFamily="var(--font-space-mono), monospace"
                    textAnchor="end"
                  >
                    +ΔE
                  </text>
                  <text
                    x={10}
                    y={BULLSEYE_CENTER - 5}
                    fill="#666"
                    fontSize="9"
                    fontFamily="var(--font-space-mono), monospace"
                    textAnchor="start"
                  >
                    −ΔE
                  </text>

                  {discovery.observations.map((obs, idx) => {
                    const cx = BULLSEYE_CENTER + obs.resE * bullseyeScale;
                    const cy = BULLSEYE_CENTER - obs.resN * bullseyeScale;
                    const color = NIGHT_COLORS[(obs.night - 1) % NIGHT_COLORS.length];
                    const isActive = activeObsIdx === idx;
                    return (
                      <g
                        key={obs.expnum}
                        className="cursor-pointer"
                        onMouseEnter={() => setActiveObsIdx(idx)}
                        onMouseLeave={() => setActiveObsIdx(null)}
                        onClick={() => setActiveObsIdx((cur) => (cur === idx ? null : idx))}
                      >
                        {isActive && (
                          <circle
                            cx={cx}
                            cy={cy}
                            r={10}
                            fill={color}
                            fillOpacity={0.18}
                            stroke={color}
                            strokeWidth={1.1}
                          />
                        )}
                        <circle
                          cx={cx}
                          cy={cy}
                          r={isActive ? 5.5 : 4.2}
                          fill={color}
                          stroke="#0a0a0a"
                          strokeWidth={1.1}
                        />
                        <circle cx={cx} cy={cy} r={11} fill="transparent" />
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div className="pt-3 border-t border-[#1c1c1c] font-aerospace-display text-xs flex flex-wrap items-center justify-between gap-2 tabular-nums">
                {activeObs ? (
                  <>
                    <span className="text-white">
                      Exp {activeObs.expnum} (N{activeObs.night} · {activeObs.filter})
                    </span>
                    <span className="text-[#c9a962]">
                      ΔE {activeObs.resE >= 0 ? '+' : ''}
                      {activeObs.resE.toFixed(3)}&Prime; · ΔN {activeObs.resN >= 0 ? '+' : ''}
                      {activeObs.resN.toFixed(3)}&Prime;
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-[#666]">Hover any point or table row</span>
                    <span className="text-[#c9a962]">
                      RMS {discovery.pixRms.toFixed(4)}&Prime; · Max {discovery.maxRes.toFixed(4)}
                      &Prime;
                    </span>
                  </>
                )}
              </div>
            </section>
          </div>

          {/* 3. Per-Epoch Astrometry & Photometry Table */}
          <section aria-labelledby="obs-table-heading">
            <div className="pb-3 flex flex-wrap items-baseline justify-between gap-2">
              <h2
                id="obs-table-heading"
                className="font-wedding-display text-2xl sm:text-3xl text-white"
              >
                Submitted Astrometry ({discovery.observations.length} Epochs)
              </h2>
              <span className="font-aerospace-display text-[11px] text-[#737373]">
                Gaia DR3 · Exposure midpoints (UTC)
              </span>
            </div>

            <div className="overflow-x-auto border-y border-[#222]">
              <table className="w-full text-left border-collapse font-aerospace-display text-xs tabular-nums">
                <thead>
                  <tr className="border-b border-[#222] text-[10px] uppercase tracking-wider text-[#737373]">
                    <th className="py-3 pr-4">Night</th>
                    <th className="py-3 px-3">UTC Midpoint</th>
                    <th className="py-3 px-3">Exp</th>
                    <th className="py-3 px-3">CCD</th>
                    <th className="py-3 px-3">Band</th>
                    <th className="py-3 px-3">RA (°)</th>
                    <th className="py-3 px-3">Dec (°)</th>
                    <th className="py-3 px-3">Mag</th>
                    <th className="py-3 px-3">SNR</th>
                    <th className="py-3 px-3 text-right">ΔE&Prime;</th>
                    <th className="py-3 pl-3 text-right">ΔN&Prime;</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#181818]">
                  {discovery.observations.map((obs, idx) => {
                    const nightColor = NIGHT_COLORS[(obs.night - 1) % NIGHT_COLORS.length];
                    const isActive = activeObsIdx === idx;
                    return (
                      <tr
                        key={obs.expnum}
                        onMouseEnter={() => setActiveObsIdx(idx)}
                        onMouseLeave={() => setActiveObsIdx(null)}
                        className={`transition-colors ${
                          isActive ? 'bg-[#c9a962]/10' : 'hover:bg-[#141414]'
                        }`}
                      >
                        <td className="py-2.5 pr-4 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5 text-[#a3a3a3]">
                            <span
                              className="w-1.5 h-1.5 rounded-full"
                              style={{ backgroundColor: nightColor }}
                            />
                            N{obs.night}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-white whitespace-nowrap">
                          {formatObsUtc(obs.obsTime)}
                        </td>
                        <td className="py-2.5 px-3 text-[#8a8a8a] whitespace-nowrap">
                          {obs.expnum}
                        </td>
                        <td className="py-2.5 px-3 text-[#8a8a8a] whitespace-nowrap">{obs.ccd}</td>
                        <td className="py-2.5 px-3 text-[#c9a962] whitespace-nowrap">
                          {obs.filter}
                        </td>
                        <td className="py-2.5 px-3 text-[#b5b5b5] whitespace-nowrap">
                          {obs.ra.toFixed(6)}
                        </td>
                        <td className="py-2.5 px-3 text-[#b5b5b5] whitespace-nowrap">
                          {obs.dec >= 0 ? '+' : ''}
                          {obs.dec.toFixed(6)}
                        </td>
                        <td className="py-2.5 px-3 text-white whitespace-nowrap">
                          {obs.mag.toFixed(2)}
                        </td>
                        <td className="py-2.5 px-3 text-[#8a8a8a] whitespace-nowrap">
                          {obs.snr.toFixed(1)}
                        </td>
                        <td className="py-2.5 px-3 text-right text-[#b5b5b5] whitespace-nowrap">
                          {obs.resE >= 0 ? '+' : ''}
                          {obs.resE.toFixed(3)}
                        </td>
                        <td className="py-2.5 pl-3 text-right text-[#b5b5b5] whitespace-nowrap">
                          {obs.resN >= 0 ? '+' : ''}
                          {obs.resN.toFixed(3)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* 4. MPC Filing Receipt */}
          <section aria-labelledby="provenance-heading" className="space-y-4">
            <h2
              id="provenance-heading"
              className="font-wedding-display text-2xl sm:text-3xl text-white"
            >
              IAU Minor Planet Center Receipt
            </h2>

            <dl className="border-y border-[#222] divide-y divide-[#181818] font-aerospace-display text-xs">
              <div className="py-2.5 flex flex-wrap justify-between gap-2">
                <dt className="text-[#737373]">MPC Submission ID</dt>
                <dd className="flex items-center gap-1.5 text-[#c9a962] break-all">
                  <span>{discovery.submissionId}</span>
                  <button
                    type="button"
                    onClick={() => copyText('subId', discovery.submissionId)}
                    className="p-0.5 text-[#737373] hover:text-[#c9a962] transition-colors shrink-0"
                    aria-label="Copy MPC Submission ID"
                  >
                    {copiedKey === 'subId' ? <Check size={12} /> : <Copy size={12} />}
                  </button>
                </dd>
              </div>
              <div className="py-2.5 flex flex-wrap justify-between gap-2">
                <dt className="text-[#737373]">Filed (UTC)</dt>
                <dd className="text-white">{formatUtcShort(discovery.submittedUtc)}</dd>
              </div>
              <div className="py-2.5 flex flex-wrap justify-between gap-2">
                <dt className="text-[#737373]">WAMO Queue</dt>
                <dd className="text-white">
                  {discovery.wamoCount} / {discovery.nObs} obs ({discovery.wamoStatus})
                </dd>
              </div>
              <div className="py-2.5 flex flex-wrap justify-between gap-2">
                <dt className="text-[#737373]">Observatory &amp; Instrument</dt>
                <dd className="text-[#b5b5b5]">
                  {discovery.observatoryCode} · {discovery.telescope}
                </dd>
              </div>
              <div className="py-2.5 flex flex-wrap justify-between gap-2">
                <dt className="text-[#737373]">Archival Observer / Measurer</dt>
                <dd className="text-[#b5b5b5]">
                  {discovery.archivalObserver} / Sean Kenneth Doherty
                </dd>
              </div>
              <div className="py-2.5 flex flex-wrap justify-between gap-2">
                <dt className="text-[#737373]">Batch ADES SHA-256</dt>
                <dd className="flex items-center gap-1.5 text-[#8a8a8a] break-all">
                  <span>{discovery.batchSha256}</span>
                  <button
                    type="button"
                    onClick={() => copyText('sha', discovery.batchSha256)}
                    className="p-0.5 text-[#737373] hover:text-[#c9a962] transition-colors shrink-0"
                    aria-label="Copy batch SHA-256"
                  >
                    {copiedKey === 'sha' ? <Check size={12} /> : <Copy size={12} />}
                  </button>
                </dd>
              </div>
            </dl>

            <p className="text-xs text-[#737373] leading-relaxed max-w-4xl">{MPEC_CREDIT_NOTE}</p>
          </section>
        </div>
      </div>

      <GalleryLightbox
        albums={lightboxAlbums}
        position={lightboxPos}
        onChange={setLightboxPos}
      />
    </div>
  );
}
