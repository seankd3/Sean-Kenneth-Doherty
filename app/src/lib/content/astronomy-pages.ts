/**
 * Search and share copy for the astronomy pages. Edit wording here; the route
 * registry (lib/seo/routes.ts) builds titles, cards and JSON-LD from it.
 * Titles get " | Sean Kenneth Doherty" appended, so keep them to 37 characters;
 * keep descriptions to 160. `npm run check:seo` enforces both.
 */
import type { FiledDiscovery } from './astronomy-data';
import { astronomySummary } from './astronomy-summary';

export const astronomyHubCopy = {
  title: 'MPC-Accepted Minor Planet Tracklets',
  description: `${astronomySummary.totalFiled} minor planet tracklets submitted to and accepted by the IAU Minor Planet Center, measured on archival DECam and CFHT images against Gaia DR3.`,
  dataset: {
    name: `Sean Kenneth Doherty: ${astronomySummary.totalFiled} minor planet tracklets submitted to the MPC`,
    description: `${astronomySummary.totalFiled} minor planet astrometry tracklets submitted to and accepted by the IAU Minor Planet Center, with ${astronomySummary.totalObservations} Gaia DR3 observations from archival DECam (W84) and CFHT (T14) images and ${astronomySummary.medianRmsArcsec.toFixed(3)}" median RMS. ADES 2022 XML for each tracklet.`,
    keywords: [
      'Minor Planet Center',
      'minor planet astrometry',
      'tracklets',
      'DECam',
      'CFHT',
      'Gaia DR3',
      'W84',
      'T14',
      'ADES 2022',
      'DE440s',
    ],
    license: 'https://creativecommons.org/licenses/by/4.0/',
  },
};

/** Per-tracklet copy, from the record's own telescope and observatory code. */
export function trackletCopy(d: FiledDiscovery) {
  return {
    title: `${d.id}: ${d.orbitalClass} Tracklet`,
    description: `Minor planet tracklet ${d.id} submitted to the MPC: ${d.orbitalClass}, ${d.nObs} observations over ${d.nNights} nights from the ${d.telescope} (${d.observatoryCode}), ${d.pixRms.toFixed(3)}" RMS.`,
  };
}
