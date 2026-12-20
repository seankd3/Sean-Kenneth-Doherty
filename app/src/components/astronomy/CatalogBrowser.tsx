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
}

const fix = (v: number | null, d: number) => (v === null ? '—' : v.toFixed(d));

export default function CatalogBrowser({ rows, classes, sites, statuses }: Props) {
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
  const clear = () => update({ ...DEFAULT_FILTER, view: state.view });
  const href = (id: string) => `/astronomy/${id}/${query}`;

  const select = (label: string, value: string, key: keyof FilterState, options: Option[]) => (
    <label className="block">
      <span className="field-label">{label}</span>
      <select className="field" value={value} onChange={(e) => update({ [key]: e.target.value })}>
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
    <div>
      <div className="grid grid-cols-1 gap-4 border-b border-line pb-6 sm:grid-cols-2 lg:grid-cols-6">
        <label className="block sm:col-span-2">
          <span className="field-label">Search</span>
          <input
            type="search"
            value={state.q}
            onChange={(e) => update({ q: e.target.value })}
            placeholder="ID, proposal or class"
            className="field"
          />
        </label>
        {select('Orbit (indicative)', state.cls, 'cls', classes)}
        {select('Observatory', state.site, 'site', sites)}
        {select('MPC status', state.status, 'status', statuses)}
        <label className="block">
          <span className="field-label">Sort</span>
          <select className="field" value={state.sort} onChange={(e) => update({ sort: e.target.value as SortKey })}>
            {SORTS.map((s) => (
              <option key={s.key} value={s.key}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex items-center justify-between gap-4 py-4 text-small text-ink-quiet">
        <p aria-live="polite" className="flex items-center gap-4 tabular-nums">
          <span>
            Showing {shown.length} of {rows.length}
          </span>
          <button
            type="button"
            onClick={clear}
            disabled={!filtered}
            className="text-link disabled:invisible"
          >
            Clear filters
          </button>
        </p>
        <div className="inline-flex" role="group" aria-label="Layout">
          {(['grid', 'table'] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={state.view === v}
              onClick={() => update({ view: v })}
              className="h-11 border border-line-strong px-4 text-small text-ink-quiet transition-colors first:border-r-0 hover:text-ink active:bg-ink/10 aria-pressed:bg-action aria-pressed:text-on-action"
            >
              {v === 'grid' ? 'Cards' : 'Table'}
            </button>
          ))}
        </div>
      </div>

      {shown.length === 0 ? (
        <div className="flex flex-col items-start gap-4 border border-line p-6">
          <p className="text-body text-ink">No objects match these filters.</p>
          <button type="button" onClick={clear} className="button-secondary">
            Clear filters
          </button>
        </div>
      ) : state.view === 'table' ? (
        <div className="overflow-x-auto border-y border-line">
          <table className="w-full text-left text-small tabular-nums">
            <thead className="text-ink-quiet">
              <tr className="border-b border-line">
                <th className={`${css.cell} font-normal`}>ID</th>
                <th className={`${css.cell} font-normal`}>Obs.</th>
                <th className={`${css.cell} font-normal`}>Orbit (indicative)</th>
                <th className={`${css.num} font-normal`}>a (AU)</th>
                <th className={`${css.num} font-normal`}>e</th>
                <th className={`${css.num} font-normal`}>q (AU)</th>
                <th className={`${css.num} font-normal`}>O−C RMS</th>
                <th className={`${css.num} font-normal`}>Mag</th>
                <th className={`${css.num} font-normal`}>Positions</th>
                <th className={`${css.cell} font-normal`}>MPC status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-ink-quiet">
              {shown.map((r) => (
                <tr key={r.id} className="transition-colors hover:bg-surface">
                  <td className={css.cell}>
                    <Link href={href(r.id)} className="font-medium text-ink underline-offset-4 hover:underline">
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
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {shown.map((r) => (
            <li key={r.id}>
              <Link href={href(r.id)} className={`${css.card} text-small`}>
                {r.poster ? (
                  <img
                    src={withBasePath(posterSrc(r.id))}
                    alt=""
                    width={96}
                    height={96}
                    loading="lazy"
                    decoding="async"
                    className={css.thumb}
                  />
                ) : (
                  <span className={`${css.thumb} grid place-items-center text-center text-ink-quiet`}>No cutout</span>
                )}
                <span className={css.body}>
                  <span className={css.head}>
                    <span className={css.id}>{r.id}</span>
                    {r.site}
                  </span>
                  <span className={css.line}>{labels[r.cls]}</span>
                  <span className={css.line}>
                    {r.obs} positions, {r.rms.toFixed(3)}″{r.mag !== null ? `, ${r.mag.toFixed(1)} mag` : ''}
                  </span>
                  {r.tone !== 'queue' && (
                    <span className={`${css.line} ${r.tone === 'flag' ? css.flag : ''}`}>{r.statusLabel}</span>
                  )}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
