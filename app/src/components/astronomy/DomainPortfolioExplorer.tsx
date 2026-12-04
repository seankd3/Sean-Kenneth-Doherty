'use client';

import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Compass } from 'lucide-react';
import { astronomyAtlas, type AtlasDomainDetail } from '@/lib/content/astronomy-atlas';
import { astronomySummary, type WavelengthBandId } from '@/lib/content/astronomy-summary';
import { WAVELENGTH_BAND_COLORS, WAVELENGTH_BAND_LABELS } from '@/lib/astronomy-atlas-utils';

interface DomainPortfolioExplorerProps {
  selectedDomain: string | 'ALL';
  onHighlightOnSkyMap: (domain: string) => void;
}

type BarScale = 'log' | 'linear';

export default function DomainPortfolioExplorer({
  selectedDomain,
  onHighlightOnSkyMap,
}: DomainPortfolioExplorerProps) {
  const [scale, setScale] = useState<BarScale>('log');
  const [bandFilter, setBandFilter] = useState<WavelengthBandId | 'ALL'>('ALL');
  const [expandedDomain, setExpandedDomain] = useState<string | null>(
    astronomyAtlas.domains[0]?.domain ?? null
  );

  const visibleDomains = useMemo(() => {
    if (bandFilter === 'ALL') return astronomyAtlas.domains;
    return astronomyAtlas.domains.filter((d) => d.wavelengthBand === bandFilter);
  }, [bandFilter]);

  const maxCount = useMemo(
    () => Math.max(1, ...astronomyAtlas.domains.map((d) => d.count)),
    []
  );

  const barWidthPct = (count: number) => {
    if (scale === 'linear') {
      return Math.max(1.5, (count / maxCount) * 100);
    }
    return Math.max(8, (Math.log10(count + 1) / Math.log10(maxCount + 1)) * 100);
  };

  return (
    <section aria-labelledby="pipeline-heading" className="pb-12 space-y-4">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
        <div>
          <p className="font-aerospace-display text-[10px] uppercase tracking-[0.2em] text-[#c9a962]">
            Interactive Domain Breakdown · {astronomyAtlas.uniqueSubtypes.toLocaleString()} Classified Subtypes
          </p>
          <h2
            id="pipeline-heading"
            className="font-wedding-display text-2xl sm:text-3xl text-white mt-1"
          >
            {astronomyAtlas.domains.length}-Domain Discovery Portfolio
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="font-aerospace-display text-[11px] text-[#737373] tabular-nums">
            {Math.round(astronomySummary.pipeline.rolling6hRatePerHr).toLocaleString()}/hr (6h) ·{' '}
            {Math.round(astronomySummary.pipeline.rolling24hRatePerHr).toLocaleString()}/hr (24h)
          </span>

          <div
            className="inline-flex border border-[#262626] p-0.5"
            role="group"
            aria-label="Bar chart scale"
          >
            {(
              [
                { id: 'log', label: 'Log' },
                { id: 'linear', label: 'Linear' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setScale(opt.id)}
                className={`px-2.5 py-1 text-[10px] font-aerospace-display uppercase tracking-wider transition-colors ${
                  scale === opt.id
                    ? 'bg-[#c9a962] text-[#0a0a0a] font-bold'
                    : 'text-[#8a8a8a] hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Wavelength Band Filter Pills */}
      <div className="flex flex-wrap items-center gap-2 font-aerospace-display text-[11px]">
        <button
          type="button"
          onClick={() => setBandFilter('ALL')}
          className={`px-2.5 py-1 border transition-colors ${
            bandFilter === 'ALL'
              ? 'border-[#c9a962] bg-[#c9a962]/15 text-[#c9a962]'
              : 'border-[#222] text-[#8a8a8a] hover:text-white'
          }`}
        >
          All Domains ({astronomyAtlas.domains.length})
        </button>
        {astronomyAtlas.wavelengthBands.map((b) => {
          const active = bandFilter === b.id;
          return (
            <button
              key={b.id}
              type="button"
              onClick={() => setBandFilter(active ? 'ALL' : b.id)}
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
              {b.label.split(' ')[0]} ({b.domains.length})
            </button>
          );
        })}
      </div>

      {/* Interactive Domain Accordion List */}
      <div className="border-t border-[#222] divide-y divide-[#1a1a1a]">
        {visibleDomains.map((dom) => (
          <DomainRow
            key={dom.domain}
            dom={dom}
            widthPct={barWidthPct(dom.count)}
            expanded={expandedDomain === dom.domain}
            isHighlightedOnMap={selectedDomain === dom.domain}
            onToggle={() =>
              setExpandedDomain((prev) => (prev === dom.domain ? null : dom.domain))
            }
            onHighlightOnSkyMap={() => onHighlightOnSkyMap(dom.domain)}
          />
        ))}
      </div>

      <p className="text-xs text-[#737373] leading-relaxed max-w-4xl">
        Click any domain to inspect its aggregate subtype classifications, contributing surveys,
        and magnitude distribution. Individual coordinates, detection stamps, and designations
        are published below only after formal submission and acceptance by their respective
        astronomical registries (IAU MPC, AAVSO VSX, IAU TNS, ExoFOP).
      </p>
    </section>
  );
}

interface DomainRowProps {
  dom: AtlasDomainDetail;
  widthPct: number;
  expanded: boolean;
  isHighlightedOnMap: boolean;
  onToggle: () => void;
  onHighlightOnSkyMap: () => void;
}

function DomainRow({
  dom,
  widthPct,
  expanded,
  isHighlightedOnMap,
  onToggle,
  onHighlightOnSkyMap,
}: DomainRowProps) {
  const bandColor = WAVELENGTH_BAND_COLORS[dom.wavelengthBand] || dom.color;
  const bandLabel = WAVELENGTH_BAND_LABELS[dom.wavelengthBand] || dom.wavelengthBand;
  const maxMagBin = Math.max(1, ...dom.magBins.map((m) => m.count));

  return (
    <div className={expanded ? 'bg-[#0f0f0f]' : 'hover:bg-[#111] transition-colors'}>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        className="w-full py-3 px-2 sm:px-3 text-left grid grid-cols-1 md:grid-cols-12 items-center gap-2 md:gap-4"
      >
        {/* Domain name + wavelength badge */}
        <div className="md:col-span-5 flex items-center justify-between md:justify-start gap-2.5 min-w-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: dom.color }}
            />
            <span className="font-aerospace-display text-xs sm:text-[13px] text-white truncate">
              {dom.label}
            </span>
          </div>
          <span className="md:hidden font-aerospace-display text-xs font-bold text-white tabular-nums shrink-0">
            {dom.count.toLocaleString()}
          </span>
        </div>

        {/* Proportional bar */}
        <div className="md:col-span-4 flex items-center gap-2">
          <div className="flex-1 h-2 bg-[#181818] overflow-hidden">
            <div
              className="h-full transition-all duration-300"
              style={{
                width: `${widthPct}%`,
                backgroundColor: dom.color,
                opacity: expanded ? 1 : 0.78,
              }}
            />
          </div>
          <span className="font-aerospace-display text-[10px] text-[#666] w-16 text-right shrink-0 tabular-nums">
            {dom.subtypeCount} classes
          </span>
        </div>

        {/* Right telemetry + chevron */}
        <div className="hidden md:flex md:col-span-3 items-center justify-end gap-3 font-aerospace-display tabular-nums">
          <span
            className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 border border-[#242424]"
            style={{ color: bandColor }}
          >
            {bandLabel}
          </span>
          <span className="text-xs font-bold text-white w-20 text-right">
            {dom.count.toLocaleString()}
          </span>
          {expanded ? (
            <ChevronUp size={14} className="text-[#c9a962] shrink-0" />
          ) : (
            <ChevronDown size={14} className="text-[#666] shrink-0" />
          )}
        </div>
      </button>

      {/* Expanded Inline Detail Drawer */}
      {expanded && (
        <div className="px-3 sm:px-5 pb-5 pt-2 border-t border-[#1b1b1b] space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
            <p className="text-xs sm:text-sm text-[#a3a3a3] leading-relaxed max-w-3xl">
              {dom.description}
            </p>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <span className="font-aerospace-display text-[10px] uppercase tracking-wider px-2 py-1 border border-[#262626] text-[#8a8a8a]">
                Target: {dom.targetRegistry}
              </span>
              <button
                type="button"
                onClick={onHighlightOnSkyMap}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-aerospace-display uppercase tracking-wider border transition-colors ${
                  isHighlightedOnMap
                    ? 'border-[#c9a962] bg-[#c9a962] text-[#0a0a0a] font-bold'
                    : 'border-[#c9a962]/60 text-[#c9a962] hover:bg-[#c9a962] hover:text-[#0a0a0a]'
                }`}
              >
                <Compass size={12} />
                {isHighlightedOnMap ? 'Active on Sky Map' : 'View on All-Sky Map'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-1">
            {/* Top Classified Subtypes */}
            <div className="lg:col-span-6">
              <p className="font-aerospace-display text-[10px] uppercase tracking-[0.16em] text-[#737373] mb-2">
                Top Classified Subtypes ({dom.subtypeCount} total)
              </p>
              <div className="divide-y divide-[#181818] border-y border-[#1e1e1e] font-aerospace-display text-[11px] tabular-nums">
                {dom.topSubtypes.map((st) => (
                  <div
                    key={st.code}
                    className="py-1.5 flex items-center justify-between gap-3"
                  >
                    <span className="text-[#d4d4d4] truncate" title={st.code}>
                      {st.label}
                    </span>
                    <span className="text-[#c9a962] shrink-0">
                      {st.count.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Surveys & Anonymous Magnitude Histogram */}
            <div className="lg:col-span-6 space-y-4">
              {dom.surveys.length > 0 && (
                <div>
                  <p className="font-aerospace-display text-[10px] uppercase tracking-[0.16em] text-[#737373] mb-2">
                    Contributing Observatories &amp; Surveys
                  </p>
                  <div className="flex flex-wrap gap-1.5 font-aerospace-display text-[11px] tabular-nums">
                    {dom.surveys.map((s) => (
                      <span
                        key={s.name}
                        className="px-2 py-1 bg-[#141414] border border-[#242424] text-[#b5b5b5]"
                      >
                        {s.name}{' '}
                        <span className="text-[#737373]">({s.count.toLocaleString()})</span>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {dom.magBins.length > 0 && (
                <div>
                  <p className="font-aerospace-display text-[10px] uppercase tracking-[0.16em] text-[#737373] mb-2">
                    Apparent Magnitude Distribution (Anonymous Aggregate)
                  </p>
                  <div className="grid grid-cols-7 gap-1.5 items-end h-16 pt-2 px-2 bg-[#0a0a0a] border border-[#1c1c1c]">
                    {dom.magBins.map((b) => {
                      const hPct = b.count > 0 ? Math.max(8, (b.count / maxMagBin) * 100) : 0;
                      return (
                        <div
                          key={b.bin}
                          className="flex flex-col items-center justify-end h-full"
                          title={`Mag ${b.bin}: ${b.count.toLocaleString()} candidates`}
                        >
                          <div className="w-full flex-1 flex items-end">
                            <div
                              className="w-full transition-all"
                              style={{
                                height: `${hPct}%`,
                                backgroundColor: dom.color,
                                opacity: 0.75,
                              }}
                            />
                          </div>
                          <span className="font-aerospace-display text-[9px] text-[#666] mt-1 tabular-nums">
                            {b.bin}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
