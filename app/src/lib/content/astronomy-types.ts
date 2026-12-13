/**
 * Types for the generated /astronomy data (app/src/lib/content/astronomy/*.json).
 * The JSON is written by scripts/sync-astronomy.js and checked by
 * scripts/check-astronomy.js; do not edit it by hand.
 */

export type StatusTone = 'queue' | 'flag' | 'done' | 'other' | 'unknown';

export interface ImageRef {
  src: string;
  width: number;
  height: number;
}

/** Short-arc orbit as published in the release table; class derived from a, e, q. */
export interface OrbitFit {
  a: number;
  e: number;
  q: number;
  Q: number;
  arcDays: number;
  classKey: string;
  classLabel: string;
}

export interface MpcStatus {
  code: string;
  label: string;
  tone: StatusTone;
  meaning: string;
  mpcCodes: Array<{ code: string; count: number }>;
  designation: string | null;
  checkedUtc: string;
}

/** One position, as submitted in ADES, plus pipeline extras joined on time. */
export interface Observation {
  obsTime: string;
  jd: number | null;
  night: number;
  ra: number;
  dec: number;
  rmsRA: number | null;
  rmsDec: number | null;
  astCat: string;
  mag: number | null;
  band: string;
  expnum: number | null;
  ccd: number | null;
  snr: number | null;
  resE: number | null;
  resN: number | null;
}

export interface AstronomyObject {
  id: string;
  observatoryCode: string;
  instrument: string;
  telescope: string;
  observers: string[];
  proposal: string;
  dateStart: string;
  dateEnd: string;
  nObs: number;
  nNights: number;
  arcDays: number;
  magMed: number | null;
  rmsArcsec: number;
  snrMed: number | null;
  minSnr: number | null;
  maxResArcsec: number | null;
  raMed: number;
  decMed: number;
  orbit: OrbitFit | null;
  submissionId: string;
  submittedUtc: string;
  batchKey: string;
  status: MpcStatus;
  ades: { href: string | null; sha256: string; bytes: number; withheld: boolean };
  images: { frames: number; sheet: ImageRef; blink: ImageRef; poster: ImageRef } | null;
  observations: Observation[];
}

/** Slim row for the summary page: no observations. */
export interface CatalogRow {
  id: string;
  observatoryCode: string;
  instrument: string;
  proposal: string;
  dateStart: string;
  nObs: number;
  nNights: number;
  magMed: number | null;
  rmsArcsec: number;
  orbit: OrbitFit | null;
  status: { code: string; label: string; tone: StatusTone };
  poster: ImageRef | null;
}

export interface MpcBatch {
  batchKey: string;
  tag: string;
  observatoryCode: string;
  title: string;
  nObjects: number;
  nObs: number;
  submissionId: string;
  submittedUtc: string;
  accepted: boolean;
  faults: number;
  sha256: string;
  href: string | null;
  withheld: boolean;
  objectIds: string[];
  proposals: string[];
  dateStart: string;
  dateEnd: string;
}

export interface StatusGroup {
  code: string;
  label: string;
  tone: StatusTone;
  meaning: string;
  count: number;
  ids: string[];
}

export interface AstronomySummary {
  totalObjects: number;
  totalObservations: number;
  totalBatches: number;
  totalFaults: number;
  acceptedBatches: number;
  idRange: string;
  firstObservation: string;
  lastObservation: string;
  firstSubmittedUtc: string;
  lastSubmittedUtc: string;
  medianRmsArcsec: number;
  minRmsArcsec: number;
  maxRmsArcsec: number;
  orbitFits: number;
  arcDaysRange: [number, number] | null;
  sites: Array<{
    code: string;
    instrument: string;
    telescope: string;
    site: string;
    archive: string;
    count: number;
  }>;
  catalogs: Array<{ name: string; count: number }>;
  classes: Array<{ key: string; label: string; count: number }>;
  status: { checkedUtc: string; line: string; designated: number; groups: StatusGroup[] };
  /** Automated multi-domain catalog cross-match candidates (not individually vetted). */
  candidates: { count: number; asOf: string | null };
  featured: {
    id: string;
    classLabel: string;
    arcDays: number;
    rmsArcsec: number;
    instrument: string;
    poster: ImageRef;
    sheet: ImageRef;
    blink: ImageRef;
  } | null;
}
