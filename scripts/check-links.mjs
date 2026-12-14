#!/usr/bin/env node
// Checks every link on the built project pages and /play builds, the way a
// visitor would reach them: external links with an anonymous request (so a
// private or renamed GitHub repo fails), internal links against the files in
// the export (a link that only reaches a redirect fails too). Exits 1 on any
// dead link.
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

const results = await Promise.all(
  [...links.keys()].map(async (href) => ({ href, problem: await check(href) }))
);
const failures = results.filter((result) => result.problem);

for (const { href, problem } of results) console.log(`${problem ? 'FAIL' : 'ok  '} ${href}${problem ? `  (${problem})` : ''}`);
if (failures.length > 0) {
  console.error(`\n${failures.length} dead link(s):`);
  for (const { href, problem } of failures) {
    console.error(`  ${href}: ${problem}\n    on ${[...links.get(href)].join(', ')}`);
  }
  process.exit(1);
}
console.log(`\nAll ${results.length} links on ${pages.length} pages work.`);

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
