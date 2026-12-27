#!/usr/bin/env node
// Builds each /play project from a known commit of its source repo and records the
// built commit plus its build log in app/src/lib/content/project-updates/<slug>.json.
//
// The app goes to /play/<slug>/app/ unchanged. /play/<slug>/ is a small site page:
// a bar with the way back to the project and any notes, and the app in a frame
// below it. The bar takes its own space, so it never covers the app's controls.
//
//   node scripts/sync-play-builds.mjs              # every project in play-builds.json
//   node scripts/sync-play-builds.mjs tenfold      # just one
//
// The manifest (scripts/play-builds.json) is the one place that says where a
// build comes from and which ref to build. Change `ref` and re-run to update.

import { execFileSync, execSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const websiteRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(readFileSync(join(websiteRoot, 'scripts', 'play-builds.json'), 'utf8'));
const playRoot = join(websiteRoot, 'app', 'public', 'play');
const recordRoot = join(websiteRoot, 'app', 'src', 'lib', 'content', 'project-updates');

/** Paths whose history is the app itself; docs and process commits stay out of the log. */
const appPaths = ['src', 'public', 'index.html'];
const logLength = 8;

const requested = process.argv.slice(2);
const unknown = requested.filter((slug) => !manifest.some((entry) => entry.slug === slug));
if (unknown.length > 0) {
  console.error(`Unknown play project: ${unknown.join(', ')}`);
  process.exit(1);
}


function sync(entry) {
  const repo = entry.repo.replace(/^~(?=\/)/, homedir());
  const work = mkdtempSync(join(tmpdir(), `play-${entry.slug}-`));
  try {
    console.log(`\n[${entry.slug}] cloning ${entry.repo} at ${entry.ref}`);
    git(work, 'init', '-q');
    git(work, 'fetch', '-q', repo, entry.ref);
    git(work, '-c', 'advice.detachedHead=false', 'checkout', '-q', 'FETCH_HEAD');
    const commit = git(work, 'rev-parse', 'HEAD');

    console.log(`[${entry.slug}] building ${commit.slice(0, 7)}`);
    execSync(`${entry.install ?? 'npm ci --no-audit --no-fund'} && ${entry.build}`, { cwd: work, stdio: 'inherit' });

    const target = join(playRoot, entry.slug);
    const appDir = join(target, 'app');
    rmSync(target, { recursive: true, force: true });
    cpSync(join(work, 'dist'), appDir, { recursive: true });
    for (const file of entry.exclude ?? []) rmSync(join(appDir, file), { force: true });
    const appIndex = join(appDir, 'index.html');
    const appHtml = readFileSync(appIndex, 'utf8');
    writeFileSync(appIndex, appHtml.replace(/<head>/i, `<head>\n<script>${openInFrame}</script>`));
    writeFileSync(join(target, 'index.html'), framePage(entry, appTitle(appHtml, entry.slug)));

    const record = {
      commit,
      ...(entry.note && { note: entry.note }),
      updates: buildLog(work, commit),
    };
    writeFileSync(join(recordRoot, `${entry.slug}.json`), `${JSON.stringify(record, null, 2)}\n`);
    console.log(`[${entry.slug}] wrote app/public/play/${entry.slug}/ and project-updates/${entry.slug}.json`);
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

function git(cwd, ...args) {
  return execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
}

function buildLog(work, commit) {
  const raw = git(
    work,
    'log',
    '--first-parent',
    `--max-count=${logLength}`,
    '--format=%h%x1f%cs%x1f%s%x1f%b%x1e',
    commit,
    '--',
    ...appPaths
  );
  return raw
    .split('\x1e')
    .map((record) => record.trim())
    .filter(Boolean)
    .map((record) => {
      const [hash, date, subject, body] = record.split('\x1f');
      const summary = firstParagraph(body ?? '');
      return { date, title: cleanSubject(subject), ...(summary && { summary }), commit: hash };
    });
}

function cleanSubject(subject) {
  const text = subject
    .replace(/^\w+(\([^)]*\))?!?:\s+/, '') // conventional-commit prefix
    .replace(/\s+\(#\d+\)$/, '') // squash-merge PR number
    .replace(/\.$/, '');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function firstParagraph(body) {
  const lines = body
    .split('\n')
    .filter((line) => !/^[\w-]+-by:/i.test(line.trim())); // commit trailers
  const paragraph = lines.join('\n').trim().split(/\n\s*\n/)[0] ?? '';
  return paragraph
    .replace(/\s*\n\s*/g, ' ')
    .replace(/\s*See [\w./-]+\.md( and [\w./-]+\.md)?\.$/, '') // points at files in the repo, not on this page
    .trim();
}

function appTitle(html, slug) {
  return html.match(/<title>([^<]*)<\/title>/)?.[1].trim() || slug;
}

// The frame page owns the address bar: it hands its query and hash to the app,
// and an app address opened on its own (a link copied from inside the app)
// goes back through the frame page with the same query and hash.
const openInFrame =
  "if(window.top===window)location.replace('../'+location.search+location.hash)";

function framePage(entry, title) {
  return `<!doctype html>
<!-- Generated by scripts/sync-play-builds.mjs. Edit the script, not this file. -->
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="noindex" />
<title>${title}</title>
<link rel="icon" type="image/svg+xml" href="/favicon.svg" />
<style>
html,body{height:100%;margin:0;background:#0a0a0a}
body{display:flex;flex-direction:column;font:13px/1.3 system-ui,sans-serif;color:#a0a0a0}
nav{flex:none;display:flex;align-items:center;gap:16px;min-height:40px;padding:0 12px;border-bottom:1px solid #2a2a2a;overflow:hidden;white-space:nowrap}
a{color:#c9a962;text-decoration:none}
a:hover,a:focus-visible{color:#fff}
.note{display:none;overflow:hidden;text-overflow:ellipsis}
@media (max-width:820px),(pointer:coarse){.note{display:inline}}
.webgl{flex:1;display:flex;align-items:center;justify-content:center;margin:0;padding:24px;color:#e8e8e8;font-size:16px;text-align:center}
.webgl[hidden]{display:none}
iframe{flex:1;width:100%;border:0;display:block}
</style>
</head>
<body>
<nav aria-label="Site"><a href="/projects/${entry.slug}/">&larr; Back to the project</a>${entry.note ? `<span class="note">${entry.note}</span>` : ''}</nav>
${entry.needsWebGL ? '<p class="webgl" role="alert" hidden>This needs WebGL. Turn on hardware acceleration in your browser settings, or open it on another computer.</p>\n' : ''}<iframe src="app/" title="${title}" allow="fullscreen; autoplay"></iframe>
<script>
var frame=document.querySelector('iframe');
if(location.search||location.hash)frame.src='app/'+location.search+location.hash;${entry.designInHash ? `
window.addEventListener('hashchange',function(){location.reload()});` : ''}
frame.addEventListener('load',function(){frame.contentWindow.focus()});${entry.needsWebGL ? `
(function(){var c=document.createElement('canvas'),ok=false;try{ok=!!(c.getContext('webgl2')||c.getContext('webgl'))}catch(e){}
if(!ok){document.querySelector('.webgl').hidden=false;frame.remove()}})();` : ''}
</script>
</body>
</html>
`;
}

for (const entry of manifest) {
  if (requested.length === 0 || requested.includes(entry.slug)) sync(entry);
}
