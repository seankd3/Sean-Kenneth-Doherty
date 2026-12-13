/**
 * Catalog filter, sort and search, kept in the URL query so back/forward,
 * the "All objects" link and prev/next on object pages all keep it.
 * Client-safe: imports types only.
 */
import type { CatalogRow } from '@/lib/content/astronomy-types';

export const SORTS = [
  { key: 'id', label: 'ID' },
  { key: 'rms', label: 'Lowest residual' },
  { key: 'mag', label: 'Brightest' },
  { key: 'obs', label: 'Most positions' },
  { key: 'a', label: 'Largest orbit (a)' },
] as const;

export type SortKey = (typeof SORTS)[number]['key'];
export type ViewKey = 'grid' | 'table';

export interface FilterState {
  cls: string;
  site: string;
  status: string;
  q: string;
  sort: SortKey;
  view: ViewKey;
}

export const DEFAULT_FILTER: FilterState = {
  cls: '',
  site: '',
  status: '',
  q: '',
  sort: 'id',
  view: 'grid',
};

/**
 * Compact row: everything the catalog and prev/next need, nothing derivable.
 * Class labels come from the summary; the poster path follows from the id.
 */
export interface FilterRow {
  id: string;
  cls: string;
  site: string;
  status: string;
  statusLabel: string;
  tone: string;
  prop: string;
  rms: number;
  mag: number | null;
  obs: number;
  a: number | null;
  e: number | null;
  q: number | null;
  poster: boolean;
}

export function toFilterRow(r: CatalogRow): FilterRow {
  return {
    id: r.id,
    cls: r.orbit ? r.orbit.classKey : 'no-orbit',
    site: r.observatoryCode,
    status: r.status.code,
    statusLabel: r.status.label,
    tone: r.status.tone,
    prop: r.proposal,
    rms: r.rmsArcsec,
    mag: r.magMed,
    obs: r.nObs,
    a: r.orbit ? r.orbit.a : null,
    e: r.orbit ? r.orbit.e : null,
    q: r.orbit ? r.orbit.q : null,
    poster: r.poster !== null,
  };
}

export const posterSrc = (id: string) => `/images/astronomy/${id}-poster.webp`;

const PARAMS: Record<keyof FilterState, string> = {
  cls: 'class',
  site: 'site',
  status: 'status',
  q: 'q',
  sort: 'sort',
  view: 'view',
};

export function readFilter(search: string): FilterState {
  const p = new URLSearchParams(search);
  const sort = p.get(PARAMS.sort);
  const view = p.get(PARAMS.view);
  return {
    cls: p.get(PARAMS.cls) ?? '',
    site: p.get(PARAMS.site) ?? '',
    status: p.get(PARAMS.status) ?? '',
    q: p.get(PARAMS.q) ?? '',
    sort: SORTS.some((s) => s.key === sort) ? (sort as SortKey) : 'id',
    view: view === 'table' ? 'table' : 'grid',
  };
}

/** '' for the default state, otherwise '?class=…&…'. */
export function filterQuery(state: FilterState): string {
  const p = new URLSearchParams();
  for (const key of Object.keys(PARAMS) as Array<keyof FilterState>) {
    if (state[key] !== DEFAULT_FILTER[key]) p.set(PARAMS[key], state[key]);
  }
  const s = p.toString();
  return s ? `?${s}` : '';
}

const nullsLast = (x: number | null, y: number | null, dir: 1 | -1) =>
  x === null ? (y === null ? 0 : 1) : y === null ? -1 : (x - y) * dir;

/** labels: class key -> label, so search matches what the reader sees. */
export function applyFilter(rows: FilterRow[], state: FilterState, labels: Record<string, string> = {}): FilterRow[] {
  const q = state.q.trim().toLowerCase();
  const text = (r: FilterRow) => `${r.id} ${r.site} ${r.prop} ${labels[r.cls] ?? ''} ${r.statusLabel}`.toLowerCase();
  const kept = rows.filter(
    (r) =>
      (!state.cls || r.cls === state.cls) &&
      (!state.site || r.site === state.site) &&
      (!state.status || r.status === state.status) &&
      (!q || text(r).includes(q))
  );
  const by: Record<SortKey, (x: FilterRow, y: FilterRow) => number> = {
    id: (x, y) => x.id.localeCompare(y.id),
    rms: (x, y) => x.rms - y.rms,
    mag: (x, y) => nullsLast(x.mag, y.mag, 1),
    obs: (x, y) => y.obs - x.obs,
    a: (x, y) => nullsLast(x.a, y.a, -1),
  };
  const cmp = by[state.sort];
  return kept.sort((x, y) => cmp(x, y) || x.id.localeCompare(y.id));
}
