'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Check, Copy, Search } from 'lucide-react';
import {
  astronomySummary,
  filedDiscoveries,
  mpcBatches,
  type OrbitalClass,
} from '@/lib/content/astronomy-data';
import {
  MPEC_CREDIT_NOTE,
  ORBITAL_CLASS_ORDER,
  ORBITAL_CLASS_STYLES,
  formatUtcShort,
} from '@/lib/astronomy';
import { withBasePath } from '@/lib/site-paths';
import OrbitalExplorer from './OrbitalExplorer';

type SortKey = 'id' | 'rms' | 'mag' | 'a-desc' | 'obs';
type CatalogView = 'blink' | 'sheet' | 'table';

export default function AstronomyDashboard() {
  const reduceMotion = useReducedMotion();
  const [selectedClass, setSelectedClass] = useState<OrbitalClass | 'ALL'>('ALL');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('id');
  const [catalogView, setCatalogView] = useState<CatalogView>('blink');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    if (reduceMotion) setCatalogView('sheet');
  }, [reduceMotion]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = filedDiscoveries.filter((d) => {
      if (selectedClass !== 'ALL' && d.orbitalClass !== selectedClass) return false;
      if (!q) return true;
      return (
        d.id.toLowerCase().includes(q) ||
        (d.iauDesignation && d.iauDesignation.toLowerCase().includes(q)) ||
        d.orbitalClass.toLowerCase().includes(q) ||
        d.proposal.toLowerCase().includes(q) ||
        d.batchTitle.toLowerCase().includes(q) ||
        d.submissionId.toLowerCase().includes(q) ||
        d.archivalObserver.toLowerCase().includes(q)
      );
    });

    const sorted = [...list];
    switch (sortBy) {
      case 'rms':
        sorted.sort((a, b) => a.pixRms - b.pixRms);
        break;
      case 'mag':
        sorted.sort((a, b) => a.magMed - b.magMed);
        break;
      case 'a-desc':
        sorted.sort((a, b) => b.a - a.a);
        break;
      case 'obs':
        sorted.sort((a, b) => b.nObs - a.nObs || a.pixRms - b.pixRms);
        break;
      case 'id':
      default:
        sorted.sort((a, b) => a.id.localeCompare(b.id));
        break;
    }
    return sorted;
  }, [selectedClass, query, sortBy]);

  const copyText = (key: string, text: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
      setCopiedKey(key);
      setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 1800);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Clean Editorial Hero + Single Hairline Telemetry Strip */}
        <header className="pt-8 pb-8 sm:pt-12 sm:pb-10">
          <h1 className="font-wedding-display text-4xl sm:text-5xl md:text-6xl text-white tracking-tight leading-[1.06]">
            Astronomical Discoveries
          </h1>
          <p className="mt-3 text-base sm:text-lg text-[#a3a3a3] max-w-2xl leading-relaxed">
            Minor planets discovered in archival Cerro Tololo DECam (W84) exposures, measured
            against Gaia DR3 and filed with the IAU Minor Planet Center.
          </p>

          {/* Compact hairline-ruled summary bar — no boxed KPI bloat */}
          <dl className="mt-7 pt-5 border-t border-[#222] grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-y-4 gap-x-6 font-aerospace-display tabular-nums">
            <div>
              <dt className="text-[10px] uppercase tracking-[0.14em] text-[#737373]">
                Filed Objects
              </dt>
              <dd className="text-xl sm:text-2xl text-[#c9a962] mt-0.5">
                {astronomySummary.totalFiled}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-[0.14em] text-[#737373]">
                Gaia DR3 Obs
              </dt>
              <dd className="text-xl sm:text-2xl text-white mt-0.5">
                {astronomySummary.totalObservations}
              </dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-[0.14em] text-[#737373]">
                Median RMS
              </dt>
              <dd className="text-xl sm:text-2xl text-white mt-0.5">
                {astronomySummary.medianRmsArcsec.toFixed(3)}&Prime;
              </dd>
            </div>
            <div>
              <dt className="text-[10px] uppercase tracking-[0.14em] text-[#737373]">
                MPC Status
              </dt>
              <dd className="text-xl sm:text-2xl text-white mt-0.5">
                {astronomySummary.wamoConfirmedObjects}/{astronomySummary.totalFiled}
                <span className="text-xs text-[#737373] ml-1.5">0 faults</span>
              </dd>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <dt className="text-[10px] uppercase tracking-[0.14em] text-[#737373]">
                Observatory
              </dt>
              <dd className="text-xl sm:text-2xl text-white mt-0.5">
                {astronomySummary.observatoryCode}
                <span className="text-xs text-[#737373] ml-1.5">Blanco 4m</span>
              </dd>
            </div>
          </dl>
        </header>

        {/* Interactive Orbital Explorer */}
        <OrbitalExplorer
          discoveries={filtered}
          allDiscoveries={filedDiscoveries}
          selectedClass={selectedClass}
          onSelectClass={setSelectedClass}
        />

        {/* Discovery Catalog */}
        <section aria-labelledby="catalog-heading" className="pt-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5">
            <h2
              id="catalog-heading"
              className="font-wedding-display text-3xl sm:text-4xl text-white"
            >
              Filed Catalog ({filtered.length})
            </h2>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <label className="relative flex-1 sm:w-56">
                <span className="sr-only">Search discoveries</span>
                <Search
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#666] pointer-events-none"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filter ID, campaign..."
                  className="w-full pl-8 pr-3 py-1.5 bg-[#111] border border-[#262626] text-xs font-aerospace-display text-white placeholder:text-[#666] focus:outline-none focus:border-[#c9a962]"
                />
              </label>

              <label className="flex items-center gap-2 bg-[#111] border border-[#262626] px-2.5 py-1.5">
                <span className="font-aerospace-display text-[10px] uppercase tracking-wider text-[#737373] shrink-0">
                  Sort
                </span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortKey)}
                  className="bg-transparent text-xs font-aerospace-display text-white focus:outline-none"
                >
                  <option value="id" className="bg-[#111]">
                    Designation
                  </option>
                  <option value="rms" className="bg-[#111]">
                    Tightest RMS
                  </option>
                  <option value="mag" className="bg-[#111]">
                    Brightest Mag
                  </option>
                  <option value="a-desc" className="bg-[#111]">
                    Largest Orbit (a)
                  </option>
                  <option value="obs" className="bg-[#111]">
                    Most Obs
                  </option>
                </select>
              </label>
            </div>
          </div>

          {/* Class Filter Tabs + View Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-6 border-b border-[#1c1c1c]">
            <div className="flex flex-wrap gap-x-5 gap-y-2 font-aerospace-display text-xs">
              <button
                type="button"
                onClick={() => setSelectedClass('ALL')}
                className={`pb-1 border-b-2 transition-colors ${
                  selectedClass === 'ALL'
                    ? 'border-[#c9a962] text-white'
                    : 'border-transparent text-[#737373] hover:text-white'
                }`}
              >
                All ({filedDiscoveries.length})
              </button>
              {ORBITAL_CLASS_ORDER.map((cls) => {
                const st = ORBITAL_CLASS_STYLES[cls];
                const count = astronomySummary.classCounts[cls] || 0;
                const active = selectedClass === cls;
                return (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => setSelectedClass(active ? 'ALL' : cls)}
                    className={`inline-flex items-center gap-1.5 pb-1 border-b-2 transition-colors ${
                      active
                        ? 'border-[#c9a962] text-white'
                        : 'border-transparent text-[#737373] hover:text-white'
                    }`}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: st.color }}
                    />
                    {st.shortLabel} ({count})
                  </button>
                );
              })}
            </div>

            <div
              className="inline-flex border border-[#262626] p-0.5 shrink-0"
              role="group"
              aria-label="Catalog display mode"
            >
              {(
                [
                  { id: 'blink', label: 'Blink' },
                  { id: 'sheet', label: 'Sheet' },
                  { id: 'table', label: 'Table' },
                ] as const
              ).map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => setCatalogView(mode.id)}
                  className={`px-2.5 py-1 text-[11px] font-aerospace-display uppercase tracking-wider transition-colors ${
                    catalogView === mode.id
                      ? 'bg-[#c9a962] text-[#0a0a0a] font-bold'
                      : 'text-[#8a8a8a] hover:text-white'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>
          </div>

          {/* Empty state */}
          {filtered.length === 0 ? (
            <div className="py-12 text-center border border-[#1c1c1c]">
              <p className="text-sm text-[#8a8a8a]">No filed discoveries match your filter.</p>
              <button
                type="button"
                onClick={() => {
                  setSelectedClass('ALL');
                  setQuery('');
                }}
                className="mt-4 px-4 py-2 border border-[#c9a962] text-[#c9a962] hover:bg-[#c9a962] hover:text-[#0a0a0a] text-xs font-aerospace-display uppercase tracking-wider transition-colors"
              >
                Reset
              </button>
            </div>
          ) : catalogView === 'table' ? (
            /* Scientific Ephemeris Table View */
            <div className="overflow-x-auto border-y border-[#222]">
              <table className="w-full text-left border-collapse font-aerospace-display text-xs tabular-nums">
                <thead>
                  <tr className="border-b border-[#222] text-[10px] uppercase tracking-wider text-[#737373]">
                    <th className="py-3 pr-4">Designation</th>
                    <th className="py-3 px-3">Class</th>
                    <th className="py-3 px-3 text-right">a (AU)</th>
                    <th className="py-3 px-3 text-right">e</th>
                    <th className="py-3 px-3 text-right">q (AU)</th>
                    <th className="py-3 px-3 text-right">RMS</th>
                    <th className="py-3 px-3 text-right">Mag</th>
                    <th className="py-3 px-3 text-right">Obs</th>
                    <th className="py-3 px-3 text-right">Arc</th>
                    <th className="py-3 pl-3">Dates</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#181818]">
                  {filtered.map((d) => {
                    const st = ORBITAL_CLASS_STYLES[d.orbitalClass];
                    return (
                      <tr
                        key={d.id}
                        className="hover:bg-[#141414] transition-colors group"
                      >
                        <td className="py-2.5 pr-4 whitespace-nowrap">
                          <Link
                            href={`/astronomy/${d.id}`}
                            className="inline-flex items-center gap-1.5 text-white font-bold group-hover:text-[#c9a962] transition-colors"
                          >
                            {d.id}
                            <ArrowUpRight
                              size={12}
                              className="opacity-0 group-hover:opacity-100 transition-opacity"
                            />
                          </Link>
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap text-[#a3a3a3]">
                          <span className="inline-flex items-center gap-1.5">
                            <span
                              className="w-1.5 h-1.5 rounded-full"
                              style={{ backgroundColor: st.color }}
                            />
                            {st.shortLabel}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right text-white">{d.a.toFixed(3)}</td>
                        <td className="py-2.5 px-3 text-right text-[#b5b5b5]">
                          {d.e.toFixed(3)}
                        </td>
                        <td className="py-2.5 px-3 text-right text-[#b5b5b5]">
                          {d.q.toFixed(2)}
                        </td>
                        <td className="py-2.5 px-3 text-right text-[#c9a962]">
                          {d.pixRms.toFixed(3)}&Prime;
                        </td>
                        <td className="py-2.5 px-3 text-right text-white">
                          {d.magMed.toFixed(2)}
                        </td>
                        <td className="py-2.5 px-3 text-right text-[#b5b5b5]">{d.nObs}</td>
                        <td className="py-2.5 px-3 text-right text-[#8a8a8a]">
                          {d.arcDays.toFixed(2)}d
                        </td>
                        <td className="py-2.5 pl-3 text-[#737373] whitespace-nowrap">
                          {d.dateStart}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : catalogView === 'blink' ? (
            /* Clean Specimen Grid (Animated WebP Blink) */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {filtered.map((d) => {
                const st = ORBITAL_CLASS_STYLES[d.orbitalClass];
                return (
                  <Link
                    key={d.id}
                    href={`/astronomy/${d.id}`}
                    className="group bg-[#111] border border-[#1e1e1e] hover:border-[#c9a962]/70 transition-colors overflow-hidden flex flex-col"
                  >
                    <div className="bg-black p-3 flex items-center justify-center border-b border-[#1c1c1c]">
                      <img
                        src={withBasePath(d.blink.src)}
                        alt={`${d.id} animated CCD blink timelapse (${d.blink.frameCount} frames)`}
                        width={d.blink.width}
                        height={d.blink.height}
                        loading="lazy"
                        className="w-full max-w-[180px] h-auto block"
                      />
                    </div>

                    <div className="p-4 flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-aerospace-display text-base font-bold text-white group-hover:text-[#c9a962] transition-colors">
                          {d.id}
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-aerospace-display text-[11px] text-[#8a8a8a]">
                          <span
                            className="w-1.5 h-1.5 rounded-full shrink-0"
                            style={{ backgroundColor: st.color }}
                          />
                          {st.shortLabel}
                        </span>
                      </div>

                      <p className="font-aerospace-display text-[11px] text-[#a3a3a3] tabular-nums">
                        a {d.a.toFixed(2)} AU · e {d.e.toFixed(2)} ·{' '}
                        <span className="text-[#c9a962]">{d.pixRms.toFixed(3)}&Prime;</span>
                      </p>

                      <p className="font-aerospace-display text-[10px] text-[#666] tabular-nums">
                        {d.magMed.toFixed(1)} mag · {d.nObs} obs · {d.dateStart}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            /* Full Stamp Sheet Grid */
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {filtered.map((d) => {
                const st = ORBITAL_CLASS_STYLES[d.orbitalClass];
                return (
                  <Link
                    key={d.id}
                    href={`/astronomy/${d.id}`}
                    className="group bg-[#111] border border-[#1e1e1e] hover:border-[#c9a962]/70 transition-colors overflow-hidden flex flex-col"
                  >
                    <div className="bg-[#f8f8f6] p-1.5 border-b border-[#1c1c1c]">
                      <img
                        src={withBasePath(d.montage.src)}
                        alt={`${d.id} DECam CCD detection stamp sheet`}
                        width={d.montage.width}
                        height={d.montage.height}
                        loading="lazy"
                        className="w-full h-auto block"
                      />
                    </div>

                    <div className="p-4 flex items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-aerospace-display text-base font-bold text-white group-hover:text-[#c9a962] transition-colors">
                            {d.id}
                          </span>
                          <span className="inline-flex items-center gap-1.5 font-aerospace-display text-[11px] text-[#8a8a8a]">
                            <span
                              className="w-1.5 h-1.5 rounded-full"
                              style={{ backgroundColor: st.color }}
                            />
                            {st.shortLabel}
                          </span>
                        </div>
                        <p className="mt-1 font-aerospace-display text-[11px] text-[#a3a3a3] tabular-nums">
                          a {d.a.toFixed(2)} AU · q {d.q.toFixed(2)} AU ·{' '}
                          <span className="text-[#c9a962]">{d.pixRms.toFixed(3)}&Prime;</span> ·{' '}
                          {d.magMed.toFixed(1)} mag
                        </p>
                      </div>
                      <ArrowUpRight
                        size={15}
                        className="text-[#555] group-hover:text-[#c9a962] transition-colors shrink-0"
                      />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* Official IAU MPC Submission Ledger Table */}
        <section aria-labelledby="ledger-heading" className="pt-16 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <h2
              id="ledger-heading"
              className="font-wedding-display text-3xl sm:text-4xl text-white"
            >
              IAU Minor Planet Center Submissions
            </h2>
            <span className="font-aerospace-display text-xs text-[#737373]">
              ADES 2022 XML · All accepted with 0 faults
            </span>
          </div>

          <div className="overflow-x-auto border-y border-[#222]">
            <table className="w-full text-left border-collapse font-aerospace-display text-xs tabular-nums">
              <thead>
                <tr className="border-b border-[#222] text-[10px] uppercase tracking-wider text-[#737373]">
                  <th className="py-3 pr-4">Batch</th>
                  <th className="py-3 px-3">Campaign</th>
                  <th className="py-3 px-3 text-right">Objects</th>
                  <th className="py-3 px-3 text-right">Obs</th>
                  <th className="py-3 px-3">MPC Submission ID</th>
                  <th className="py-3 px-3">Filed</th>
                  <th className="py-3 pl-3 text-right">SHA-256</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#181818]">
                {mpcBatches.map((batch) => (
                  <tr key={batch.batchKey} className="hover:bg-[#141414] transition-colors">
                    <td className="py-3 pr-4 text-white font-bold whitespace-nowrap">
                      {batch.tag}
                    </td>
                    <td className="py-3 px-3 text-[#a3a3a3] whitespace-nowrap">
                      {batch.title} ({batch.proposal})
                    </td>
                    <td className="py-3 px-3 text-right text-white">{batch.nObjects}</td>
                    <td className="py-3 px-3 text-right text-[#b5b5b5]">{batch.nObs}</td>
                    <td className="py-3 px-3 text-[#c9a962] whitespace-nowrap">{batch.liveId}</td>
                    <td className="py-3 px-3 text-[#8a8a8a] whitespace-nowrap">
                      {formatUtcShort(batch.liveUtc)}
                    </td>
                    <td className="py-3 pl-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => copyText(batch.batchKey, batch.sha256)}
                        className="inline-flex items-center gap-1.5 text-[#737373] hover:text-[#c9a962] transition-colors"
                        title={`Copy full SHA-256: ${batch.sha256}`}
                        aria-label={`Copy SHA-256 for ${batch.tag}`}
                      >
                        <span>{batch.sha256.slice(0, 12)}…</span>
                        {copiedKey === batch.batchKey ? (
                          <Check size={12} className="text-[#c9a962]" />
                        ) : (
                          <Copy size={12} />
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Concise MPEC 2010-U20 footnote */}
          <p className="text-xs text-[#737373] leading-relaxed max-w-4xl">
            {MPEC_CREDIT_NOTE} Archival DECam InstCal frames are public NOIRLab Astro Data Archive
            observations from CTIO (W84), with original survey PIs credited on each ADES 2022
            record.{' '}
            <Link
              href="/projects"
              className="text-[#a3a3a3] hover:text-[#c9a962] underline underline-offset-4 transition-colors"
            >
              Pipeline details
            </Link>
          </p>
        </section>

        {/* Active Research Pipeline — Strictly Aggregate Counts Only */}
        {astronomySummary.pipeline.totalVerified > astronomySummary.totalFiled && (
          <section aria-labelledby="pipeline-heading" className="pt-16 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
              <h2
                id="pipeline-heading"
                className="font-wedding-display text-3xl sm:text-4xl text-white"
              >
                Active Research Pipeline
              </h2>
              <span className="font-aerospace-display text-xs text-[#737373]">
                Aggregate verified totals · unfiled targets kept private
              </span>
            </div>

            <dl className="border-y border-[#222] py-5 grid grid-cols-2 lg:grid-cols-4 gap-y-4 gap-x-6 font-aerospace-display tabular-nums">
              <div>
                <dt className="text-[10px] uppercase tracking-[0.14em] text-[#737373]">
                  Total Verified
                </dt>
                <dd className="text-2xl text-[#c9a962] mt-0.5">
                  {astronomySummary.pipeline.totalVerified.toLocaleString()}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.14em] text-[#737373]">
                  Minor Planets Queued
                </dt>
                <dd className="text-2xl text-white mt-0.5">
                  {astronomySummary.pipeline.minorPlanetsQueued.toLocaleString()}
                  <span className="text-xs text-[#737373] ml-1.5">
                    +{astronomySummary.totalFiled} filed
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.14em] text-[#737373]">
                  Multi-Domain Verified
                </dt>
                <dd className="text-2xl text-white mt-0.5">
                  {astronomySummary.pipeline.multidomainVerified.toLocaleString()}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] uppercase tracking-[0.14em] text-[#737373]">
                  Peak Discovery Rate
                </dt>
                <dd className="text-2xl text-white mt-0.5">
                  {Math.round(astronomySummary.pipeline.peakRatePerHr)}/hr
                </dd>
              </div>
            </dl>

            {astronomySummary.pipeline.multidomainBreakdown.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 font-aerospace-display text-xs tabular-nums">
                {astronomySummary.pipeline.multidomainBreakdown.map((item) => (
                  <div
                    key={item.domain}
                    className="py-2.5 border-b border-[#181818] flex items-center justify-between gap-3"
                  >
                    <span className="text-[#a3a3a3] truncate">{item.label}</span>
                    <span className="text-white font-bold shrink-0">
                      {item.count.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <p className="text-xs text-[#737373] leading-relaxed max-w-4xl">
              Individual coordinates, detection stamps, and designations are published to the
              official catalog above only after formal submission and acceptance by their
              respective astronomical registries (IAU MPC, AAVSO VSX, IAU TNS, ExoFOP).
            </p>
          </section>
        )}
      </div>
    </div>
  );
}
