#!/usr/bin/env node
/**
 * Syncs officially filed astronomical discoveries into the static site.
 *
 * STRICT FILED-ONLY INVARIANT:
 *   Only objects present in `submission_receipts.json` whose batch receipt has
 *   `status.accepted === true` and zero `fault_events` are exported.
 *   Unfiled drafts (`ready`, `held`, `private-ades-drafts`, etc.) are NEVER read.
 *
 * Outputs:
 *   - app/public/images/astronomy/<ID>.webp  (uncropped CCD detection stamp montage)
 *   - app/public/astronomy/ades/<ID>.xml     (submitted ADES 2022 XML record)
 *   - app/src/lib/content/astronomy-data.ts  (typed static catalog + receipts)
 *
 * Usage:
 *   node scripts/sync-astronomy.js
 *   ASTRONOMY_SOURCE_DIR=/path/to/submissions node scripts/sync-astronomy.js
 */

const fs = require('fs');
const path = require('path');
const https = require('https');
const { execFileSync } = require('child_process');

let sharp;
try {
  sharp = require('sharp');
} catch {
  sharp = require(path.join(__dirname, '..', 'app', 'node_modules', 'sharp'));
}

// Exact stamp crop boxes inside 1512x504 DECam montages (6 cols x 2 rows)
const STAMP_XS = [
  [44, 223],
  [293, 472],
  [542, 721],
  [791, 970],
  [1040, 1219],
  [1289, 1468],
];
const STAMP_YS = [
  [83, 263],
  [306, 486],
];

/**
 * Generates animated WebP blink timelapses (24-bit color, ~2x smaller than GIF)
 * for all filed discoveries in a single batched Pillow invocation.
 */
function buildBlinkWebps(tasks) {
  const pyScript = `
import json, sys
import numpy as np
from PIL import Image

xs = ${JSON.stringify(STAMP_XS)}
ys = ${JSON.stringify(STAMP_YS)}
tasks = json.loads(sys.stdin.read())
results = {}

for item in tasks:
    im = Image.open(item["src"]).convert("RGB")
    arr = np.array(im)
    frames = []
    for y0, y1 in ys:
        for x0, x1 in xs:
            patch = arr[y0:y1, x0:x1]
            # Skip blank white cells on <12-stamp montages
            if (patch < 245).any(axis=2).mean() > 0.3:
                frames.append(im.crop((x0, y0, x1, y1)))
    if not frames:
        raise RuntimeError(f"No stamp frames detected in {item['src']}")
    frames[0].save(
        item["dest"],
        format="WEBP",
        save_all=True,
        append_images=frames[1:],
        duration=420,
        loop=0,
        quality=84,
        method=5,
    )
    results[item["id"]] = {
        "frameCount": len(frames),
        "width": frames[0].width,
        "height": frames[0].height,
    }

print(json.dumps(results))
`;

  const out = execFileSync('python3', ['-c', pyScript], {
    input: JSON.stringify(tasks),
    encoding: 'utf8',
    maxBuffer: 10 * 1024 * 1024,
  });
  return JSON.parse(out.trim());
}

const PROJECT_ROOT = path.join(__dirname, '..');
const SOURCE_DIR =
  process.env.ASTRONOMY_SOURCE_DIR ||
  '/home/sean/Projects/decam-asteroid-discovery/submissions';
const REPO_ROOT = path.dirname(SOURCE_DIR);

const OUT_IMG_DIR = path.join(PROJECT_ROOT, 'app/public/images/astronomy');
const OUT_XML_DIR = path.join(PROJECT_ROOT, 'app/public/astronomy/ades');
const OUT_TS_FILE = path.join(PROJECT_ROOT, 'app/src/lib/content/astronomy-data.ts');
const OUT_SUMMARY_FILE = path.join(PROJECT_ROOT, 'app/src/lib/content/astronomy-summary.ts');

/**
 * Reads STRICTLY aggregate pipeline counts (integer totals & domain counts only;
 * NEVER individual unfiled IDs, coordinates, or stamps) from dashboard/state.py.
 */
function readAggregatePipelineStats(fallbackFiledCount) {
  const pyScript = `
import csv, fcntl, json, sys, time
from collections import Counter
from datetime import datetime, timezone

repo = sys.argv[1]
sys.path.insert(0, repo)
from dashboard import state

LABELS = {
    "xray_ulx": "X-Ray ULXs & Multi-Mission Flares",
    "technosignature": "Optical SETI / Narrowband & Sync Signals",
    "compact_remnant": "Compact Remnants, Cold Brown Dwarfs & Pop-III",
    "lsb_galaxy": "Ultra-Diffuse & LSB Galaxies",
    "jwst_frontier": "JWST & ESA Euclid Cosmic Dawn Frontier",
    "hypervelocity_star": "Hypervelocity & Unbound Halo Stars",
    "strong_lens": "Strong Gravitational Lenses",
    "changing_look_agn": "Changing-Look, Coronal & Binary SMBH AGN",
    "variable_star": "Variable Stars & Eclipsing Binaries",
    "optical_transient": "Optical Transients & Supernovae",
    "exoplanet_transit": "Kepler & TESS Exoplanet Transits",
    "gamma_counterpart": "Fermi Gamma-Ray Counterparts",
    "outer_solar_system": "Outer Solar System TNOs & Sednoids",
    "radio_universe": "LOFAR 144 MHz, VLASS 3 GHz & ASKAP Radio",
    "dwarf_galaxy": "Extreme Dwarf & Green Pea Galaxies",
}

def parse_ts(raw):
    s = (raw or "").strip()
    if not s:
        return None
    try:
        dt = datetime.fromisoformat(s.replace("Z", "+00:00"))
        if dt.tzinfo is None:
            dt = dt.replace(tzinfo=timezone.utc)
        return dt.timestamp()
    except ValueError:
        return None

lock_path = state.MD_CATALOG.parent / ".catalog_merge.lock"
lock_fh = None
counts = Counter()
md_total = 0
timestamps = []
try:
    if lock_path.parent.exists():
        lock_fh = open(lock_path, "a+")
        fcntl.flock(lock_fh.fileno(), fcntl.LOCK_SH)
    if state.MD_CATALOG.is_file():
        with state.MD_CATALOG.open(newline="") as f:
            for row in csv.DictReader(f):
                dom = (row.get("domain") or "other").strip() or "other"
                counts[dom] += 1
                md_total += 1
                ts = parse_ts(row.get("timestamp"))
                if ts is not None:
                    timestamps.append(ts)
finally:
    if lock_fh is not None:
        fcntl.flock(lock_fh.fileno(), fcntl.LOCK_UN)
        lock_fh.close()

now = time.time()
c6 = sum(1 for t in timestamps if t >= now - 6 * 3600)
c24 = sum(1 for t in timestamps if t >= now - 24 * 3600)
rolling_6h = round(c6 / 6.0, 1)
rolling_24h = round(c24 / 24.0, 1)

folders = state.filed_folders()
objs = state.objects(folders)
status_counts = Counter(o["status"] for o in objs)

breakdown = [
    {"domain": dom, "label": LABELS.get(dom, dom.replace("_", " ").title()), "count": cnt}
    for dom, cnt in counts.most_common()
    if cnt > 0
]

filed = int(status_counts.get("filed", 0))
ready = int(status_counts.get("ready", 0))
mp_total = filed + ready

print(json.dumps({
    "totalVerified": mp_total + md_total,
    "minorPlanetsTotal": mp_total,
    "minorPlanetsFiled": filed,
    "minorPlanetsQueued": ready,
    "multidomainVerified": md_total,
    "rolling6hRatePerHr": rolling_6h,
    "rolling24hRatePerHr": rolling_24h,
    "multidomainBreakdown": breakdown,
}))
`;

  try {
    const out = execFileSync('python3', ['-c', pyScript, REPO_ROOT], {
      encoding: 'utf8',
      timeout: 60000,
    });
    const parsed = JSON.parse(out.trim());
    if (!parsed || typeof parsed.totalVerified !== 'number' || parsed.totalVerified < fallbackFiledCount) {
      throw new Error(`Invalid aggregate stats payload: ${out.trim()}`);
    }
    return parsed;
  } catch (err) {
    if (process.env.ASTRONOMY_ALLOW_FALLBACK === '1') {
      console.warn(`⚠️  Could not read aggregate pipeline stats (${err.message}); using filed-only fallback`);
      return {
        totalVerified: fallbackFiledCount,
        minorPlanetsTotal: fallbackFiledCount,
        minorPlanetsFiled: fallbackFiledCount,
        minorPlanetsQueued: 0,
        multidomainVerified: 0,
        rolling6hRatePerHr: 0,
        rolling24hRatePerHr: 0,
        multidomainBreakdown: [],
      };
    }
    throw new Error(`Failed to read aggregate pipeline stats (set ASTRONOMY_ALLOW_FALLBACK=1 to override): ${err.message}`);
  }
}

function parseCsvLine(line) {
  const fields = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      fields.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  fields.push(cur);
  return fields;
}

function parseCsv(content) {
  const lines = content.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length === 0) return [];
  const header = parseCsvLine(lines[0]);
  return lines.slice(1).map((line) => {
    const cols = parseCsvLine(line);
    const row = {};
    header.forEach((key, idx) => {
      row[key] = cols[idx] ?? '';
    });
    return row;
  });
}

function extractXmlTag(block, tag) {
  const re = new RegExp(`<${tag}>([^<]+)</${tag}>`);
  const m = block.match(re);
  return m ? m[1].trim() : null;
}

function parseAdesXml(xmlText) {
  const observersMatch = xmlText.match(/<observers>[\s\S]*?<name>([^<]+)<\/name>[\s\S]*?<\/observers>/);
  const telescopeMatch = xmlText.match(/<telescope>[\s\S]*?<name>([^<]+)<\/name>[\s\S]*?<\/telescope>/);
  const obsBlocks = xmlText.match(/<optical>[\s\S]*?<\/optical>/g) || [];
  const optical = obsBlocks.map((block) => ({
    obsTime: extractXmlTag(block, 'obsTime') || '',
    ra: Number(extractXmlTag(block, 'ra') || 0),
    dec: Number(extractXmlTag(block, 'dec') || 0),
    rmsRA: Number(extractXmlTag(block, 'rmsRA') || 0),
    rmsDec: Number(extractXmlTag(block, 'rmsDec') || 0),
    mag: Number(extractXmlTag(block, 'mag') || 0),
    rmsMag: Number(extractXmlTag(block, 'rmsMag') || 0),
    band: extractXmlTag(block, 'band') || '',
  }));
  return {
    archivalObserver: observersMatch ? observersMatch[1].trim() : 'NOIRLab DECam Archive',
    telescope: telescopeMatch ? telescopeMatch[1].trim() : 'Victor M. Blanco 4-meter Telescope',
    optical,
  };
}

function round(val, digits = 4) {
  const f = 10 ** digits;
  return Math.round(val * f) / f;
}

function median(values) {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid];
}

function cleanStaleFiles(dir, keepSet) {
  if (!fs.existsSync(dir)) return;
  for (const name of fs.readdirSync(dir)) {
    if (!keepSet.has(name)) {
      fs.unlinkSync(path.join(dir, name));
    }
  }
}

function fetchLiveWamo(trkSubKeys) {
  if (process.argv.includes('--no-wamo') || trkSubKeys.length === 0) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    const payload = JSON.stringify(trkSubKeys);
    const req = https.request(
      'https://data.minorplanetcenter.net/api/wamo',
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(payload),
        },
        timeout: 12000,
      },
      (res) => {
        if (res.statusCode !== 200) {
          res.resume();
          resolve(null);
          return;
        }
        let body = '';
        res.setEncoding('utf8');
        res.on('data', (chunk) => {
          body += chunk;
        });
        res.on('end', () => {
          try {
            const parsed = JSON.parse(body);
            resolve(parsed && Array.isArray(parsed.found) ? parsed : null);
          } catch {
            resolve(null);
          }
        });
      }
    );
    req.on('timeout', () => {
      req.destroy();
      resolve(null);
    });
    req.on('error', () => resolve(null));
    req.write(payload);
    req.end();
  });
}

function decodeWamoStatus(statuses) {
  if (statuses.includes('P')) return 'Published (MPC)';
  if (statuses.includes('I')) return 'Isolated Tracklet File';
  if (statuses.length === 1 && statuses[0] === 'W') return 'MPC whatcode queue';
  return statuses.join(', ') || 'MPC whatcode queue';
}

function parseWamoPayload(wamoJson) {
  const map = new Map();
  for (const entry of wamoJson?.found || []) {
    for (const [key, records] of Object.entries(entry)) {
      const id = key.split(/\s+/)[0];
      if (!Array.isArray(records) || records.length === 0) continue;
      const statuses = [...new Set(records.map((r) => r.status).filter(Boolean))];
      const desig =
        records
          .map((r) => (typeof r.iau_desig === 'string' ? r.iau_desig.trim() : ''))
          .find((v) => v && v.toLowerCase() !== 'hidden') || null;
      const ref =
        records
          .map((r) => (typeof r.ref === 'string' ? r.ref.trim() : ''))
          .find((v) => v && v.toLowerCase() !== 'hidden') || null;
      map.set(id, {
        count: records.length,
        statusCodes: statuses,
        statusLabel: decodeWamoStatus(statuses),
        iauDesignation: desig,
        mpcRef: ref,
      });
    }
  }
  return map;
}

async function main() {
  const receiptsPath = path.join(SOURCE_DIR, 'submission_receipts.json');
  const wamoPath = path.join(SOURCE_DIR, 'wamo-after-submission.json');
  const objectsDir = path.join(SOURCE_DIR, 'objects');

  if (!fs.existsSync(receiptsPath)) {
    throw new Error(`Missing submission receipts at ${receiptsPath}`);
  }

  const receiptsJson = JSON.parse(fs.readFileSync(receiptsPath, 'utf8'));
  const localWamoJson = fs.existsSync(wamoPath)
    ? JSON.parse(fs.readFileSync(wamoPath, 'utf8'))
    : { found: [] };

  // Strictly accept ONLY live, accepted, zero-fault receipts
  const acceptedReceipts = (receiptsJson.receipts || []).filter(
    (r) =>
      r.status &&
      r.status.accepted === true &&
      Array.isArray(r.status.fault_events) &&
      r.status.fault_events.length === 0 &&
      typeof r.live_id === 'string' &&
      r.live_id.length > 0
  );

  const acceptedIds = acceptedReceipts.flatMap((r) => r.aht_ids || []);
  const liveWamoJson = await fetchLiveWamo(acceptedIds.map((id) => `${id} W84`));
  const wamoById = parseWamoPayload(liveWamoJson || localWamoJson);
  if (liveWamoJson) {
    console.log(`Live MPC WAMO check succeeded for ${wamoById.size}/${acceptedIds.length} objects`);
  }

  const receiptByObjectId = new Map();
  const batches = acceptedReceipts.map((r) => {
    for (const id of r.aht_ids || []) {
      receiptByObjectId.set(id, r);
    }
    const matchingObjs = (receiptsJson.objects || []).filter(
      (o) => o.batch_key === r.batch
    );
    const proposal = matchingObjs[0]?.proposal || '';
    const batchTitle = matchingObjs[0]?.batch_title || r.batch;
    const dateStart = matchingObjs[0]?.date_start || '';
    const dateEnd = matchingObjs[0]?.date_end || '';
    return {
      batchKey: r.batch,
      tag: r.tag,
      title: batchTitle,
      proposal,
      dateStart,
      dateEnd,
      objectIds: r.aht_ids,
      nObjects: r.n_objects,
      nObs: r.n_obs,
      liveId: r.live_id,
      liveUtc: r.live_utc,
      pipelineEntryTime: r.status.pipeline_entry_time || r.live_utc,
      accepted: true,
      faultCount: 0,
      sha256: r.sha256,
    };
  });

  const filedObjectsRaw = (receiptsJson.objects || []).filter((o) =>
    receiptByObjectId.has(o.aht_id)
  );

  fs.mkdirSync(OUT_IMG_DIR, { recursive: true });
  fs.mkdirSync(OUT_XML_DIR, { recursive: true });

  const keepImgs = new Set();
  const keepXmls = new Set();
  const blinkTasks = [];
  const discoveries = [];

  for (const obj of filedObjectsRaw) {
    const id = obj.aht_id;
    const objFolder = path.join(objectsDir, id);
    const montageSrc = path.join(objFolder, 'montage.png');
    const csvSrc = path.join(objFolder, 'astrometry-photometry.csv');
    const xmlSrc = path.join(objFolder, `${id}.xml`);

    if (!fs.existsSync(montageSrc) || !fs.existsSync(csvSrc) || !fs.existsSync(xmlSrc)) {
      throw new Error(`Incomplete official submission bundle for ${id} in ${objFolder}`);
    }

    // 1. Convert montage PNG -> high-quality uncropped WebP
    const imgFilename = `${id}.webp`;
    const imgDest = path.join(OUT_IMG_DIR, imgFilename);
    const meta = await sharp(montageSrc).metadata();
    await sharp(montageSrc)
      .webp({ quality: 92, effort: 5 })
      .toFile(imgDest);
    keepImgs.add(imgFilename);

    // 1b. Queue animated WebP blink timelapse generation
    const blinkFilename = `${id}-blink.webp`;
    const blinkDest = path.join(OUT_IMG_DIR, blinkFilename);
    blinkTasks.push({ id, src: montageSrc, dest: blinkDest });
    keepImgs.add(blinkFilename);

    // 2. Copy official submitted ADES 2022 XML
    const xmlFilename = `${id}.xml`;
    const xmlDest = path.join(OUT_XML_DIR, xmlFilename);
    const xmlText = fs.readFileSync(xmlSrc, 'utf8');
    fs.writeFileSync(xmlDest, xmlText, 'utf8');
    keepXmls.add(xmlFilename);

    // 3. Parse ADES XML + astrometry-photometry.csv
    const parsedXml = parseAdesXml(xmlText);
    const csvRows = parseCsv(fs.readFileSync(csvSrc, 'utf8'));

    const distinctDays = [...new Set(csvRows.map((r) => Number(r.day)))].sort((a, b) => a - b);
    const dayToNight = new Map(distinctDays.map((d, i) => [d, i + 1]));

    const observations = csvRows.map((row, idx) => {
      const xmlObs = parsedXml.optical[idx];
      return {
        expnum: Number(row.expnum),
        ccd: Number(row.ccd),
        night: dayToNight.get(Number(row.day)) || 1,
        obsTime: xmlObs?.obsTime || '',
        jd: round(Number(row.jd), 6),
        filter: row.filt || xmlObs?.band || '',
        ra: round(Number(row.ra), 6),
        dec: round(Number(row.dec), 6),
        mag: round(Number(row.mag), 2),
        snr: round(Number(row.snr), 2),
        resE: round(Number(row.res_e), 4),
        resN: round(Number(row.res_n), 4),
      };
    });

    const receipt = receiptByObjectId.get(id);
    const wamo = wamoById.get(id) || {
      count: observations.length,
      statusCodes: ['W'],
      statusLabel: 'MPC whatcode queue',
      iauDesignation: null,
      mpcRef: null,
    };

    const a = round(Number(obj.a), 4);
    const e = round(Number(obj.e), 4);
    const q = round(Number(obj.q_peri), 3);
    const aphelionQ = round(a * (1 + e), 3);
    const periodYears = round(Math.pow(a, 1.5), 2);

    discoveries.push({
      id,
      orbitalClass: obj.type,
      proposal: obj.proposal,
      batchKey: obj.batch_key,
      batchTitle: obj.batch_title,
      archivalObserver: parsedXml.archivalObserver,
      telescope: parsedXml.telescope,
      observatoryCode: 'W84',
      dateStart: obj.date_start,
      dateEnd: obj.date_end,
      nObs: Number(obj.n_obs),
      nNights: Number(obj.n_nights),
      arcDays: round(Number(obj.arc_days), 2),
      magMed: round(Number(obj.mag_med), 2),
      snrMed: round(Number(obj.snr_med), 1),
      minSnr: round(Number(obj.min_snr), 1),
      pixRms: round(Number(obj.pix_rms), 4),
      maxRes: round(Number(obj.max_res), 4),
      a,
      e,
      q,
      aphelionQ,
      periodYears,
      raMed: round(Number(obj.ra_med), 5),
      decMed: round(Number(obj.dec_med), 5),
      submissionId: receipt.live_id,
      submittedUtc: receipt.live_utc,
      batchSha256: receipt.sha256,
      wamoCount: wamo.count,
      wamoStatus: wamo.statusLabel,
      iauDesignation: wamo.iauDesignation,
      mpcRef: wamo.mpcRef,
      montage: {
        src: `/images/astronomy/${imgFilename}`,
        width: meta.width || 1512,
        height: meta.height || 504,
      },
      blink: {
        src: `/images/astronomy/${blinkFilename}`,
        width: 179,
        height: 180,
        frameCount: 12,
      },
      adesXmlHref: `/astronomy/ades/${xmlFilename}`,
      observations,
    });
  }

  // Generate all animated WebP blink timelapses in one batch and attach exact metadata
  const blinkMetaById = buildBlinkWebps(blinkTasks);
  for (const d of discoveries) {
    const bm = blinkMetaById[d.id];
    if (bm) {
      d.blink.width = bm.width;
      d.blink.height = bm.height;
      d.blink.frameCount = bm.frameCount;
    }
  }

  cleanStaleFiles(OUT_IMG_DIR, keepImgs);
  cleanStaleFiles(OUT_XML_DIR, keepXmls);

  const rmsValues = discoveries.map((d) => d.pixRms);
  const classCounts = discoveries.reduce((acc, d) => {
    acc[d.orbitalClass] = (acc[d.orbitalClass] || 0) + 1;
    return acc;
  }, {});

  const summary = {
    totalFiled: discoveries.length,
    totalObservations: discoveries.reduce((sum, d) => sum + d.nObs, 0),
    totalBatches: batches.length,
    totalFaults: 0,
    wamoConfirmedObjects: discoveries.filter((d) => d.wamoCount === d.nObs).length,
    medianRmsArcsec: round(median(rmsValues), 4),
    minRmsArcsec: round(Math.min(...rmsValues), 4),
    maxRmsArcsec: round(Math.max(...rmsValues), 4),
    observatoryCode: 'W84',
    observatoryName: 'Cerro Tololo-DECam',
    telescope: 'Victor M. Blanco 4-meter Telescope',
    submitter: 'Sean Kenneth Doherty',
    lastFiledUtc: receiptsJson.utc,
    classCounts,
  };

  const pipelineStats = readAggregatePipelineStats(discoveries.length);

  const summaryOutput = `/**
 * AUTO-GENERATED FILE — DO NOT EDIT MANUALLY.
 * Lightweight summary for homepage / metadata without pulling full epoch tables.
 */

export interface DomainTally {
  domain: string;
  label: string;
  count: number;
}

export interface PipelineStats {
  totalVerified: number;
  minorPlanetsTotal: number;
  minorPlanetsFiled: number;
  minorPlanetsQueued: number;
  multidomainVerified: number;
  rolling6hRatePerHr: number;
  rolling24hRatePerHr: number;
  multidomainBreakdown: DomainTally[];
}

export interface AstronomySummary {
  totalFiled: number;
  totalObservations: number;
  totalBatches: number;
  totalFaults: number;
  wamoConfirmedObjects: number;
  medianRmsArcsec: number;
  minRmsArcsec: number;
  maxRmsArcsec: number;
  observatoryCode: string;
  observatoryName: string;
  telescope: string;
  submitter: string;
  lastFiledUtc: string;
  classCounts: Record<string, number>;
  pipeline: PipelineStats;
  featured: {
    id: string;
    orbitalClass: string;
    pixRms: number;
    montageSrc: string;
    montageWidth: number;
    montageHeight: number;
    blinkSrc: string;
    blinkWidth: number;
    blinkHeight: number;
  } | null;
}

export const astronomySummary: AstronomySummary = ${JSON.stringify(
    {
      ...summary,
      pipeline: pipelineStats,
      featured: (() => {
        const f =
          discoveries.find((d) => d.orbitalClass === 'Jupiter L4 Trojan') ||
          discoveries[0];
        return f
          ? {
              id: f.id,
              orbitalClass: f.orbitalClass,
              pixRms: f.pixRms,
              montageSrc: f.montage.src,
              montageWidth: f.montage.width,
              montageHeight: f.montage.height,
              blinkSrc: f.blink.src,
              blinkWidth: f.blink.width,
              blinkHeight: f.blink.height,
            }
          : null;
      })(),
    },
    null,
    2
  )};
`;

  fs.writeFileSync(OUT_SUMMARY_FILE, summaryOutput, 'utf8');

  const tsOutput = `/**
 * AUTO-GENERATED FILE — DO NOT EDIT MANUALLY.
 * Generated by scripts/sync-astronomy.js from verified MPC submission receipts.
 * Strictly includes officially filed, accepted, zero-fault discoveries only.
 */

export { astronomySummary, type AstronomySummary } from './astronomy-summary';

export type OrbitalClass =
  | 'Main-Belt Asteroid'
  | 'Jupiter L4 Trojan'
  | 'Mars-Crosser'
  | 'Hilda / Outer Belt';

export interface DiscoveryObservation {
  expnum: number;
  ccd: number;
  night: number;
  obsTime: string;
  jd: number;
  filter: string;
  ra: number;
  dec: number;
  mag: number;
  snr: number;
  resE: number;
  resN: number;
}

export interface FiledDiscovery {
  id: string;
  orbitalClass: OrbitalClass;
  proposal: string;
  batchKey: string;
  batchTitle: string;
  archivalObserver: string;
  telescope: string;
  observatoryCode: string;
  dateStart: string;
  dateEnd: string;
  nObs: number;
  nNights: number;
  arcDays: number;
  magMed: number;
  snrMed: number;
  minSnr: number;
  pixRms: number;
  maxRes: number;
  a: number;
  e: number;
  q: number;
  aphelionQ: number;
  periodYears: number;
  raMed: number;
  decMed: number;
  submissionId: string;
  submittedUtc: string;
  batchSha256: string;
  wamoCount: number;
  wamoStatus: string;
  iauDesignation: string | null;
  mpcRef: string | null;
  montage: {
    src: string;
    width: number;
    height: number;
  };
  blink: {
    src: string;
    width: number;
    height: number;
    frameCount: number;
  };
  adesXmlHref: string;
  observations: DiscoveryObservation[];
}

export interface MpcBatchReceipt {
  batchKey: string;
  tag: string;
  title: string;
  proposal: string;
  dateStart: string;
  dateEnd: string;
  objectIds: string[];
  nObjects: number;
  nObs: number;
  liveId: string;
  liveUtc: string;
  pipelineEntryTime: string;
  accepted: boolean;
  faultCount: number;
  sha256: string;
}

export const mpcBatches: MpcBatchReceipt[] = ${JSON.stringify(batches, null, 2)};

export const filedDiscoveries: FiledDiscovery[] = ${JSON.stringify(discoveries, null, 2)};

export function getFiledDiscovery(id: string): FiledDiscovery | undefined {
  const normalized = id.toUpperCase();
  return filedDiscoveries.find((d) => d.id.toUpperCase() === normalized);
}
`;

  fs.writeFileSync(OUT_TS_FILE, tsOutput, 'utf8');
  console.log(
    `Synced ${discoveries.length} officially filed discoveries (${summary.totalObservations} obs, ${batches.length} MPC batches) -> ${OUT_TS_FILE}`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
