'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { applyFilter, filterQuery, readFilter, DEFAULT_FILTER, type FilterRow } from '@/lib/astronomy-filter';

/** Back link and prev/next that keep the catalog filter from the URL. */
export default function ObjectNav({ id, rows, labels }: { id: string; rows: FilterRow[]; labels: Record<string, string> }) {
  const [state, setState] = useState(DEFAULT_FILTER);
  useEffect(() => setState(readFilter(window.location.search)), []);

  const list = applyFilter(rows, state, labels);
  const inList = list.findIndex((r) => r.id === id);
  // An object outside the active filter navigates the full list instead.
  const seq = inList >= 0 ? list : applyFilter(rows, { ...DEFAULT_FILTER, sort: state.sort });
  const i = seq.findIndex((r) => r.id === id);
  const q = inList >= 0 ? filterQuery(state) : filterQuery({ ...DEFAULT_FILTER, sort: state.sort });
  const prev = i > 0 ? seq[i - 1].id : null;
  const next = i < seq.length - 1 ? seq[i + 1].id : null;
  const filtered = inList >= 0 && seq.length < rows.length;

  const step = 'inline-flex items-center gap-1 px-2 py-1 border transition-colors';
  return (
    <nav aria-label="Objects" className="border-b border-[#1c1c1c]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3 font-aerospace-display text-xs">
        <Link href={`/astronomy/${q}#catalog`} className="inline-flex items-center gap-2 uppercase tracking-wider text-[#a3a3a3] hover:text-[#c9a962]">
          <ArrowLeft size={14} />
          {filtered ? 'Filtered list' : 'All objects'}
        </Link>
        <div className="flex items-center gap-2">
          {prev ? (
            <Link href={`/astronomy/${prev}/${q}`} className={`${step} border-[#262626] text-[#c4c4c4] hover:border-[#c9a962] hover:text-[#c9a962]`}>
              <ChevronLeft size={13} /> {prev}
            </Link>
          ) : (
            <span className={`${step} border-[#1a1a1a] text-[var(--ink-muted)] opacity-75`}>
              <ChevronLeft size={13} /> First
            </span>
          )}
          <span className="px-1 text-[11px] text-[#8a8a8a] tabular-nums">
            {i + 1}/{seq.length}
          </span>
          {next ? (
            <Link href={`/astronomy/${next}/${q}`} className={`${step} border-[#262626] text-[#c4c4c4] hover:border-[#c9a962] hover:text-[#c9a962]`}>
              {next} <ChevronRight size={13} />
            </Link>
          ) : (
            <span className={`${step} border-[#1a1a1a] text-[var(--ink-muted)] opacity-75`}>
              Last <ChevronRight size={13} />
            </span>
          )}
        </div>
      </div>
    </nav>
  );
}
