/**
 * The rules behind the /astronomy data, shared by the sync and the check.
 * Each rule lives here once: the instrument behind an MPC observatory code, the
 * plain-English meaning of an MPC (WAMO) status code, the indicative orbit class
 * implied by a short-arc fit, and how every published count is derived from the
 * object list.
 */

/** MPC observatory code -> instrument. Every code in the data must be listed. */
const INSTRUMENTS = {
  W84: {
    code: 'W84',
    instrument: 'DECam',
    telescope: 'Blanco 4-m telescope',
    site: 'Cerro Tololo, Chile',
    archive: 'NOIRLab Astro Data Archive',
  },
  T14: {
    code: 'T14',
    instrument: 'CFHT MegaCam',
    telescope: 'Canada-France-Hawaii Telescope',
    site: 'Maunakea, Hawaii',
    archive: 'CADC CFHT archive',
  },
  568: {
    code: '568',
    instrument: 'CFHT MegaCam',
    telescope: 'Canada-France-Hawaii Telescope',
    site: 'Maunakea, Hawaii',
    archive: 'CADC CFHT archive',
  },
};

function instrumentFor(code) {
  const inst = INSTRUMENTS[code];
  if (!inst) throw new Error(`Unknown MPC observatory code "${code}": add it to INSTRUMENTS`);
  return inst;
}

/**
 * MPC WAMO status codes. `label` is the short form; `meaning` explains it.
 * Unknown codes fall back to the MPC's own decoded sentence.
 */
const MPC_STATUS = {
  W: {
    label: 'Awaiting identification',
    tone: 'queue',
    meaning:
      "In the MPC's identification ('whatcode') queue, where new observations are matched against known objects.",
  },
  I: {
    label: 'In the Isolated Tracklet File',
    tone: 'queue',
    meaning:
      'Not linked to a known object yet; kept in the Isolated Tracklet File (ITF) for future linking.',
  },
  M: {
    label: 'Near-duplicate',
    tone: 'flag',
    meaning: 'Flagged by the MPC as a near-duplicate of observations already on file.',
  },
  D: {
    label: 'Deleted',
    tone: 'flag',
    meaning: 'Deleted by the MPC.',
  },
  P: {
    label: 'Published',
    tone: 'done',
    meaning: 'Published by the MPC.',
  },
};

const UNKNOWN_STATUS = {
  code: '?',
  label: 'Status unknown',
  tone: 'unknown',
  meaning: 'The MPC status lookup returned no record for this tracklet.',
};

function statusInfo(code, mpcText) {
  const known = MPC_STATUS[code];
  if (known) return { code, ...known };
  return {
    code,
    label: `MPC status "${code}"`,
    tone: 'other',
    meaning: mpcText || `The MPC reported status code "${code}".`,
  };
}

/**
 * Indicative dynamical region from (a, e, q) in AU, using MPC boundaries.
 * Short arcs (2-4 days) constrain a and e poorly, so this is a hint, not a
 * classification; the label always says so where it is shown.
 */
function orbitClass(a, e, q) {
  const Q = a * (1 + e);
  if (q < 1.3) return { key: 'neo', label: 'Near-Earth orbit' };
  if (q < 1.666) return { key: 'mars-crosser', label: 'Mars-crosser' };
  if (a < 2.0) return { key: 'inner', label: 'Inner solar system' };
  if (a < 3.3) return { key: 'main-belt', label: 'Main belt' };
  // Resonant bands (low e) come before the Jupiter-crossing test, which almost
  // every orbit near a = 5.2 AU would otherwise meet. Whatever is left is
  // sorted only by where it sits relative to Jupiter's orbit, so every (a, e)
  // lands in a region consistent with it.
  if (a < 3.7 && Q < 5.2) return { key: 'cybele', label: 'Cybele region' };
  if (a >= 3.7 && a < 4.2 && e < 0.3) return { key: 'hilda', label: 'Hilda region' };
  if (a >= 5.05 && a <= 5.35 && e < 0.3) return { key: 'trojan', label: 'Jupiter Trojan region' };
  if (q < 5.2 && Q > 5.2) return { key: 'jupiter-crosser', label: 'Jupiter-crossing' };
  if (Q <= 5.2) return { key: 'outer-belt', label: 'Outer main belt' };
  return { key: 'outer', label: 'Outer solar system' };
}

/** Display order for class filters. */
const CLASS_ORDER = [
  'main-belt',
  'hilda',
  'cybele',
  'outer-belt',
  'mars-crosser',
  'neo',
  'jupiter-crosser',
  'trojan',
  'inner',
  'outer',
  'no-orbit',
];

function median(values) {
  if (values.length === 0) return null;
  const s = [...values].sort((x, y) => x - y);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

function countBy(items, keyOf) {
  const out = {};
  for (const it of items) {
    const k = keyOf(it);
    out[k] = (out[k] || 0) + 1;
  }
  return out;
}

function plural(n, one, many) {
  return `${n.toLocaleString('en-US')} ${n === 1 ? one : many}`;
}

/**
 * Every count, statistic, range and label shown on the site, derived from the
 * object list. The sync writes its result; the check recomputes and compares.
 */
function summarize(objects, batches, statusSnapshot, candidates) {
  const ids = objects.map((o) => o.id);
  const fits = objects.filter((o) => o.orbit);
  const obs = objects.flatMap((o) => o.observations);
  const statusCounts = {};
  for (const o of objects) {
    const key = o.status.code;
    if (!statusCounts[key]) statusCounts[key] = { ...statusInfoFor(o.status), count: 0, ids: [] };
    statusCounts[key].count += 1;
    statusCounts[key].ids.push(o.id);
  }
  // Name the objects only in small groups (e.g. the one near-duplicate).
  const statuses = Object.values(statusCounts)
    .sort((x, y) => y.count - x.count)
    .map((g) => ({ ...g, ids: g.count <= 5 ? g.ids : [] }));
  const statusLine = statuses
    .map((s) => `${s.count.toLocaleString('en-US')} ${s.label.toLowerCase()}`)
    .join(' · ');
  const sites = Object.entries(countBy(objects, (o) => o.observatoryCode))
    .sort(([x], [y]) => x.localeCompare(y))
    .map(([code, count]) => ({ ...instrumentFor(code), count }));
  const catalogs = Object.entries(countBy(obs, (o) => o.astCat))
    .sort(([, x], [, y]) => y - x)
    .map(([name, count]) => ({ name, count }));
  const classCounts = countBy(objects, (o) => (o.orbit ? o.orbit.classKey : 'no-orbit'));
  const classes = CLASS_ORDER.filter((k) => classCounts[k]).map((key) => ({
    key,
    label:
      key === 'no-orbit'
        ? 'No orbit fit'
        : objects.find((o) => o.orbit && o.orbit.classKey === key).orbit.classLabel,
    count: classCounts[key],
  }));
  const designated = objects.filter((o) => o.status.designation).length;
  const dates = objects.flatMap((o) => [o.dateStart, o.dateEnd]).sort();
  const arcs = fits.map((o) => o.orbit.arcDays);

  // Featured object: a main-belt fit (the least doubtful class), most nights, lowest RMS.
  const featured =
    [...fits]
      .filter((o) => o.orbit.classKey === 'main-belt' && o.images && o.status.tone !== 'flag')
      .sort((x, y) => y.nNights - x.nNights || x.rmsArcsec - y.rmsArcsec || x.id.localeCompare(y.id))[0] ||
    null;

  return {
    totalObjects: objects.length,
    totalObservations: obs.length,
    totalBatches: batches.length,
    totalFaults: batches.reduce((n, b) => n + b.faults, 0),
    acceptedBatches: batches.filter((b) => b.accepted).length,
    idRange: `${ids[0]}–${ids[ids.length - 1]}`,
    firstObservation: dates[0],
    lastObservation: dates[dates.length - 1],
    firstSubmittedUtc: batches.map((b) => b.submittedUtc).sort()[0],
    lastSubmittedUtc: batches.map((b) => b.submittedUtc).sort().slice(-1)[0],
    medianRmsArcsec: round(median(objects.map((o) => o.rmsArcsec)), 3),
    minRmsArcsec: round(Math.min(...objects.map((o) => o.rmsArcsec)), 3),
    maxRmsArcsec: round(Math.max(...objects.map((o) => o.rmsArcsec)), 3),
    orbitFits: fits.length,
    arcDaysRange: arcs.length ? [round(Math.min(...arcs), 1), round(Math.max(...arcs), 1)] : null,
    sites,
    catalogs,
    classes,
    status: {
      checkedUtc: statusSnapshot.checkedUtc,
      line: statusLine,
      designated,
      groups: statuses,
    },
    candidates,
    featured: featured
      ? {
          id: featured.id,
          classLabel: featured.orbit.classLabel,
          arcDays: featured.orbit.arcDays,
          rmsArcsec: featured.rmsArcsec,
          instrument: instrumentFor(featured.observatoryCode).instrument,
          poster: featured.images.poster,
          sheet: featured.images.sheet,
          blink: featured.images.blink,
        }
      : null,
  };
}

function statusInfoFor(status) {
  return { code: status.code, label: status.label, tone: status.tone, meaning: status.meaning };
}

function round(v, digits) {
  if (v === null || v === undefined || !Number.isFinite(v)) return null;
  const f = 10 ** digits;
  return Math.round(v * f) / f;
}

module.exports = {
  INSTRUMENTS,
  instrumentFor,
  MPC_STATUS,
  UNKNOWN_STATUS,
  statusInfo,
  orbitClass,
  CLASS_ORDER,
  summarize,
  median,
  round,
  plural,
};
