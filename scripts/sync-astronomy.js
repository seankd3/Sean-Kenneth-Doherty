#!/usr/bin/env node
/**
 * Builds the /astronomy data from the public data release and the MPC
 * submission records. It never deploys and never commits.
 *
 * ONE OBJECT LIST: the release table (tables/mpc_accepted_minor_planets.csv)
 * lists every tracklet. Only objects whose MPC batch was accepted with zero
 * faults are exported. Drafts, held or unfiled records are never read.
 *
 * Each observation comes from the submitted ADES record. Pipeline extras
 * (exposure, CCD, SNR, residuals) are joined on observation time, never by
 * position in a list.
 *
 * Sources are read from scripts/astronomy-sources.local.json (gitignored), or
 * from the file named by ASTRONOMY_SOURCES. See astronomy-sources.example.json.
 * A missing source is an error.
 *
 * Output is deterministic: running twice on the same sources changes nothing.
 * The MPC status snapshot only changes with --refresh-status, which queries
 * the MPC WAMO API and records the result with its fetch time.
 *
 * --status-only re-checks the MPC status of the objects already published and
 * re-derives only their status and the summary. It needs no sources; every
 * other part of the summary must come out unchanged.
 *
 * Usage:
 *   node scripts/sync-astronomy.js                    # rebuild from sources
 *   node scripts/sync-astronomy.js --refresh-status   # also re-check MPC status
 *   node scripts/sync-astronomy.js --status-only      # only re-check MPC status
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const https = require('https');
const { execFileSync } = require('child_process');
const rules = require('./lib/astronomy-rules');

const ROOT = path.join(__dirname, '..');
const SOURCES_FILE =
  process.env.ASTRONOMY_SOURCES || path.join(__dirname, 'astronomy-sources.local.json');

const OUT = {
  data: path.join(ROOT, 'app/src/lib/content/astronomy'),
  ades: path.join(ROOT, 'app/public/astronomy/ades'),
  images: path.join(ROOT, 'app/public/images/astronomy'),
  statusFile: path.join(__dirname, 'data/astronomy-mpc-status.json'),
  imageManifest: path.join(__dirname, 'data/astronomy-images.json'),
};
const STAGING = path.join(ROOT, '.astronomy-sync-staging');
const WAMO_URL = 'https://data.minorplanetcenter.net/api/wamo';

/** Text that must never be served: private notes or machine paths. */
const PRIVATE_MARKERS = /\bprivate\b|\bdraft\b|\/home\/|\/mnt\//i;

// ---------------------------------------------------------------------------
// Small helpers

function fail(msg) {
  throw new Error(msg);
}

function sha256(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function readJson(p) {
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

function stableJson(value) {
  return `${JSON.stringify(value, null, 2)}\n`;
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cur = '';
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cur += '"';
        i += 1;
      } else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') {
      row.push(cur);
      cur = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i += 1;
      row.push(cur);
      if (row.some((c) => c !== '')) rows.push(row);
      row = [];
      cur = '';
    } else cur += ch;
  }
  row.push(cur);
  if (row.some((c) => c !== '')) rows.push(row);
  const [header, ...body] = rows;
  return body.map((cols) => Object.fromEntries(header.map((h, i) => [h, cols[i] ?? ''])));
}

function num(v) {
  if (v === undefined || v === null || String(v).trim() === '') return null;
  const n = Number(v);
  if (!Number.isFinite(n)) fail(`Not a number: "${v}"`);
  return n;
}

const round = (v, d) => rules.round(v, d);

function isoToJd(iso) {
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) fail(`Bad ADES obsTime "${iso}"`);
  return ms / 86400000 + 2440587.5;
}

function tag(block, name) {
  const m = block.match(new RegExp(`<${name}>([^<]*)</${name}>`));
  return m ? m[1].trim() : null;
}

function namesIn(block, section) {
  const m = block.match(new RegExp(`<${section}>([\\s\\S]*?)</${section}>`));
  if (!m) return [];
  return [...m[1].matchAll(/<name>([^<]+)<\/name>/g)].map((x) => x[1].trim());
}

/** Parses every obsBlock of an ADES 2022 file into its context and observations. */
function parseAdes(xml) {
  const blocks = xml.match(/<obsBlock>[\s\S]*?<\/obsBlock>/g) || [];
  const observations = [];
  const observers = new Set();
  const telescopes = new Set();
  for (const block of blocks) {
    for (const n of namesIn(block, 'observers')) observers.add(n);
    const tel = namesIn(block, 'telescope')[0];
    if (tel) telescopes.add(tel);
    for (const opt of block.match(/<optical>[\s\S]*?<\/optical>/g) || []) {
      observations.push({
        trkSub: tag(opt, 'trkSub'),
        stn: tag(opt, 'stn'),
        obsTime: tag(opt, 'obsTime'),
        ra: num(tag(opt, 'ra')),
        dec: num(tag(opt, 'dec')),
        rmsRA: num(tag(opt, 'rmsRA')),
        rmsDec: num(tag(opt, 'rmsDec')),
        astCat: tag(opt, 'astCat'),
        mag: num(tag(opt, 'mag')),
        band: tag(opt, 'band'),
      });
    }
  }
  return { observations, observers: [...observers], telescopes: [...telescopes] };
}

// ---------------------------------------------------------------------------
// Sources

function loadSources() {
  if (!fs.existsSync(SOURCES_FILE)) {
    fail(
      `Missing ${SOURCES_FILE}. Copy scripts/astronomy-sources.example.json to ` +
        'scripts/astronomy-sources.local.json and point it at the data release and submission folders.'
    );
  }
  const src = readJson(SOURCES_FILE);
  const required = [
    ['releaseDir', src.releaseDir],
    ...(src.submissionDirs || []).map((d) => ['submissionDirs[]', d]),
    ...(src.extraBatchFiles || []).map((f) => ['extraBatchFiles[]', f]),
    ['candidateCatalog', src.candidateCatalog],
  ];
  if (!src.submissionDirs || src.submissionDirs.length === 0) fail('submissionDirs is empty');
  for (const [name, p] of required) {
    if (!p || !fs.existsSync(p)) fail(`Source ${name} not found: ${p} (is the drive mounted?)`);
  }
  return src;
}

/** Accepted, zero-fault MPC batches from the release receipts table. */
function readBatches(releaseDir) {
  const rows = parseCsv(
    fs.readFileSync(path.join(releaseDir, 'mpc/receipts/mpc_submission_batches.csv'), 'utf8')
  );
  return rows.map((r) => ({
    batchKey: r.batch,
    tag: r.tag,
    observatoryCode: r.observatory,
    title: r.campaign,
    nObjects: num(r.n_objects),
    nObs: num(r.n_obs),
    submissionId: r.mpc_submission_id,
    submittedUtc: r.filed_utc,
    accepted: r.accepted === 'True',
    faults: num(r.faults),
    sha256: r.sha256,
  }));
}

/** Pipeline extras per object from the submission folders (accepted receipts only). */
function readSubmissionExtras(submissionDirs) {
  const extras = new Map();
  const batchFiles = [];
  for (const dir of submissionDirs) {
    const receipts = readJson(path.join(dir, 'submission_receipts.json'));
    const accepted = new Set();
    for (const r of receipts.receipts || []) {
      const ok =
        r.status &&
        r.status.accepted === true &&
        Array.isArray(r.status.fault_events) &&
        r.status.fault_events.length === 0 &&
        r.live_id;
      if (!ok) continue;
      accepted.add(r.batch);
      if (r.xml) batchFiles.push(r.xml);
    }
    for (const o of receipts.objects || []) {
      if (!accepted.has(o.batch_key)) continue;
      const objDir = path.join(dir, 'objects', o.aht_id);
      extras.set(o.aht_id, {
        snrMed: num(o.snr_med),
        minSnr: num(o.min_snr),
        maxRes: num(o.max_res),
        csv: path.join(objDir, 'astrometry-photometry.csv'),
        montage: path.join(objDir, 'montage.png'),
      });
    }
  }
  return { extras, batchFiles };
}

/** Counts the automated multi-domain cross-match candidates (aggregate only). */
function readCandidates(catalogPath) {
  const py = `
import csv, fcntl, sys
from pathlib import Path
p = Path(sys.argv[1])
lock = p.parent / ".catalog_merge.lock"
fh = open(lock, "a+") if lock.parent.exists() else None
if fh: fcntl.flock(fh.fileno(), fcntl.LOCK_SH)
n = 0
latest = ""
with p.open(newline="") as f:
    r = csv.reader(f)
    head = next(r)
    i = head.index("timestamp") if "timestamp" in head else -1
    for row in r:
        n += 1
        if 0 <= i < len(row) and row[i][:10] > latest:
            latest = row[i][:10]
print(n, latest)
`;
  const out = execFileSync('python3', ['-c', py, catalogPath], { encoding: 'utf8', timeout: 30 * 60 * 1000 });
  const [count, asOf] = out.trim().split(/\s+/);
  return { count: Number(count), asOf: asOf || null };
}

// ---------------------------------------------------------------------------
// MPC status (WAMO)

function fetchWamo(keys) {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify(keys);
    const req = https.request(
      WAMO_URL,
      {
        method: 'GET',
        headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) },
        timeout: 60000,
      },
      (res) => {
        let body = '';
        res.setEncoding('utf8');
        res.on('data', (c) => {
          body += c;
        });
        res.on('end', () => {
          if (res.statusCode !== 200) return reject(new Error(`WAMO HTTP ${res.statusCode}`));
          try {
            resolve(JSON.parse(body));
          } catch (e) {
            reject(new Error(`WAMO returned invalid JSON: ${e.message}`));
          }
        });
      }
    );
    req.on('timeout', () => req.destroy(new Error('WAMO request timed out')));
    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

/**
 * Keeps only the records from each tracklet's own submission. Later filings
 * under the same trkSub are not part of the published object.
 */
async function refreshStatus(submissionByKey) {
  const keys = [...submissionByKey.keys()];
  const raw = await fetchWamo(keys);
  if (!raw || !Array.isArray(raw.found)) fail('WAMO response has no "found" list');
  const results = {};
  for (const key of keys) results[key] = null;
  for (const entry of raw.found) {
    for (const [key, records] of Object.entries(entry)) {
      if (!submissionByKey.has(key)) continue;
      results[key] = records.filter((r) => r.submission_id === submissionByKey.get(key)).map((r) => ({
        status: r.status,
        status_decoded: r.status_decoded,
        iau_desig: r.iau_desig,
        ref: r.ref,
        submission_id: r.submission_id,
      }));
    }
  }
  return {
    checkedUtc: new Date().toISOString().replace(/\.\d+Z$/, 'Z'),
    source: WAMO_URL,
    notFound: raw.not_found || [],
    malformed: raw.malformed || [],
    results,
  };
}

/** Reduces the raw WAMO records for one tracklet to its status. */
function statusFor(key, snapshot) {
  const records = snapshot.results[key];
  if (!records || records.length === 0) {
    return { ...rules.UNKNOWN_STATUS, mpcCodes: [], designation: null };
  }
  const counts = {};
  for (const r of records) counts[r.status] = (counts[r.status] || 0) + 1;
  const codes = Object.keys(counts).sort();
  const infos = codes.map((c) =>
    rules.statusInfo(
      c,
      (records.find((r) => r.status === c).status_decoded || '').replace(/^The trkSub '[^']*' \([^)]*\) /, 'Observations ')
    )
  );
  const visible = (v) => (typeof v === 'string' && v.trim() && v.toLowerCase() !== 'hidden' ? v.trim() : null);
  const designation = records.map((r) => visible(r.iau_desig)).find(Boolean) || null;
  const single = infos.length === 1 ? infos[0] : null;
  return {
    code: codes.join('+'),
    label: single ? single.label : infos.map((i) => i.label).join(' / '),
    tone: single ? single.tone : infos.some((i) => i.tone === 'flag') ? 'flag' : 'other',
    meaning: infos.map((i) => i.meaning).join(' '),
    mpcCodes: codes.map((c) => ({ code: c, count: counts[c] })),
    designation,
  };
}

// ---------------------------------------------------------------------------
// Images: dark stamp sheet, blink animation and a small poster per montage

const STAMP_XS = [44, 293, 542, 791, 1040, 1289];
const STAMP_YS = [83, 306];
const STAMP_W = 179;
const STAMP_H = 180;

function buildImages(tasks) {
  if (tasks.length === 0) return {};
  const py = `
import json, sys
import numpy as np
from PIL import Image
xs, ys, W, H = ${JSON.stringify(STAMP_XS)}, ${JSON.stringify(STAMP_YS)}, ${STAMP_W}, ${STAMP_H}
GAP, BG = 6, (10, 10, 10)
out = {}
for t in json.loads(sys.stdin.read()):
    arr = np.asarray(Image.open(t["src"]).convert("RGB")).astype(np.int16)
    frames = []
    for y in ys:
        for x in xs:
            cell = arr[y:y + H, x:x + W]
            if (cell < 245).any(axis=2).mean() <= 0.3:
                continue  # blank cell
            spread = cell.max(axis=2) - cell.min(axis=2)
            gray = spread < 40  # pipeline renders stamps black-on-white; colour = reticle
            inv = cell.copy()
            inv[gray] = 255 - cell[gray]
            frames.append(Image.fromarray(inv.astype(np.uint8)))
    if not frames:
        raise SystemExit(f"no stamps found in {t['src']}")
    cols = min(6, len(frames))
    rows = (len(frames) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * W + (cols - 1) * GAP, rows * H + (rows - 1) * GAP), BG)
    for i, f in enumerate(frames):
        sheet.paste(f, ((i % cols) * (W + GAP), (i // cols) * (H + GAP)))
    sheet.save(t["sheet"], "WEBP", quality=80, method=6)
    frames[0].save(t["blink"], "WEBP", save_all=True, append_images=frames[1:], duration=420, loop=0, quality=72, method=6)
    poster = frames[0].crop((W // 2 - 48, H // 2 - 48, W // 2 + 48, H // 2 + 48))
    poster.save(t["poster"], "WEBP", quality=70, method=6)
    out[t["id"]] = {"frames": len(frames), "sheet": list(sheet.size), "blink": [W, H], "poster": list(poster.size)}
print(json.dumps(out))
`;
  const res = execFileSync('python3', ['-c', py], {
    input: JSON.stringify(tasks),
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
  });
  return JSON.parse(res.trim());
}

// ---------------------------------------------------------------------------
// Observations

/** Groups observations into nights: a gap of more than half a day starts a new night. */
function assignNights(obs) {
  let night = 0;
  let prev = null;
  for (const o of obs) {
    if (prev === null || o.jdFromTime - prev > 0.5) night += 1;
    o.night = night;
    prev = o.jdFromTime;
  }
  return night;
}

function buildObservations(id, ades, csvPath) {
  const rows = csvPath && fs.existsSync(csvPath) ? parseCsv(fs.readFileSync(csvPath, 'utf8')) : [];
  const obs = ades.observations
    .map((o) => ({ ...o, jdFromTime: isoToJd(o.obsTime) }))
    .sort((x, y) => x.jdFromTime - y.jdFromTime);
  const used = new Set();
  const out = obs.map((o) => {
    let match = null;
    for (let i = 0; i < rows.length; i += 1) {
      if (used.has(i)) continue;
      if (Math.abs(Number(rows[i].jd) - o.jdFromTime) * 86400 < 1) {
        match = i;
        break;
      }
    }
    let extra = { jd: null, expnum: null, ccd: null, snr: null, resE: null, resN: null };
    if (match !== null) {
      used.add(match);
      const r = rows[match];
      const dRa = (Number(r.ra) - o.ra) * Math.cos((o.dec * Math.PI) / 180) * 3600;
      const dDec = (Number(r.dec) - o.dec) * 3600;
      if (Math.hypot(dRa, dDec) > 1) {
        fail(`${id} ${o.obsTime}: pipeline row and ADES position differ by ${Math.hypot(dRa, dDec).toFixed(2)}"`);
      }
      extra = {
        jd: round(Number(r.jd), 6),
        expnum: num(r.expnum),
        ccd: num(r.ccd),
        snr: round(num(r.snr), 1),
        resE: round(num(r.res_e), 3),
        resN: round(num(r.res_n), 3),
      };
    }
    return { o, extra };
  });
  if (rows.length && used.size !== rows.length) {
    fail(`${id}: ${rows.length - used.size} pipeline rows have no ADES observation at the same time`);
  }
  const nights = assignNights(obs);
  return {
    nights,
    observations: out.map(({ o, extra }) => ({
      obsTime: o.obsTime,
      jd: extra.jd,
      night: o.night,
      ra: o.ra,
      dec: o.dec,
      rmsRA: o.rmsRA,
      rmsDec: o.rmsDec,
      astCat: o.astCat,
      mag: o.mag,
      band: o.band,
      expnum: extra.expnum,
      ccd: extra.ccd,
      snr: extra.snr,
      resE: extra.resE,
      resN: extra.resN,
    })),
  };
}

// ---------------------------------------------------------------------------
// Main

/** The short form of an object listed in catalog.json. */
function catalogEntry(o) {
  return {
    id: o.id,
    observatoryCode: o.observatoryCode,
    instrument: o.instrument,
    proposal: o.proposal,
    dateStart: o.dateStart,
    nObs: o.nObs,
    nNights: o.nNights,
    magMed: o.magMed,
    rmsArcsec: o.rmsArcsec,
    orbit: o.orbit,
    status: { code: o.status.code, label: o.status.label, tone: o.status.tone },
    poster: o.images ? o.images.poster : null,
  };
}

async function statusOnly() {
  const file = (name) => path.join(OUT.data, name);
  const objects = readJson(file('objects.json'));
  const { batches } = readJson(file('catalog.json'));
  const before = readJson(file('summary.json'));
  const snapshot = await refreshStatus(new Map(objects.map((o) => [`${o.id} ${o.observatoryCode}`, o.submissionId])));
  for (const o of objects) {
    const n = (snapshot.results[`${o.id} ${o.observatoryCode}`] || []).length;
    if (n !== o.nObs) fail(`${o.id}: MPC lists ${n} observations from its submission, expected ${o.nObs}`);
  }
  for (const o of objects) {
    o.status = { ...statusFor(`${o.id} ${o.observatoryCode}`, snapshot), checkedUtc: snapshot.checkedUtc };
  }
  const summary = rules.summarize(objects, batches, snapshot, before.candidates);
  const rest = (s) => stableJson({ ...s, status: null, featured: null });
  if (rest(summary) !== rest(before)) fail('Re-checking status changed more than the status');
  fs.writeFileSync(file('summary.json'), stableJson(summary));
  fs.writeFileSync(file('catalog.json'), stableJson({ objects: objects.map(catalogEntry), batches }));
  fs.writeFileSync(file('objects.json'), stableJson(objects));
  fs.writeFileSync(OUT.statusFile, stableJson(snapshot));
  console.log(`MPC status as of ${snapshot.checkedUtc}: ${summary.status.line}.`);
}

async function main() {
  if (process.argv.includes('--status-only')) return statusOnly();
  const refresh = process.argv.includes('--refresh-status');
  const src = loadSources();
  const releaseDir = src.releaseDir;

  // The one object list.
  const table = parseCsv(
    fs.readFileSync(path.join(releaseDir, 'tables/mpc_accepted_minor_planets.csv'), 'utf8')
  );
  const allBatches = readBatches(releaseDir);
  const batches = allBatches.filter((b) => b.accepted && b.faults === 0);
  const batchBySubmission = new Map(batches.map((b) => [b.submissionId, b]));
  const rows = table.filter((r) => batchBySubmission.has(r.mpc_submission_id));
  const skipped = table.length - rows.length;
  if (skipped) console.warn(`Skipping ${skipped} rows whose MPC batch is not accepted with 0 faults`);
  if (new Set(rows.map((r) => r.id)).size !== rows.length) fail('Duplicate ids in the release table');

  const { extras, batchFiles } = readSubmissionExtras(src.submissionDirs);

  // Refuse to shrink: every object published before must still be present.
  const prevCatalog = path.join(OUT.data, 'catalog.json');
  if (fs.existsSync(prevCatalog)) {
    const before = readJson(prevCatalog).objects.map((o) => o.id);
    const now = new Set(rows.map((r) => r.id));
    const lost = before.filter((id) => !now.has(id));
    if (lost.length) fail(`Refusing to drop published objects: ${lost.join(', ')}`);
  }

  // MPC status snapshot.
  const keys = rows.map((r) => `${r.id} ${r.observatory}`);
  let snapshot = fs.existsSync(OUT.statusFile) ? readJson(OUT.statusFile) : null;
  if (refresh) {
    snapshot = await refreshStatus(new Map(rows.map((r) => [`${r.id} ${r.observatory}`, r.mpc_submission_id])));
    console.log(`MPC WAMO checked ${keys.length} tracklets at ${snapshot.checkedUtc}`);
  }
  if (!snapshot) fail('No MPC status snapshot yet: run with --refresh-status');
  const missingStatus = keys.filter((k) => !(k in snapshot.results));
  if (missingStatus.length) {
    console.warn(`No MPC status recorded for ${missingStatus.join(', ')}; shown as unknown. Run --refresh-status.`);
  }

  // Staging area: everything is written here, then swapped into place.
  fs.rmSync(STAGING, { recursive: true, force: true });
  const stage = {
    data: path.join(STAGING, 'data'),
    ades: path.join(STAGING, 'ades'),
    batches: path.join(STAGING, 'ades/batches'),
    images: path.join(STAGING, 'images'),
  };
  for (const d of Object.values(stage)) fs.mkdirSync(d, { recursive: true });

  // Images: reuse outputs whose montage has not changed.
  const prevManifest = fs.existsSync(OUT.imageManifest) ? readJson(OUT.imageManifest) : {};
  const manifest = {};
  const imageTasks = [];
  for (const r of rows) {
    const ex = extras.get(r.id);
    if (!ex || !fs.existsSync(ex.montage)) continue;
    const srcSha = sha256(fs.readFileSync(ex.montage));
    const files = ['sheet', 'blink', 'poster'].map((k) => `${r.id}-${k}.webp`);
    const prev = prevManifest[r.id];
    if (prev && prev.sourceSha256 === srcSha && files.every((f) => fs.existsSync(path.join(OUT.images, f)))) {
      for (const f of files) fs.copyFileSync(path.join(OUT.images, f), path.join(stage.images, f));
      manifest[r.id] = prev;
    } else {
      imageTasks.push({
        id: r.id,
        src: ex.montage,
        sha: srcSha,
        sheet: path.join(stage.images, files[0]),
        blink: path.join(stage.images, files[1]),
        poster: path.join(stage.images, files[2]),
      });
    }
  }
  const built = buildImages(imageTasks.map(({ sha, ...t }) => t));
  for (const t of imageTasks) manifest[t.id] = { sourceSha256: t.sha, ...built[t.id] };
  if (imageTasks.length) console.log(`Rendered images for ${imageTasks.length} objects`);

  // Submitted batch files, found by their SHA-256.
  const fileBySha = new Map();
  const candidates = [
    ...batchFiles,
    ...(src.extraBatchFiles || []),
    ...fs.readdirSync(path.join(releaseDir, 'mpc/ades_xml')).map((f) => path.join(releaseDir, 'mpc/ades_xml', f)),
  ];
  for (const f of candidates) if (fs.existsSync(f)) fileBySha.set(sha256(fs.readFileSync(f)), f);

  const batchOut = batches.map((b) => {
    const file = fileBySha.get(b.sha256);
    if (!file) fail(`Submitted file for batch ${b.batchKey} (SHA-256 ${b.sha256}) not found in sources`);
    const text = fs.readFileSync(file, 'utf8');
    const withheld = PRIVATE_MARKERS.test(text);
    if (!withheld) fs.writeFileSync(path.join(stage.batches, `${b.batchKey}.xml`), text);
    else console.warn(`Not serving batch ${b.batchKey}: the submitted file contains a private note`);
    return { ...b, href: withheld ? null : `/astronomy/ades/batches/${b.batchKey}.xml`, withheld };
  });

  // Objects.
  const objects = rows.map((r) => {
    const id = r.id;
    const batch = batchBySubmission.get(r.mpc_submission_id);
    const xmlPath = path.join(releaseDir, 'mpc/ades_xml', `${id}.xml`);
    if (!fs.existsSync(xmlPath)) fail(`${id}: no ADES file in the release`);
    const xmlBuf = fs.readFileSync(xmlPath);
    const xmlSha = sha256(xmlBuf);
    if (xmlSha !== r.xml_sha256) fail(`${id}: ADES SHA-256 ${xmlSha} does not match the release table`);
    const xmlText = xmlBuf.toString('utf8');
    const ades = parseAdes(xmlText);
    for (const o of ades.observations) {
      if (o.trkSub !== id) fail(`${id}: ADES trkSub ${o.trkSub}`);
      if (o.stn !== r.observatory) fail(`${id}: ADES stn ${o.stn} vs table ${r.observatory}`);
    }
    const withheld = PRIVATE_MARKERS.test(xmlText);
    if (!withheld) fs.writeFileSync(path.join(stage.ades, `${id}.xml`), xmlBuf);
    else console.warn(`Not serving ${id}.xml: the submitted file contains a private note`);

    const ex = extras.get(id);
    const { observations, nights } = buildObservations(id, ades, ex && ex.csv);
    const nObs = num(r.n_obs);
    if (observations.length !== nObs) fail(`${id}: ${observations.length} ADES observations, table says ${nObs}`);
    if (nights !== num(r.n_nights)) fail(`${id}: ${nights} nights from times, table says ${r.n_nights}`);
    const firstJd = isoToJd(observations[0].obsTime);
    const lastJd = isoToJd(observations[observations.length - 1].obsTime);
    const arcDays = round(lastJd - firstJd, 2);
    const tableArc = num(r.arc_days);
    if (tableArc !== null && Math.abs(tableArc - arcDays) > 0.011) {
      fail(`${id}: arc ${arcDays} d from times, table says ${tableArc} d`);
    }

    const a = num(r.a_au);
    const e = num(r.e);
    const q = num(r.q_au);
    const orbit =
      a !== null && e !== null && q !== null
        ? (() => {
            const cls = rules.orbitClass(a, e, q);
            // Stored as published in the release table; rounded only for display.
            return {
              a,
              e,
              q,
              Q: round(a * (1 + e), 3),
              arcDays,
              classKey: cls.key,
              classLabel: cls.label,
            };
          })()
        : null;

    const status = statusFor(`${id} ${r.observatory}`, snapshot);
    const img = manifest[id];
    const images = img
      ? {
          frames: img.frames,
          sheet: { src: `/images/astronomy/${id}-sheet.webp`, width: img.sheet[0], height: img.sheet[1] },
          blink: { src: `/images/astronomy/${id}-blink.webp`, width: img.blink[0], height: img.blink[1] },
          poster: { src: `/images/astronomy/${id}-poster.webp`, width: img.poster[0], height: img.poster[1] },
        }
      : null;

    return {
      id,
      observatoryCode: r.observatory,
      instrument: rules.instrumentFor(r.observatory).instrument,
      telescope: ades.telescopes.join(' / '),
      observers: ades.observers,
      proposal: r.proposal,
      dateStart: r.date_start,
      dateEnd: r.date_end,
      nObs,
      nNights: nights,
      arcDays,
      magMed: num(r.mag_med),
      rmsArcsec: round(num(r.pix_rms_arcsec), 3),
      snrMed: ex ? ex.snrMed : null,
      minSnr: ex ? ex.minSnr : null,
      maxResArcsec: ex && ex.maxRes !== null ? round(ex.maxRes, 3) : null,
      raMed: num(r.ra_med_deg),
      decMed: num(r.dec_med_deg),
      orbit,
      submissionId: r.mpc_submission_id,
      submittedUtc: batch.submittedUtc,
      batchKey: batch.batchKey,
      status: { ...status, checkedUtc: snapshot.checkedUtc },
      ades: { href: withheld ? null : `/astronomy/ades/${id}.xml`, sha256: xmlSha, bytes: xmlBuf.length, withheld },
      images,
      observations,
    };
  });

  // Batch members and campaign details, derived from the objects.
  for (const b of batchOut) {
    const members = objects.filter((o) => o.batchKey === b.batchKey);
    if (members.length !== b.nObjects) fail(`Batch ${b.batchKey}: ${members.length} objects, receipt says ${b.nObjects}`);
    const nObs = members.reduce((n, o) => n + o.nObs, 0);
    if (nObs !== b.nObs) fail(`Batch ${b.batchKey}: ${nObs} observations, receipt says ${b.nObs}`);
    b.objectIds = members.map((o) => o.id);
    b.proposals = [...new Set(members.map((o) => o.proposal))].sort();
    b.dateStart = members.map((o) => o.dateStart).sort()[0];
    b.dateEnd = members.map((o) => o.dateEnd).sort().slice(-1)[0];
  }

  const candidates2 = readCandidates(src.candidateCatalog);
  const summary = rules.summarize(objects, batchOut, snapshot, candidates2);

  const catalog = { objects: objects.map(catalogEntry), batches: batchOut };

  fs.writeFileSync(path.join(stage.data, 'summary.json'), stableJson(summary));
  fs.writeFileSync(path.join(stage.data, 'catalog.json'), stableJson(catalog));
  fs.writeFileSync(path.join(stage.data, 'objects.json'), stableJson(objects));

  // Swap staged output into place.
  const swaps = [
    [stage.data, OUT.data],
    [stage.ades, OUT.ades],
    [stage.images, OUT.images],
  ];
  for (const [from, to] of swaps) {
    const old = `${to}.old`;
    fs.rmSync(old, { recursive: true, force: true });
    if (fs.existsSync(to)) fs.renameSync(to, old);
    fs.renameSync(from, to);
    fs.rmSync(old, { recursive: true, force: true });
  }
  fs.mkdirSync(path.dirname(OUT.imageManifest), { recursive: true });
  fs.writeFileSync(OUT.imageManifest, stableJson(manifest));
  if (refresh) fs.writeFileSync(OUT.statusFile, stableJson(snapshot));
  fs.rmSync(STAGING, { recursive: true, force: true });

  console.log(
    `Synced ${objects.length} objects, ${summary.totalObservations} observations, ${batchOut.length} MPC batches. ` +
      `MPC status as of ${snapshot.checkedUtc}: ${summary.status.line}.`
  );
}

main().catch((err) => {
  console.error(`sync-astronomy failed: ${err.message}`);
  fs.rmSync(STAGING, { recursive: true, force: true });
  process.exit(1);
});
