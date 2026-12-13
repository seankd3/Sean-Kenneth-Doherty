#!/usr/bin/env node
/**
 * Checks the SEO properties of a static export (default: app/out).
 *
 * Every page Next exported must have:
 *   - a title of 60 characters or less that names the brand at most once
 *   - a meta description of 160 characters or less
 *   - exactly one canonical with a trailing slash (the 404 page has none)
 *   - og:url equal to the canonical, and og:title/description equal to the page's
 *   - an og:image that exists in the export at 1200x630
 *   - twitter:title/description/image equal to the og values
 *   - JSON-LD that parses, whose {"@id"} references resolve on the page,
 *     and whose site URLs are canonical (trailing slash or a file)
 * The sitemap must list exactly the indexable pages, each self-canonical.
 *
 * Usage: node scripts/check-seo.mjs [outDir]
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const outDir = path.resolve(process.argv[2] || 'out');
const SITE = 'https://seankennethdoherty.com';
const BRAND = 'Sean Kenneth Doherty';
const require = createRequire(path.join(outDir, '..', 'package.json'));
const sharp = require('sharp');

const failures = [];
const fail = (page, msg) => failures.push(`${page}: ${msg}`);

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : [p];
  });
}

const decode = (s) =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');

function tags(html, name) {
  return [...html.matchAll(new RegExp(`<${name}\\b([^>]*)>`, 'gi'))].map((m) => {
    const attrs = {};
    for (const a of m[1].matchAll(/([\w:-]+)="([^"]*)"/g)) attrs[a[1].toLowerCase()] = decode(a[2]);
    return attrs;
  });
}

function head(html) {
  const metas = tags(html, 'meta');
  const meta = (key) =>
    metas.filter((m) => m.name === key || m.property === key).map((m) => m.content);
  return {
    titles: [...html.matchAll(/<title>([^<]*)<\/title>/g)].map((m) => decode(m[1])),
    canonicals: tags(html, 'link').filter((l) => l.rel === 'canonical').map((l) => l.href),
    meta,
    jsonLd: [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(
      (m) => m[1],
    ),
  };
}

/** URL path for an exported file: out/a/b/index.html -> /a/b/ */
const routeOf = (file) => {
  const rel = '/' + path.relative(outDir, file).split(path.sep).join('/');
  return rel.endsWith('/index.html') ? rel.slice(0, -'index.html'.length) : rel;
};

const isCanonicalSiteUrl = (u) => {
  const p = new URL(u).pathname;
  return p.endsWith('/') || /\.[a-z0-9]+$/i.test(p);
};

const imageSizes = new Map();
async function imageSize(url) {
  if (!imageSizes.has(url)) {
    const file = path.join(outDir, decodeURIComponent(new URL(url).pathname));
    imageSizes.set(
      url,
      fs.existsSync(file)
        ? sharp(file).metadata().then((m) => `${m.width}x${m.height} ${m.format}`)
        : Promise.resolve(null),
    );
  }
  return imageSizes.get(url);
}

function checkJsonLd(page, blocks) {
  const ids = new Set();
  const refs = [];
  const visit = (node) => {
    if (Array.isArray(node)) return node.forEach(visit);
    if (!node || typeof node !== 'object') {
      if (typeof node === 'string' && node.startsWith(SITE) && !isCanonicalSiteUrl(node.split('#')[0]))
        fail(page, `JSON-LD URL is not canonical: ${node}`);
      return;
    }
    const keys = Object.keys(node);
    if (keys.length === 1 && keys[0] === '@id') refs.push(node['@id']);
    else if (node['@id']) ids.add(node['@id']);
    Object.values(node).forEach(visit);
  };
  for (const raw of blocks) {
    try {
      visit(JSON.parse(raw));
    } catch (e) {
      fail(page, `JSON-LD does not parse: ${e.message}`);
    }
  }
  for (const r of refs) if (!ids.has(r)) fail(page, `JSON-LD reference ${r} has no node on the page`);
}

const pages = walk(outDir)
  .filter((f) => f.endsWith('.html'))
  .map((file) => ({ file, route: routeOf(file), html: fs.readFileSync(file, 'utf8') }))
  // Only pages Next rendered; public/ holds other static HTML (games, client galleries).
  .filter((p) => p.html.includes('/_next/static/'));

const indexable = new Map();
for (const { route, html } of pages) {
  const h = head(html);
  const robots = h.meta('robots').join(',');
  const noindex = /noindex/.test(robots);
  const is404 = route === '/404.html' || route === '/404/';
  const title = h.titles[0] ?? '';
  const [description] = h.meta('description');

  if (h.titles.length !== 1) fail(route, `has ${h.titles.length} <title> tags`);
  if (title.length > 60) fail(route, `title is ${title.length} chars: "${title}"`);
  if (title.split(BRAND).length > 2) fail(route, `title repeats the brand: "${title}"`);
  if (!description) fail(route, 'has no meta description');
  else if (description.length > 160) fail(route, `description is ${description.length} chars`);
  if (!/<h1[\s>]/.test(html)) fail(route, 'has no <h1>');
  checkJsonLd(route, h.jsonLd);

  if (is404) {
    if (!noindex) fail(route, '404 page is indexable');
    continue;
  }

  if (h.canonicals.length !== 1) {
    fail(route, `has ${h.canonicals.length} canonical tags`);
    continue;
  }
  const canonical = h.canonicals[0];
  if (!canonical.startsWith(SITE + '/') || !new URL(canonical).pathname.endsWith('/'))
    fail(route, `canonical is not an absolute trailing-slash URL: ${canonical}`);
  if (!noindex && canonical !== SITE + route) fail(route, `indexable page canonical points elsewhere: ${canonical}`);
  if (!noindex) indexable.set(SITE + route, route);

  const one = (key) => {
    const v = h.meta(key);
    if (v.length !== 1) fail(route, `has ${v.length} ${key} tags`);
    return v[0];
  };
  if (one('og:url') !== canonical) fail(route, `og:url ${h.meta('og:url')} != canonical ${canonical}`);
  if (one('og:title') !== title) fail(route, 'og:title differs from <title>');
  if (one('og:description') !== description) fail(route, 'og:description differs from meta description');
  for (const key of ['og:site_name', 'og:locale', 'og:type']) one(key);
  const ogImage = one('og:image');
  if (one('twitter:card') !== 'summary_large_image') fail(route, 'twitter:card is not summary_large_image');
  for (const k of ['title', 'description', 'image'])
    if (h.meta(`twitter:${k}`)[0] !== h.meta(`og:${k}`)[0]) fail(route, `twitter:${k} differs from og:${k}`);
  if (ogImage) {
    if (one('og:image:width') !== '1200' || one('og:image:height') !== '630')
      fail(route, 'og:image does not declare 1200x630');
    const size = await imageSize(ogImage);
    if (size !== '1200x630 jpeg') fail(route, `og:image ${ogImage} is ${size ?? 'missing'}`);
  }
}

// Sitemap: exactly the indexable pages, each self-canonical, with real dates.
const sitemapFile = path.join(outDir, 'sitemap.xml');
const sitemap = fs.existsSync(sitemapFile) ? fs.readFileSync(sitemapFile, 'utf8') : '';
if (!sitemap) fail('/sitemap.xml', 'missing');
const entries = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => ({
  loc: m[1].match(/<loc>(.*?)<\/loc>/)?.[1],
  lastmod: m[1].match(/<lastmod>(.*?)<\/lastmod>/)?.[1],
}));
const listed = new Set(entries.map((e) => e.loc));
for (const { loc, lastmod } of entries) {
  if (!indexable.has(loc)) fail('/sitemap.xml', `${loc} is not an indexable, self-canonical exported page`);
  if (lastmod && !(Date.parse(lastmod) <= Date.now())) fail('/sitemap.xml', `${loc} has bad lastmod ${lastmod}`);
}
for (const loc of indexable.keys()) if (!listed.has(loc)) fail('/sitemap.xml', `missing indexable page ${loc}`);
const lastmods = entries.map((e) => e.lastmod).filter(Boolean);
if (lastmods.length > 1 && new Set(lastmods).size === 1)
  fail('/sitemap.xml', 'every lastmod is identical (build time, not content time)');

// Redirect targets must be canonical, or they add a hop.
const redirects = path.join(outDir, '_redirects');
if (fs.existsSync(redirects))
  for (const line of fs.readFileSync(redirects, 'utf8').split('\n')) {
    const [, to] = line.trim().split(/\s+/);
    if (to?.startsWith('/') && !isCanonicalSiteUrl(SITE + to)) fail('/_redirects', `target ${to} is not canonical`);
  }

for (const f of ['favicon.ico', 'llms.txt', 'manifest.webmanifest', 'robots.txt'])
  if (!fs.existsSync(path.join(outDir, f))) fail(`/${f}`, 'missing');

const byRule = new Map();
for (const f of failures) {
  const rule = f.replace(/^[^:]*: /, '').replace(/\d+ chars.*|".*"|https?:\S+|\/\S+/g, '…');
  byRule.set(rule, (byRule.get(rule) ?? 0) + 1);
}
console.log(`SEO check: ${pages.length} pages, ${entries.length} sitemap URLs, ${failures.length} failures`);
if (failures.length) {
  console.log('\nBy rule:');
  for (const [rule, n] of [...byRule].sort((a, b) => b[1] - a[1])) console.log(`  ${String(n).padStart(4)}  ${rule}`);
  console.log('\nDetails:');
  for (const f of failures) console.log(`  ${f}`);
  process.exit(1);
}
