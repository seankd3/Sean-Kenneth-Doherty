import type { AstronomySummary } from './astronomy-types';
import summary from './astronomy/summary.json';

export type { AstronomySummary } from './astronomy-types';

/** Counts and statistics derived from the object list by scripts/sync-astronomy.js. */
export const astronomySummary = summary as AstronomySummary;
