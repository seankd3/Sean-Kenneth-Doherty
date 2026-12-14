#!/usr/bin/env node
/**
 * Fast build/deploy guard verifying:
 *  1. Generated gallery WebPs in app/public/images/galleries/ match
 *     app/src/lib/gallery-manifest.json with zero missing, empty, or stale files.
 *  2. Static PhotoSource images in app/src/lib/static-photos.json (home hero &
 *     project cards) exist on disk and match their declared natural dimensions.
 *
 * Keeps `tsc` and `lint` working on machines without Photos/, while failing
 * loudly before `next build` or deploy if any image asset is missing or drifted.
 */

import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(PROJECT_ROOT, 'app', 'public');
const GALLERIES_DIR = path.join(PUBLIC_DIR, 'images', 'galleries');
const MANIFEST_FILE = path.join(PROJECT_ROOT, 'app', 'src', 'lib', 'gallery-manifest.json');
const STATIC_PHOTOS_FILE = path.join(PROJECT_ROOT, 'app', 'src', 'lib', 'static-photos.json');

const require = createRequire(path.join(PROJECT_ROOT, 'app', 'package.json'));
const sharp = require('sharp');

function webPathToDiskPath(webPath) {
  return path.join(PUBLIC_DIR, webPath.replace(/^\//, ''));
}

function checkGalleryManifest() {
  if (!fs.existsSync(MANIFEST_FILE)) {
    console.error(`❌ Gallery manifest missing: ${path.relative(PROJECT_ROOT, MANIFEST_FILE)}`);
    console.error('Run `cd app && npm run build-gallery` to generate it.');
    process.exit(1);
  }

  let manifest;
  try {
    manifest = JSON.parse(fs.readFileSync(MANIFEST_FILE, 'utf8'));
  } catch (err) {
    console.error(`❌ Failed to parse ${path.relative(PROJECT_ROOT, MANIFEST_FILE)}: ${err.message}`);
    process.exit(1);
  }

  const referenced = new Set();
  const categories = manifest?.categories;
  if (!categories || typeof categories !== 'object') {
    console.error('❌ Invalid gallery-manifest.json: missing top-level "categories" object.');
    process.exit(1);
  }

  for (const cat of Object.values(categories)) {
    for (const album of cat.albums ?? []) {
      for (const photo of album.photos ?? []) {
        if (!photo.id || !photo.hash || !Array.isArray(photo.widths) || photo.widths.length === 0) {
          console.error(`❌ Invalid photo entry in ${album.id}: ${JSON.stringify(photo)}`);
          process.exit(1);
        }
        for (const width of photo.widths) {
          const webPath = `${album.path}/${photo.id}-${photo.hash}-${width}w.webp`;
          referenced.add(webPathToDiskPath(webPath));
        }
      }
    }
  }

  if (referenced.size === 0) {
    console.error('❌ No gallery image variants found in gallery-manifest.json.');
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
    console.error('❌ Generated gallery files are out of sync with app/src/lib/gallery-manifest.json:');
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

  return referenced.size;
}

async function checkStaticPhotos() {
  if (!fs.existsSync(STATIC_PHOTOS_FILE)) {
    console.error(`❌ Static photo manifest missing: ${path.relative(PROJECT_ROOT, STATIC_PHOTOS_FILE)}`);
    process.exit(1);
  }

  const staticPhotos = JSON.parse(fs.readFileSync(STATIC_PHOTOS_FILE, 'utf8'));
  const entries = [
    ['homeHero', staticPhotos.homeHero],
    ...Object.entries(staticPhotos.projects ?? {}).map(([slug, photo]) => [`projects.${slug}`, photo]),
  ];

  const problems = [];
  const checkedPaths = new Set();

  for (const [label, photo] of entries) {
    if (!photo?.src) {
      problems.push(`${label}: missing src`);
      continue;
    }

    const primaryPath = webPathToDiskPath(photo.src);
    if (!fs.existsSync(primaryPath) || fs.statSync(primaryPath).size === 0) {
      problems.push(`${label}: missing or empty file ${photo.src}`);
    } else {
      const meta = await sharp(primaryPath).metadata();
      checkedPaths.add(primaryPath);
      if (!photo.width || !photo.height) {
        problems.push(`${label}: missing declared width/height for ${photo.src}`);
      } else {
        if (meta.width !== photo.width) {
          problems.push(`${label}: ${photo.src} declared width=${photo.width} but actual is ${meta.width}`);
        }
        if (meta.height !== photo.height) {
          problems.push(`${label}: ${photo.src} declared height=${photo.height} but actual is ${meta.height}`);
        }
      }
    }

    for (const variant of photo.variants ?? []) {
      const variantPath = webPathToDiskPath(variant.src);
      if (!fs.existsSync(variantPath) || fs.statSync(variantPath).size === 0) {
        problems.push(`${label}: missing or empty variant ${variant.src}`);
        continue;
      }
      const meta = await sharp(variantPath).metadata();
      checkedPaths.add(variantPath);
      if (meta.width !== variant.width) {
        problems.push(`${label}: variant ${variant.src} declared width=${variant.width} but actual is ${meta.width}`);
      }
    }
  }

  if (problems.length > 0) {
    console.error('❌ Static photo manifest check failed:');
    for (const problem of problems) console.error(`   - ${problem}`);
    process.exit(1);
  }

  return { entryCount: entries.length, checkedFiles: checkedPaths.size };
}

const variantCount = checkGalleryManifest();
const { entryCount, checkedFiles } = await checkStaticPhotos();
console.log(
  `Gallery check ok: ${variantCount} generated variant files match manifest; ${entryCount} static photos (${checkedFiles} files) verified.`,
);
