'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  DEFAULT_FILTER,
  SORTS,
  applyFilter,
  filterQuery,
  readFilter,
  posterSrc,
  type FilterRow,
  type FilterState,
  type SortKey,
} from '@/lib/astronomy-filter';
import { withBasePath } from '@/lib/site-paths';
import css from './catalog.module.css';

interface Option {
  key: string;
  label: string;
  count: number;
}

interface Props {
  rows: FilterRow[];
  classes: Option[];
  sites: Option[];
  statuses: Option[];
  classColors: Record<string, string>;
}

const fix = (v: number | null, d: number) => (v === null ? '—' : v.toFixed(d));

const control =
  'bg-[#111] border border-[#262626] px-2.5 py-1.5 text-base text-white focus:outline-none focus:border-[#c9a962]';

export default function CatalogBrowser({ rows, classes, sites, statuses, classColors }: Props) {
  const [state, setState] = useState<FilterState>(DEFAULT_FILTER);

  // The URL holds the state: read it on load and on back/forward.
  useEffect(() => {
    const sync = () => setState(readFilter(window.location.search));
    sync();
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);

  const update = (patch: Partial<FilterState>) => {
    const next = { ...state, ...patch };
    setState(next);
    window.history.replaceState(null, '', `${window.location.pathname}${filterQuery(next)}${window.location.hash}`);
  };

  const labels = useMemo(() => Object.fromEntries(classes.map((c) => [c.key, c.label])), [classes]);
  const shown = useMemo(() => applyFilter(rows, state, labels), [rows, state, labels]);
  const query = filterQuery(state);
  const filtered = filterQuery({ ...state, view: DEFAULT_FILTER.view }) !== '';
  const href = (id: string) => `/astronomy/${id}/${query}`;

  const select = (label: string, value: string, key: keyof FilterState, options: Option[]) => (
    <label className="flex flex-col gap-1">
      <span className="text-[10px] uppercase tracking-[0.14em] text-[#8a8a8a]">{label}</span>
      <select className={control} value={value} onChange={(e) => update({ [key]: e.target.value })}>
        <option value="">All ({rows.length})</option>
        {options.map((o) => (
          <option key={o.key} value={o.key}>
            {o.label} ({o.count})
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <div className="font-aerospace-display">
      <div className="grid grid-cols-2 md:grid-cols-6 gap-3 items-end pb-5 border-b border-[#1c1c1c]">
        <label className="col-span-2 flex flex-col gap-1">
          <span className="text-[10px] uppercase tracking-[0.14em] text-[#8a8a8a]">Search</span>
          <input
            type="search"
            value={state.q}
            onChange={(e) => update({ q: e.target.value })}
            placeholder="ID, proposal, class…"
            className={`${control} placeholder:text-[var(--ink-muted)]`}
          />
        </label>
        {select('Orbit (indicative)', state.cls, 'cls', classes)}
        {select('Observatory', state.site, 'site', sites)}
        {select('MPC status', state.status, 'status', statuses)}
        <label className="flex flex-col gap-1">
          <span className="text-[10px] uppercase tracking-[0.14em] text-[#8a8a8a]">Sort</span>
          <select className={control} value={state.sort} onChange={(e) => update({ sort: e.target.value as SortKey })}>
            {SORTS.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex items-center justify-between gap-3 py-4 text-xs text-[#8a8a8a]">
        <p aria-live="polite">
          Showing {shown.length} of {rows.length}
          {filtered && (
            <button type="button" onClick={() => update({ ...DEFAULT_FILTER, view: state.view })} className="ml-3 text-[#c9a962] hover:text-white underline underline-offset-4">
              Clear
            </button>
          )}
        </p>
        <div className="inline-flex border border-[#262626]" role="group" aria-label="Layout">
          {(['grid', 'table'] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={state.view === v}
              onClick={() => update({ view: v })}
              className={`px-2.5 py-1 uppercase tracking-wider ${state.view === v ? 'bg-[#c9a962] text-[#0a0a0a]' : 'hover:text-white'}`}
            >
              {v === 'grid' ? 'Cards' : 'Table'}
            </button>
          ))}
        </div>
      </div>

      {shown.length === 0 ? (
        <p className="py-12 text-center text-sm text-[#8a8a8a] border border-[#1c1c1c]">No objects match these filters.</p>
      ) : state.view === 'table' ? (
        <div className="overflow-x-auto border-y border-[#222]">
          <table className="w-full text-left text-xs tabular-nums">
            <thead className="text-[10px] uppercase tracking-wider text-[#8a8a8a]">
              <tr className="border-b border-[#222]">
                <th className={css.cell}>ID</th>
                <th className={css.cell}>Obs.</th>
                <th className={css.cell}>Orbit (indicative)</th>
                <th className={css.num}>a (AU)</th>
                <th className={css.num}>e</th>
                <th className={css.num}>q (AU)</th>
                <th className={css.num}>O−C RMS</th>
                <th className={css.num}>Mag</th>
                <th className={css.num}>Positions</th>
                <th className={css.cell}>MPC status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#181818] text-[#c4c4c4]">
              {shown.map((r) => (
                <tr key={r.id}>
                  <td className={css.cell}>
                    <Link href={href(r.id)} className="text-white font-bold hover:text-[#c9a962]">
                      {r.id}
                    </Link>
                  </td>
                  <td className={css.cell}>{r.site}</td>
                  <td className={css.cell}>{labels[r.cls]}</td>
                  <td className={css.num}>{fix(r.a, 2)}</td>
                  <td className={css.num}>{fix(r.e, 2)}</td>
                  <td className={css.num}>{fix(r.q, 2)}</td>
                  <td className={css.num}>{r.rms.toFixed(3)}″</td>
                  <td className={css.num}>{fix(r.mag, 1)}</td>
                  <td className={css.num}>{r.obs}</td>
                  <td className={`${css.cell} ${r.tone === 'flag' ? css.flag : ''}`}>{r.statusLabel}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {shown.map((r) => (
            <li key={r.id}>
              <Link href={href(r.id)} className={css.card}>
                {r.poster ? (
                  <img src={withBasePath(posterSrc(r.id))} alt="" width={96} height={96} loading="lazy" decoding="async" className={css.thumb} />
                ) : (
                  <span className={`${css.thumb} grid place-items-center text-[9px] text-[var(--ink-muted)] text-center`}>no cutout</span>
                )}
                <span className={css.body}>
                  <span className={css.head}>
                    <span className={css.id}>{r.id}</span>
                    {r.site}
                  </span>
                  <span className={css.cls}>
                    <span className={css.dot} style={{ backgroundColor: classColors[r.cls] }} />
                    {labels[r.cls]}
                  </span>
                  <span className={css.line}>
                    {r.obs} positions · {r.rms.toFixed(3)}″{r.mag !== null ? ` · ${r.mag.toFixed(1)} mag` : ''}
                  </span>
                  {r.tone !== 'queue' && <span className={`${css.line} ${r.tone === 'flag' ? css.flag : ''}`}>{r.statusLabel}</span>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
