#!/usr/bin/env node
/**
 * Fast build/deploy guard verifying that generated gallery files in
 * app/public/images/galleries/ match app/src/lib/gallery-config-auto.ts.
 *
 * Keeps `tsc` and `lint` working on machines without Photos/, while failing
 * loudly before `next build` or deploy if generated WebPs are missing or stale.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(PROJECT_ROOT, 'app', 'public');
const GALLERIES_DIR = path.join(PUBLIC_DIR, 'images', 'galleries');
const MANIFEST_FILE = path.join(PROJECT_ROOT, 'app', 'src', 'lib', 'gallery-config-auto.ts');

if (!fs.existsSync(MANIFEST_FILE)) {
  console.error(`❌ Gallery manifest missing: ${MANIFEST_FILE}`);
  console.error('Run `cd app && npm run build-gallery` to generate it.');
  process.exit(1);
}

const manifestText = fs.readFileSync(MANIFEST_FILE, 'utf8');
const referenced = new Set();
for (const match of manifestText.matchAll(/'(\/images\/galleries\/[^']+)'/g)) {
  const webPath = match[1];
  // Skip album directory `path` entries (files end in .webp)
  if (!webPath.endsWith('.webp')) continue;
  referenced.add(path.join(PUBLIC_DIR, webPath.replace(/^\//, '')));
}

if (referenced.size === 0) {
  console.error('❌ No gallery image variants found in gallery-config-auto.ts.');
  console.error('Run `cd app && npm run build-gallery` to regenerate.');
  process.exit(1);
}

const missing = [];
const empty = [];
for (const filePath of referenced) {
  if (!fs.existsSync(filePath)) {
    missing.push(filePath);
  } else if (fs.statSync(filePath).size === 0) {
    empty.push(filePath);
  }
}

const stale = [];
function walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name !== '.gitkeep' && !referenced.has(full)) stale.push(full);
  }
}
walk(GALLERIES_DIR);

if (missing.length > 0 || empty.length > 0 || stale.length > 0) {
  console.error('❌ Generated gallery files are out of sync with app/src/lib/gallery-config-auto.ts:');
  if (missing.length > 0) {
    console.error(`   Missing: ${missing.length} of ${referenced.size} files (first: ${path.relative(PROJECT_ROOT, missing[0])})`);
  }
  if (empty.length > 0) {
    console.error(`   Empty:   ${empty.length} file(s) (first: ${path.relative(PROJECT_ROOT, empty[0])})`);
  }
  if (stale.length > 0) {
    console.error(`   Stale:   ${stale.length} unreferenced file(s) (first: ${path.relative(PROJECT_ROOT, stale[0])})`);
  }
  console.error('');
  console.error('Generated gallery WebPs are build artifacts (not tracked in git).');
  console.error('Run `cd app && npm run build-gallery` (or set GALLERY_SOURCE_DIR=/path/to/Photos) and retry.');
  process.exit(1);
}

console.log(`Gallery check ok: ${referenced.size} generated variant files match manifest.`);
