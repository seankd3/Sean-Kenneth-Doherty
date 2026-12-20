'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CaretLeft, CaretRight } from '@/components/Icon';
import { applyFilter, filterQuery, readFilter, DEFAULT_FILTER, type FilterRow } from '@/lib/astronomy-filter';

const step = 'button-secondary min-w-32';
const stepOff = `${step} pointer-events-none opacity-40`;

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

  return (
    <nav aria-label="Objects" className="border-b border-line">
      <div className="page-column flex flex-wrap items-center justify-between gap-3 py-3 text-small">
        <Link href={`/astronomy/${q}#catalog`} className="quiet-link inline-flex h-11 items-center gap-2">
          <CaretLeft />
          {filtered ? 'Filtered list' : 'All objects'}
        </Link>
        <div className="flex items-center gap-3">
          {prev ? (
            <Link href={`/astronomy/${prev}/${q}`} className={step} aria-label={`Previous object, ${prev}`}>
              <CaretLeft /> {prev}
            </Link>
          ) : (
            <span className={stepOff} aria-disabled="true">
              <CaretLeft /> First
            </span>
          )}
          <span className="min-w-16 text-center tabular-nums text-ink-quiet">
            {i + 1} of {seq.length}
          </span>
          {next ? (
            <Link href={`/astronomy/${next}/${q}`} className={step} aria-label={`Next object, ${next}`}>
              {next} <CaretRight />
            </Link>
          ) : (
            <span className={stepOff} aria-disabled="true">
              Last <CaretRight />
            </span>
          )}
        </div>
      </div>
    </nav>
  );
}
