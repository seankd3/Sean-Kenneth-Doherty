/**
 * Search and share copy and JSON-LD for the astronomy pages, all derived from
 * the generated summary and object records. The route registry
 * (lib/seo/routes.ts) builds titles and cards from it. Titles get
 * " | Sean Kenneth Doherty" appended, so keep them to 37 characters; keep
 * descriptions to 160. `npm run check:seo` enforces both.
 *
 * The Dataset nodes leave out `creator`: lib/seo imports this file, so the
 * page adds the Person reference to avoid an import cycle.
 */
import { RELEASE, formatDate, sitesPhrase } from '@/lib/astronomy';
import { absoluteUrl } from '@/lib/seo/url';
import { astronomySummary as S } from './astronomy-summary';
import type { AstronomyObject } from './astronomy-types';

const n = (v: number) => v.toLocaleString('en-US');

const datasetBase = {
  '@type': 'Dataset',
  license: RELEASE.license,
  isAccessibleForFree: true,
  measurementTechnique:
    'CCD astrometry tied to the Gaia catalog, reported in ADES 2022 format to the IAU Minor Planet Center',
  variableMeasured: ['right ascension', 'declination', 'apparent magnitude'],
};

export const astronomyHubCopy = {
  title: 'MPC-Submitted Minor-Planet Tracklets',
  description: `${n(S.totalObjects)} moving-object tracklets from archival DECam and CFHT images, submitted to the IAU Minor Planet Center and accepted for processing with ${n(S.totalFaults)} errors. Open data.`,
  image: S.featured?.sheet.src,
  /** The date the published data last changed: the MPC status check. */
  updated: S.status.checkedUtc,
};

/** Dataset node for /astronomy/. */
export function astronomyDatasetNode() {
  return {
    ...datasetBase,
    '@id': absoluteUrl('/astronomy/#dataset'),
    name: 'Archival astrometry of unidentified moving objects submitted to the IAU Minor Planet Center',
    description: `${n(S.totalObjects)} moving-object tracklets (${n(S.totalObservations)} positions) from archival ${sitesPhrase()} images, submitted to the IAU Minor Planet Center in ADES format and accepted for processing with ${n(S.totalFaults)} errors. MPC status as of ${formatDate(S.status.checkedUtc)}: ${S.status.line}.`,
    url: absoluteUrl('/astronomy/'),
    identifier: RELEASE.release,
    sameAs: RELEASE.repo,
    version: '1.0.0',
    temporalCoverage: `${S.firstObservation}/${S.lastObservation}`,
    dateModified: S.status.checkedUtc.slice(0, 10),
    keywords: ['minor planets', 'astrometry', 'IAU Minor Planet Center', 'ADES', 'DECam', 'CFHT', 'Gaia'],
    distribution: [
      { '@type': 'DataDownload', name: 'Data release v1.0.0', contentUrl: RELEASE.release, encodingFormat: 'application/zip' },
      { '@type': 'DataDownload', name: 'Machine-readable table (AAS MRT)', contentUrl: RELEASE.mrt, encodingFormat: 'text/plain' },
      { '@type': 'DataDownload', name: 'Catalog table (CSV)', contentUrl: RELEASE.csv, encodingFormat: 'text/csv' },
      { '@type': 'DataDownload', name: 'Submitted ADES files', contentUrl: RELEASE.ades, encodingFormat: 'application/xml' },
    ],
  };
}

/** Per-tracklet search copy, from the record's own instrument and status. */
export function trackletCopy(o: AstronomyObject) {
  return {
    title: `${o.id}: Unidentified Moving Object`,
    description: `${o.id}: ${o.nObs} positions over ${o.nNights} nights from archival ${o.instrument} (${o.observatoryCode}) images, submitted to the MPC. Status ${formatDate(o.status.checkedUtc)}: ${o.status.label.toLowerCase()}.`,
    image: o.images?.sheet.src,
    updated: o.submittedUtc,
  };
}

/** Dataset node for one tracklet page. */
export function trackletDatasetNode(o: AstronomyObject) {
  const path = `/astronomy/${o.id}/`;
  return {
    ...datasetBase,
    '@id': absoluteUrl(`${path}#dataset`),
    name: `${o.id}: astrometry of an unidentified moving object`,
    description: trackletCopy(o).description,
    url: absoluteUrl(path),
    identifier: [o.id, o.submissionId],
    temporalCoverage: `${o.observations[0].obsTime}/${o.observations[o.observations.length - 1].obsTime}`,
    isPartOf: { '@type': 'Dataset', name: 'Archival astrometry of unidentified moving objects', url: absoluteUrl('/astronomy/') },
    distribution: o.ades.href
      ? [
          {
            '@type': 'DataDownload',
            name: `${o.id} ADES record`,
            contentUrl: absoluteUrl(o.ades.href),
            encodingFormat: 'application/xml',
            description: `SHA-256 ${o.ades.sha256}`,
          },
        ]
      : [{ '@type': 'DataDownload', name: 'Submitted ADES files', contentUrl: RELEASE.ades, encodingFormat: 'application/xml' }],
  };
}
