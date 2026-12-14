#!/usr/bin/env node
/**
 * Checks the /astronomy data and the built pages.
 *
 *   node scripts/check-astronomy.js          # data checks + built output in app/out
 *   node scripts/check-astronomy.js --data   # data checks only (no build needed)
 *
 * Exits non-zero when any check fails. Also prints the /astronomy/ page weight.
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const crypto = require('crypto');
const { isDeepStrictEqual } = require('util');
const rules = require('./lib/astronomy-rules');

const ROOT = path.join(__dirname, '..');
const DATA = path.join(ROOT, 'app/src/lib/content/astronomy');
const PUBLIC = path.join(ROOT, 'app/public');
const OUT = path.join(ROOT, 'app/out');
const dataOnly = process.argv.includes('--data');

const results = [];
function check(name, fn) {
  try {
    const problems = fn() || [];
    results.push({ name, problems });
  } catch (err) {
    results.push({ name, problems: [err.message] });
  }
}

const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const sha256 = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
const isoToJd = (iso) => Date.parse(iso) / 86400000 + 2440587.5;

let summary = null;
let catalog = null;
let objects = null;
check('Generated data is present', () => {
  summary = readJson(path.join(DATA, 'summary.json'));
  catalog = readJson(path.join(DATA, 'catalog.json'));
  objects = readJson(path.join(DATA, 'objects.json'));
});

if (objects) {
  check('One object list covers every accepted object', () => {
    const p = [];
    const ids = objects.map((o) => o.id);
    if (new Set(ids).size !== ids.length) p.push('duplicate object ids');
    const fromBatches = catalog.batches.flatMap((b) => b.objectIds);
    const receiptTotal = catalog.batches.reduce((n, b) => n + b.nObjects, 0);
    if (receiptTotal !== ids.length) p.push(`receipts list ${receiptTotal} objects, data has ${ids.length}`);
    if (!isDeepStrictEqual([...fromBatches].sort(), [...ids].sort())) p.push('batch members differ from the object list');
    if (catalog.batches.some((b) => !b.accepted || b.faults !== 0)) p.push('a batch that is not accepted with 0 faults is exported');
    const rowIds = catalog.objects.map((o) => o.id);
    if (!isDeepStrictEqual(rowIds, ids)) p.push('catalog rows differ from the object list');
    return p;
  });

  check('Every count and statistic derives from the object list', () => {
    const derived = rules.summarize(objects, catalog.batches, { checkedUtc: summary.status.checkedUtc }, summary.candidates);
    const p = [];
    for (const key of Object.keys(derived)) {
      if (!isDeepStrictEqual(derived[key], summary[key])) p.push(`summary.${key} does not match the object list`);
    }
    for (const key of Object.keys(summary)) if (!(key in derived)) p.push(`summary.${key} is not derived`);
    return p;
  });

  check('Every observation time agrees with its JD and its date range', () => {
    const p = [];
    for (const o of objects) {
      if (o.observations.length !== o.nObs) p.push(`${o.id}: ${o.observations.length} observations, nObs ${o.nObs}`);
      for (const ob of o.observations) {
        if (ob.jd !== null && Math.abs(isoToJd(ob.obsTime) - ob.jd) * 86400 > 1) {
          p.push(`${o.id} ${ob.obsTime}: JD ${ob.jd} is ${((isoToJd(ob.obsTime) - ob.jd) * 24).toFixed(2)} h away`);
        }
        const day = ob.obsTime.slice(0, 10);
        if (day < o.dateStart || day > o.dateEnd) p.push(`${o.id} ${ob.obsTime}: outside ${o.dateStart}..${o.dateEnd}`);
      }
      const nights = new Set(o.observations.map((ob) => ob.night)).size;
      if (nights !== o.nNights) p.push(`${o.id}: ${nights} nights in observations, nNights ${o.nNights}`);
    }
    return p;
  });

  check('Every orbit class agrees with its elements', () => {
    const p = [];
    for (const o of objects) {
      if (!o.orbit) continue;
      const cls = rules.orbitClass(o.orbit.a, o.orbit.e, o.orbit.q);
      if (cls.key !== o.orbit.classKey || cls.label !== o.orbit.classLabel) {
        p.push(`${o.id}: shown as ${o.orbit.classLabel}, elements say ${cls.label}`);
      }
    }
    return p;
  });

  check('Published positions equal the served ADES files', () => {
    const p = [];
    const tag = (block, name) => {
      const m = block.match(new RegExp(`<${name}>([^<]*)</${name}>`));
      return m ? m[1].trim() : null;
    };
    const numOrNull = (v) => (v === null || v === '' ? null : Number(v));
    for (const o of objects) {
      if (!o.ades.href) continue;
      const xml = fs.readFileSync(path.join(PUBLIC, o.ades.href), 'utf8');
      const served = (xml.match(/<optical>[\s\S]*?<\/optical>/g) || [])
        .map((b) => ({
          obsTime: tag(b, 'obsTime'),
          ra: numOrNull(tag(b, 'ra')),
          dec: numOrNull(tag(b, 'dec')),
          mag: numOrNull(tag(b, 'mag')),
          band: tag(b, 'band'),
          astCat: tag(b, 'astCat'),
        }))
        .sort((x, y) => Date.parse(x.obsTime) - Date.parse(y.obsTime));
      const shown = o.observations.map(({ obsTime, ra, dec, mag, band, astCat }) => ({ obsTime, ra, dec, mag, band, astCat }));
      if (served.length !== shown.length) {
        p.push(`${o.id}: ${shown.length} positions shown, ${served.length} in ${o.ades.href}`);
        continue;
      }
      served.forEach((sv, i) => {
        if (!isDeepStrictEqual(sv, shown[i])) p.push(`${o.id} position ${i + 1} differs from ${o.ades.href}`);
      });
    }
    return p;
  });

  check('Every MPC status has a label and a check date', () => {
    const p = [];
    for (const o of objects) {
      if (!o.status.label || !o.status.checkedUtc) p.push(`${o.id}: status without label or date`);
      if (/^\(?[A-Z]\)?$/.test(o.status.label)) p.push(`${o.id}: raw status code "${o.status.label}"`);
    }
    return p;
  });

  check('Served ADES files match their published SHA-256 and hold no private text', () => {
    const p = [];
    const marker = /\bprivate\b|\bdraft\b|\/home\/|\/mnt\//i;
    const served = [
      ...objects.map((o) => o.ades),
      ...catalog.batches.map((b) => ({ href: b.href, sha256: b.sha256 })),
    ];
    for (const f of served) {
      if (!f.href) continue;
      const file = path.join(PUBLIC, f.href);
      if (!fs.existsSync(file)) {
        p.push(`${f.href} is missing`);
        continue;
      }
      const buf = fs.readFileSync(file);
      if (sha256(buf) !== f.sha256) p.push(`${f.href} hash differs from the hash shown`);
    }
    const walk = (dir) =>
      fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
        d.isDirectory() ? walk(path.join(dir, d.name)) : [path.join(dir, d.name)]
      );
    for (const file of walk(path.join(PUBLIC, 'astronomy'))) {
      if (marker.test(fs.readFileSync(file, 'utf8'))) p.push(`${path.relative(PUBLIC, file)} contains private text`);
    }
    return p;
  });
}

// ---------------------------------------------------------------------------
// Built output

function pageWeight() {
  const html = fs.readFileSync(path.join(OUT, 'astronomy/index.html'));
  const scripts = [...html.toString().matchAll(/<script[^>]+src="([^"]+)"/g)].map((m) => m[1]);
  const pageChunks = scripts.filter((s) => /\/app\/astronomy\/page-/.test(s));
  const size = (buf) => ({
    raw: buf.length,
    gzip: zlib.gzipSync(buf, { level: 9 }).length,
    brotli: zlib.brotliCompressSync(buf).length,
  });
  const chunks = pageChunks.map((s) => {
    const buf = fs.readFileSync(path.join(OUT, s.replace(/^.*?\/_next\//, '_next/')));
    return { src: s, ...size(buf), buf };
  });
  const allJs = scripts.reduce((n, s) => {
    const f = path.join(OUT, s.replace(/^.*?\/_next\//, '_next/'));
    return fs.existsSync(f) ? n + fs.statSync(f).size : n;
  }, 0);
  return { html: { ...size(html), buf: html }, chunks, allJsRaw: allJs };
}

if (!dataOnly) {
  const astroDir = path.join(OUT, 'astronomy');
  if (!fs.existsSync(path.join(astroDir, 'index.html'))) {
    results.push({ name: 'Built output exists (run the build first, or pass --data)', problems: ['app/out/astronomy/index.html missing'] });
  } else {
    check('Every accepted object has a page', () => {
      const ids = objects
        ? objects.map((o) => o.id)
        : fs.readdirSync(path.join(PUBLIC, 'astronomy/ades')).filter((f) => f.endsWith('.xml')).map((f) => f.slice(0, -4));
      return ids
        .filter((id) => !fs.existsSync(path.join(astroDir, id, 'index.html')))
        .map((id) => `/astronomy/${id}/ has no page`);
    });

    // Every page that talks about the astronomy work: the section, home, /projects.
    const htmlUnder = (dir) =>
      fs.existsSync(dir)
        ? fs.readdirSync(dir, { recursive: true }).filter((f) => String(f).endsWith('.html')).map((f) => path.join(dir, String(f)))
        : [];
    const htmlFiles = [...htmlUnder(astroDir), path.join(OUT, 'index.html'), ...htmlUnder(path.join(OUT, 'projects'))];

    check('No "discover" wording on astronomy, home or /projects pages (whole page, URLs excluded)', () => {
      const p = [];
      for (const f of htmlFiles) {
        // URLs are external names (the release repo is "astro-discoveries"), not copy.
        const text = fs
          .readFileSync(f, 'utf8')
          .replace(/https?:\/\/[^\s"'<>\\]+/g, '')
          // The /projects slug is a stable ID, not copy.
          .replace(/decam-asteroid-discovery/g, '');
        const hit = text.match(/.{0,40}discover.{0,40}/i);
        if (hit) p.push(`${path.relative(OUT, f)}: "${hit[0]}"`);
      }
      return p;
    });

    check('The summary page carries no observation rows', () => {
      const { html, chunks } = pageWeight();
      const p = [];
      if (/obsTime/.test(html.buf.toString())) p.push('astronomy/index.html contains observation rows');
      for (const c of chunks) if (/obsTime/.test(c.buf.toString())) p.push(`${c.src} contains observation rows`);
      return p;
    });

    const w = pageWeight();
    console.log('\n/astronomy/ weight');
    console.log(`  HTML            ${w.html.raw} B raw, ${w.html.gzip} B gzip, ${w.html.brotli} B brotli`);
    for (const c of w.chunks) {
      console.log(`  page chunk      ${c.raw} B raw, ${c.gzip} B gzip, ${c.brotli} B brotli  (${path.basename(c.src)})`);
    }
    console.log(`  all page JS     ${w.allJsRaw} B raw`);
  }
}

console.log('');
let failed = 0;
for (const r of results) {
  const ok = r.problems.length === 0;
  if (!ok) failed += 1;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${r.name}`);
  for (const pr of r.problems.slice(0, 12)) console.log(`        ${pr}`);
  if (r.problems.length > 12) console.log(`        ... and ${r.problems.length - 12} more`);
}
console.log(`\n${results.length - failed}/${results.length} checks passed`);
process.exit(failed ? 1 : 0);
