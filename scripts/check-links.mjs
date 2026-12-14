#!/usr/bin/env node
// Checks:
//  1. Every link on the built project pages and /play builds, the way a visitor
//     would reach them: external links with an anonymous request (so a private
//     or renamed GitHub repo fails), internal links against the files in the
//     export (a link that only reaches a redirect fails too).
//  2. Every local <img src> and <img srcset> target across the entire static
//     export exists in out/.
//
// Exits 1 on any dead link or missing image.
//
//   cd app && npm run build && npm run check:links

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const outDir = resolve(process.argv[2] ?? 'out');
if (!existsSync(join(outDir, 'projects', 'index.html'))) {
  console.error(`No built site at ${outDir}. Run npm run build first.`);
  process.exit(1);
}

const pages = [
  ...htmlFiles(join(outDir, 'projects')),
  ...readdirSync(join(outDir, 'play')).map((slug) => join(outDir, 'play', slug, 'index.html')),
];

/** href -> pages that use it */
const links = new Map();
for (const page of pages) {
  const html = readFileSync(page, 'utf8');
  const pageUrl = `https://site.invalid${page.slice(outDir.length).replace(/index\.html$/, '')}`;
  for (const [, href] of html.matchAll(/<(?:a|iframe)\b[^>]*\b(?:href|src)="([^"#]+)/g)) {
    const url = new URL(href.replaceAll('&amp;', '&'), pageUrl);
    const key = url.host === 'site.invalid' ? url.pathname : url.href;
    if (!links.has(key)) links.set(key, new Set());
    links.get(key).add(page.slice(outDir.length));
  }
}

/** Local <img src> and <img srcset> targets across ALL built HTML pages. */
const allPages = htmlFiles(outDir);
const localImages = new Map();
for (const page of allPages) {
  const html = readFileSync(page, 'utf8');
  const pageUrl = `https://site.invalid${page.slice(outDir.length).replace(/index\.html$/, '')}`;
  const relPage = page.slice(outDir.length);

  for (const [tag] of html.matchAll(/<img\b[^>]*>/gi)) {
    const srcMatch = tag.match(/\s+src="([^"]+)"/i);
    if (srcMatch) recordLocalImage(srcMatch[1], pageUrl, relPage);

    const srcSetMatch = tag.match(/\s+srcset="([^"]+)"/i);
    if (srcSetMatch) {
      for (const candidate of srcSetMatch[1].split(',')) {
        const candidateUrl = candidate.trim().split(/\s+/)[0];
        if (candidateUrl) recordLocalImage(candidateUrl, pageUrl, relPage);
      }
    }
  }
}

const results = await Promise.all(
  [...links.keys()].map(async (href) => ({ href, problem: await check(href) })),
);
const failures = results.filter((result) => result.problem);

const missingImages = [];
for (const [pathname, usedOn] of localImages.entries()) {
  if (!servedExactFile(pathname)) {
    missingImages.push({ pathname, usedOn: [...usedOn] });
  }
}

for (const { href, problem } of results) console.log(`${problem ? 'FAIL' : 'ok  '} ${href}${problem ? `  (${problem})` : ''}`);

let failed = false;
if (failures.length > 0) {
  failed = true;
  console.error(`\n${failures.length} dead link(s):`);
  for (const { href, problem } of failures) {
    console.error(`  ${href}: ${problem}\n    on ${[...links.get(href)].join(', ')}`);
  }
}
if (missingImages.length > 0) {
  failed = true;
  console.error(`\n${missingImages.length} broken local image reference(s):`);
  for (const { pathname, usedOn } of missingImages) {
    console.error(`  ${pathname}: not in the export\n    on ${usedOn.join(', ')}`);
  }
}
if (failed) process.exit(1);

console.log(
  `\nAll ${results.length} links on ${pages.length} pages and ${localImages.size} local image targets across ${allPages.length} pages work.`,
);

function recordLocalImage(rawUrl, pageUrl, relPage) {
  const cleaned = rawUrl.replaceAll('&amp;', '&').trim();
  if (!cleaned || cleaned.startsWith('data:')) return;
  let url;
  try {
    url = new URL(cleaned, pageUrl);
  } catch {
    return;
  }
  if (url.host !== 'site.invalid') return;
  if (!localImages.has(url.pathname)) localImages.set(url.pathname, new Set());
  localImages.get(url.pathname).add(relPage);
}

async function check(href) {
  if (href.startsWith('/')) return checkInternal(href);
  if (!/^https?:/.test(href)) return null; // mailto: and the like
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      // GET, not HEAD: GitHub and some CDNs answer HEAD differently.
      const response = await fetch(href, {
        redirect: 'follow',
        headers: { 'user-agent': 'site-link-check' },
        signal: AbortSignal.timeout(20_000),
      });
      await response.body?.cancel();
      if (response.ok) return null;
      if (response.status !== 429 && response.status < 500) return `HTTP ${response.status}`;
    } catch (error) {
      if (attempt === 2) return error.cause?.code ?? error.message;
    }
    await new Promise((done) => setTimeout(done, 2000 * (attempt + 1)));
  }
  return 'no answer after 3 tries';
}

/** A link on our own pages must reach a page in the export, not a redirect or a 404. */
function checkInternal(pathname) {
  return servedFile(pathname) ? null : 'not in the export';
}

function servedExactFile(pathname) {
  const filePath = join(outDir, decodeURIComponent(pathname));
  return existsSync(filePath) && statSync(filePath).isFile();
}

function servedFile(pathname) {
  const path = join(outDir, decodeURIComponent(pathname));
  if (existsSync(path) && statSync(path).isFile()) return true;
  return existsSync(join(path, 'index.html')) || existsSync(`${path}.html`);
}

function htmlFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return htmlFiles(path);
    return entry.name.endsWith('.html') ? [path] : [];
  });
}
