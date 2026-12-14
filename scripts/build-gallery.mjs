#!/usr/bin/env node
/**
 * Deterministic, fail-fast, incremental gallery image pipeline.
 *
 * Reads source photos from Photos/<Category>/<Album>/, encodes stripped sRGB
 * WebP variants at responsive widths with content-hashed filenames into
 * app/public/images/galleries/, prunes stale outputs, and writes the compact
 * JSON manifest at app/src/lib/gallery-manifest.json.
 *
 * Usage:
 *   node scripts/build-gallery.mjs [--clean] [--frozen]
 *   GALLERY_SOURCE_DIR=/path/to/Photos node scripts/build-gallery.mjs
 */

import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, '..');
const GALLERIES_DIR = path.join(PROJECT_ROOT, 'app', 'public', 'images', 'galleries');
const OUTPUT_FILE = path.join(PROJECT_ROOT, 'app', 'src', 'lib', 'gallery-manifest.json');
const CACHE_FILE = path.join(PROJECT_ROOT, '.gallery-cache.json');

// Load sharp from app/node_modules (fail fast — never fall back to copying originals).
const require = createRequire(path.join(PROJECT_ROOT, 'app', 'package.json'));
let sharp;
try {
  sharp = require('sharp');
} catch (err) {
  console.error('❌ Failed to load sharp from app/node_modules. Run `cd app && npm ci` first.');
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
}

// Keep CPU footprint polite on shared desktop machines.
sharp.concurrency(2);

/**
 * Responsive longest-edge tiers. Each tier fits inside maxEdge x maxEdge
 * without enlargement, so landscape photos hit 480..2880w while portrait photos
 * stay proportional (e.g. 320..1920w for 2:3) instead of producing huge 2880x4320 files.
 * Changing any value here changes SETTINGS_HASH, automatically invalidating
 * both the cache and the content-hashed output filenames.
 */
const VARIANT_TIERS = [
  { maxEdge: 480, quality: 78, effort: 2 },
  { maxEdge: 720, quality: 78, effort: 2 },
  { maxEdge: 1080, quality: 82, effort: 2 },
  { maxEdge: 1920, quality: 84, effort: 2 },
  { maxEdge: 2880, quality: 84, effort: 2 },
];
const PHOTO_CONCURRENCY = Math.max(1, Math.min(6, Number(process.env.GALLERY_CONCURRENCY) || 2));
const ENCODE_VERSION = 1;
const CACHE_VERSION = 2;

const SETTINGS_SIGNATURE = JSON.stringify({
  v: ENCODE_VERSION,
  tiers: VARIANT_TIERS,
  colorspace: 'srgb',
  stripMetadata: true,
});
const SETTINGS_HASH = crypto.createHash('sha256').update(SETTINGS_SIGNATURE).digest('hex').slice(0, 12);

const CATEGORIES = {
  Abstract: 'abstract',
  Aerospace: 'aerospace',
  Events: 'events',
  Landscapes: 'landscapes',
  Portraits: 'portraits',
  Weddings: 'weddings',
};

const IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif']);
const naturalCollator = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });

function naturalCompare(a, b) {
  return naturalCollator.compare(a, b) || (a < b ? -1 : a > b ? 1 : 0);
}

function isImage(filename) {
  if (filename.startsWith('.')) return false;
  return IMAGE_EXTENSIONS.has(path.extname(filename).toLowerCase());
}

function toSlug(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function toTitle(name) {
  return name
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (l) => l.toUpperCase())
    .replace(/\s*&\s*/g, ' & ');
}

function formatBytes(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(sizes.length - 1, Math.floor(Math.log(bytes) / Math.log(k)));
  return `${(bytes / k ** i).toFixed(1)} ${sizes[i]}`;
}

function resolvePhotosDir() {
  const searched = [];
  if (process.env.GALLERY_SOURCE_DIR) {
    const envDir = path.resolve(process.env.GALLERY_SOURCE_DIR);
    if (fs.existsSync(envDir) && fs.statSync(envDir).isDirectory()) return envDir;
    console.error(`❌ GALLERY_SOURCE_DIR does not exist or is not a directory: ${envDir}`);
    process.exit(1);
  }

  const localPhotos = path.join(PROJECT_ROOT, 'Photos');
  searched.push(localPhotos);
  if (fs.existsSync(localPhotos) && fs.statSync(localPhotos).isDirectory()) return localPhotos;

  // Support git worktrees by checking the main checkout adjacent to --git-common-dir.
  try {
    const commonDir = execFileSync('git', ['rev-parse', '--git-common-dir'], {
      cwd: PROJECT_ROOT,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    if (commonDir) {
      const siblingPhotos = path.resolve(PROJECT_ROOT, commonDir, '..', 'Photos');
      if (siblingPhotos !== localPhotos) {
        searched.push(siblingPhotos);
        if (fs.existsSync(siblingPhotos) && fs.statSync(siblingPhotos).isDirectory()) {
          return siblingPhotos;
        }
      }
    }
  } catch {
    // Not a git checkout; fall through to clear error below.
  }

  console.error('❌ Photos source directory not found. Searched:');
  for (const p of searched) console.error(`   - ${p}`);
  console.error('Set GALLERY_SOURCE_DIR=/path/to/Photos and re-run.');
  process.exit(1);
}

function sha256Buffer(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function variantHash8(sourceSha256) {
  return crypto
    .createHash('sha256')
    .update(`${sourceSha256}\0${SETTINGS_SIGNATURE}`)
    .digest('hex')
    .slice(0, 8);
}

function variantDiskPath(categoryId, albumId, id, hash, width) {
  return path.join(GALLERIES_DIR, categoryId, albumId, `${id}-${hash}-${width}w.webp`);
}

function loadCache(clean) {
  if (clean || !fs.existsSync(CACHE_FILE)) return { version: CACHE_VERSION, settingsHash: SETTINGS_HASH, entries: {} };
  try {
    const parsed = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8'));
    if (parsed && parsed.version === CACHE_VERSION && parsed.settingsHash === SETTINGS_HASH && parsed.entries) {
      return parsed;
    }
  } catch {
    // Corrupt cache: rebuild cleanly.
  }
  return { version: CACHE_VERSION, settingsHash: SETTINGS_HASH, entries: {} };
}

function saveCache(cache) {
  const tmp = `${CACHE_FILE}.tmp-${process.pid}`;
  fs.writeFileSync(tmp, `${JSON.stringify(cache, null, 2)}\n`);
  fs.renameSync(tmp, CACHE_FILE);
}

function cacheEntryOutputsExist(categoryId, albumId, entry) {
  if (!entry || !entry.id || !entry.hash || !Array.isArray(entry.widths) || entry.widths.length === 0) {
    return false;
  }
  for (const width of entry.widths) {
    const p = variantDiskPath(categoryId, albumId, entry.id, entry.hash, width);
    if (!fs.existsSync(p) || fs.statSync(p).size === 0) return false;
  }
  return true;
}

/**
 * Compute planned resize dimensions for fit: 'inside' without enlargement,
 * skipping tiers that collapse to the same width as an earlier tier.
 */
function planTiers(natW, natH) {
  const planned = [];
  let prevW = 0;
  for (const tier of VARIANT_TIERS) {
    const scale = Math.min(1, tier.maxEdge / Math.max(natW, natH));
    const targetW = Math.max(1, Math.round(natW * scale));
    if (targetW === prevW) continue;
    prevW = targetW;
    planned.push(tier);
  }
  return planned;
}

function safeUnlink(filePath) {
  try {
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  } catch {
    // Ignore cleanup errors for already-removed temp files.
  }
}

async function encodeImage({ srcPath, inputBuf, categoryId, albumId, id, sourceSha256 }) {
  const maxMasterEdge = VARIANT_TIERS[VARIANT_TIERS.length - 1].maxEdge;

  // Decode, auto-orient, ICC-convert to sRGB (without attaching ICC blob), and cap to maxMasterEdge ONCE.
  // All smaller tiers resize from this uncompressed sRGB raw buffer (zero WebP generation loss, ~4x faster).
  const { data: masterRaw, info: masterInfo } = await sharp(inputBuf)
    .rotate()
    .resize(maxMasterEdge, maxMasterEdge, { fit: 'inside', withoutEnlargement: true })
    .withIccProfile('srgb', { attach: false })
    .toColorspace('srgb')
    .raw()
    .toBuffer({ resolveWithObject: true });

  if (!masterInfo.width || !masterInfo.height) {
    throw new Error(`Unable to decode image dimensions for ${srcPath}`);
  }

  const hash = variantHash8(sourceSha256);
  const albumOutDir = path.join(GALLERIES_DIR, categoryId, albumId);
  fs.mkdirSync(albumOutDir, { recursive: true });

  const tiers = planTiers(masterInfo.width, masterInfo.height);
  const settled = await Promise.allSettled(
    tiers.map(async (tier) => {
      const tmpPath = path.join(albumOutDir, `.${id}-${hash}-${tier.maxEdge}.tmp-${process.pid}.webp`);
      let info;
      try {
        const pipeline = sharp(masterRaw, {
          raw: {
            width: masterInfo.width,
            height: masterInfo.height,
            channels: masterInfo.channels,
          },
        });
        if (Math.max(masterInfo.width, masterInfo.height) > tier.maxEdge) {
          pipeline.resize(tier.maxEdge, tier.maxEdge, { fit: 'inside', withoutEnlargement: true });
        }
        info = await pipeline
          .webp({ quality: tier.quality, effort: tier.effort })
          .toFile(tmpPath);
      } catch (err) {
        safeUnlink(tmpPath);
        throw err;
      }

      if (!info.width || !info.height || info.size === 0) {
        safeUnlink(tmpPath);
        throw new Error(`Sharp produced invalid output for ${srcPath} at maxEdge=${tier.maxEdge}`);
      }

      return { tmpPath, info };
    }),
  );

  const rejected = settled.find((r) => r.status === 'rejected');
  if (rejected) {
    for (const r of settled) {
      if (r.status === 'fulfilled') safeUnlink(r.value.tmpPath);
    }
    throw rejected.reason;
  }

  const encodedTiers = settled.map((r) => r.value);
  const dimsByWidth = new Map();
  let renamedCount = 0;

  try {
    for (const { tmpPath, info } of encodedTiers) {
      const finalPath = variantDiskPath(categoryId, albumId, id, hash, info.width);
      fs.renameSync(tmpPath, finalPath);
      renamedCount++;
      dimsByWidth.set(info.width, info.height);
    }
  } catch (err) {
    for (let i = renamedCount; i < encodedTiers.length; i++) {
      safeUnlink(encodedTiers[i].tmpPath);
    }
    throw err;
  }

  const widths = [...dimsByWidth.keys()].sort((a, b) => a - b);
  const maxWidth = widths[widths.length - 1];
  const maxHeight = dimsByWidth.get(maxWidth);

  return {
    hash,
    width: maxWidth,
    height: maxHeight,
    widths,
  };
}

function pruneStaleOutputs(rootDir, expectedPaths) {
  let removedFiles = 0;
  if (!fs.existsSync(rootDir)) return removedFiles;

  function walk(dir) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
        if (fs.readdirSync(fullPath).length === 0) {
          fs.rmdirSync(fullPath);
        }
      } else if (!expectedPaths.has(fullPath)) {
        fs.unlinkSync(fullPath);
        removedFiles++;
      }
    }
  }

  walk(rootDir);
  return removedFiles;
}

/**
 * Deterministic, git-diff-friendly JSON formatting: one compact JSON object per photo.
 * Every token is produced by JSON.stringify so output is always strict JSON.
 */
function formatManifestJson(manifest) {
  const lines = ['{', '  "categories": {'];
  const catEntries = Object.entries(manifest.categories);

  catEntries.forEach(([catKey, cat], catIdx) => {
    lines.push(`    ${JSON.stringify(catKey)}: {`);
    lines.push(`      "id": ${JSON.stringify(cat.id)},`);
    lines.push(`      "name": ${JSON.stringify(cat.name)},`);
    lines.push('      "albums": [');

    cat.albums.forEach((album, albumIdx) => {
      lines.push('        {');
      lines.push(`          "id": ${JSON.stringify(album.id)},`);
      lines.push(`          "name": ${JSON.stringify(album.name)},`);
      lines.push(`          "path": ${JSON.stringify(album.path)},`);
      lines.push('          "photos": [');

      album.photos.forEach((photo, photoIdx) => {
        const comma = photoIdx < album.photos.length - 1 ? ',' : '';
        lines.push(`            ${JSON.stringify(photo)}${comma}`);
      });

      const albumComma = albumIdx < cat.albums.length - 1 ? ',' : '';
      lines.push('          ]');
      lines.push(`        }${albumComma}`);
    });

    const catComma = catIdx < catEntries.length - 1 ? ',' : '';
    lines.push('      ]');
    lines.push(`    }${catComma}`);
  });

  lines.push('  }');
  lines.push('}');
  return `${lines.join('\n')}\n`;
}

async function main() {
  const startMs = Date.now();
  const clean = process.argv.includes('--clean');
  const frozen = process.argv.includes('--frozen');
  if (frozen && !fs.existsSync(OUTPUT_FILE)) {
    throw new Error(
      `Frozen gallery check failed: ${path.relative(PROJECT_ROOT, OUTPUT_FILE)} is missing.\n` +
        'Run `cd app && npm run build-gallery` and commit the generated manifest before deploying.',
    );
  }
  const photosDir = resolvePhotosDir();

  const flags = [clean && '--clean', frozen && '--frozen'].filter(Boolean).join(' ');
  console.log('=========================================');
  console.log('  Gallery Image Pipeline');
  console.log('=========================================');
  console.log(`Source:   ${photosDir}`);
  console.log(`Output:   ${GALLERIES_DIR}`);
  console.log(`Tiers:    ${VARIANT_TIERS.map((t) => `${t.maxEdge}px@q${t.quality}`).join(', ')}`);
  console.log(`Settings: ${SETTINGS_HASH}${flags ? ` (${flags})` : ''}`);
  console.log('');

  if (clean && fs.existsSync(GALLERIES_DIR)) {
    fs.rmSync(GALLERIES_DIR, { recursive: true, force: true });
  }
  fs.mkdirSync(GALLERIES_DIR, { recursive: true });

  const oldCache = loadCache(clean);
  const nextCache = { version: CACHE_VERSION, settingsHash: SETTINGS_HASH, entries: {} };
  const expectedFiles = new Set();

  const categories = {};
  let totalAlbums = 0;
  let totalImages = 0;
  let totalVariants = 0;
  let encodedImages = 0;
  let cachedImages = 0;
  let totalOutputBytes = 0;

  for (const [categoryName, categoryId] of Object.entries(CATEGORIES)) {
    const categoryPath = path.join(photosDir, categoryName);
    if (!fs.existsSync(categoryPath)) {
      throw new Error(`Expected category directory not found: ${categoryPath}`);
    }

    const albums = [];
    const seenAlbumIds = new Map();
    const albumEntries = fs
      .readdirSync(categoryPath, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort(naturalCompare);

    console.log(`📂 ${categoryName}:`);

    for (const albumName of albumEntries) {
      const albumPath = path.join(categoryPath, albumName);
      const albumId = toSlug(albumName);
      if (!albumId) {
        throw new Error(`Album folder "${categoryName}/${albumName}" produces an empty slug ID.`);
      }
      const existingFolder = seenAlbumIds.get(albumId);
      if (existingFolder) {
        throw new Error(
          `Album slug collision in ${categoryName}: "${existingFolder}" and "${albumName}" both map to "${albumId}".`,
        );
      }
      seenAlbumIds.set(albumId, albumName);

      const files = fs
        .readdirSync(albumPath, { withFileTypes: true })
        .filter((d) => d.isFile() && isImage(d.name))
        .map((d) => d.name)
        .sort(naturalCompare);
      if (files.length === 0) continue;

      const usedIds = new Set();
      let albumEncoded = 0;
      let albumCached = 0;

      // Compute deterministic photo IDs purely from the sorted file list (never from cache),
      // guaranteeing identical IDs between incremental and --clean builds with zero double-hashing.
      const tasks = [];
      for (const file of files) {
        const srcPath = path.join(albumPath, file);
        const relKey = path.relative(photosDir, srcPath).split(path.sep).join('/');
        const stat = fs.statSync(srcPath);
        const base = path.basename(file, path.extname(file));
        const rawSlug = toSlug(base) || 'image';

        let stableId = rawSlug;
        let suffix = 2;
        while (usedIds.has(stableId)) {
          stableId = `${rawSlug}-${suffix++}`;
        }
        usedIds.add(stableId);

        const prev = oldCache.entries[relKey];
        if (
          prev &&
          prev.id === stableId &&
          prev.mtimeMs === stat.mtimeMs &&
          prev.size === stat.size &&
          cacheEntryOutputsExist(categoryId, albumId, prev)
        ) {
          tasks.push({ cached: true, relKey, entry: prev });
        } else {
          tasks.push({
            cached: false,
            relKey,
            srcPath,
            stat,
            prev,
            stableId,
          });
        }
      }

      const results = new Array(tasks.length);
      let cursor = 0;
      let sinceCheckpoint = 0;
      let abortError = null;

      async function worker() {
        while (true) {
          if (abortError) return;
          const idx = cursor++;
          if (idx >= tasks.length) return;
          const task = tasks[idx];

          if (task.cached) {
            albumCached++;
            cachedImages++;
            results[idx] = { relKey: task.relKey, entry: task.entry };
            continue;
          }

          try {
            const inputBuf = fs.readFileSync(task.srcPath);
            const sourceSha256 = sha256Buffer(inputBuf);

            if (
              task.prev &&
              task.prev.sourceSha256 === sourceSha256 &&
              task.prev.id === task.stableId &&
              cacheEntryOutputsExist(categoryId, albumId, task.prev)
            ) {
              albumCached++;
              cachedImages++;
              results[idx] = {
                relKey: task.relKey,
                entry: {
                  ...task.prev,
                  mtimeMs: task.stat.mtimeMs,
                  size: task.stat.size,
                },
              };
              continue;
            }

            const encoded = await encodeImage({
              srcPath: task.srcPath,
              inputBuf,
              categoryId,
              albumId,
              id: task.stableId,
              sourceSha256,
            });

            const newEntry = {
              mtimeMs: task.stat.mtimeMs,
              size: task.stat.size,
              sourceSha256,
              id: task.stableId,
              hash: encoded.hash,
              width: encoded.width,
              height: encoded.height,
              widths: encoded.widths,
            };
            albumEncoded++;
            encodedImages++;
            nextCache.entries[task.relKey] = newEntry;
            results[idx] = { relKey: task.relKey, entry: newEntry };

            sinceCheckpoint++;
            if (sinceCheckpoint >= 20) {
              sinceCheckpoint = 0;
              saveCache({
                version: CACHE_VERSION,
                settingsHash: SETTINGS_HASH,
                entries: { ...oldCache.entries, ...nextCache.entries },
              });
            }
          } catch (err) {
            const detail = err instanceof Error ? err.message : String(err);
            const wrapped = new Error(`Encoding failed for ${task.srcPath}: ${detail}`);
            if (!abortError) abortError = wrapped;
            return;
          }
        }
      }

      await Promise.allSettled(
        Array.from({ length: Math.min(PHOTO_CONCURRENCY, tasks.length) }, () => worker()),
      );

      if (abortError) {
        // Persist completed work from this run before exiting so retries resume cleanly.
        saveCache({
          version: CACHE_VERSION,
          settingsHash: SETTINGS_HASH,
          entries: { ...oldCache.entries, ...nextCache.entries },
        });
        throw abortError;
      }

      const photos = [];
      for (const { relKey, entry } of results) {
        nextCache.entries[relKey] = entry;
        for (const width of entry.widths) {
          const diskPath = variantDiskPath(categoryId, albumId, entry.id, entry.hash, width);
          expectedFiles.add(diskPath);
          totalOutputBytes += fs.statSync(diskPath).size;
        }
        totalVariants += entry.widths.length;

        photos.push({
          id: entry.id,
          hash: entry.hash,
          width: entry.width,
          height: entry.height,
          widths: entry.widths,
        });
      }

      // Checkpoint incremental cache after each album so partial runs resume cleanly.
      saveCache({
        version: CACHE_VERSION,
        settingsHash: SETTINGS_HASH,
        entries: { ...oldCache.entries, ...nextCache.entries },
      });

      albums.push({
        id: `${categoryId}/${albumId}`,
        name: toTitle(albumId),
        path: `/images/galleries/${categoryId}/${albumId}`,
        photos,
      });
      totalAlbums++;
      totalImages += photos.length;

      console.log(
        `  📁 ${albumName} -> ${categoryId}/${albumId} (${photos.length} photos: ${albumEncoded} encoded, ${albumCached} cached)`,
      );
    }

    albums.sort((a, b) => naturalCompare(a.name, b.name));

    categories[categoryId] = {
      id: categoryId,
      name: categoryName,
      albums,
    };
    console.log('');
  }

  const pruned = pruneStaleOutputs(GALLERIES_DIR, expectedFiles);
  saveCache(nextCache);

  const manifestJson = formatManifestJson({ categories });
  if (frozen) {
    if (!fs.existsSync(OUTPUT_FILE)) {
      throw new Error(
        `Frozen gallery check failed: ${path.relative(PROJECT_ROOT, OUTPUT_FILE)} is missing.\n` +
          'Run `cd app && npm run build-gallery` and commit the generated manifest before deploying.',
      );
    }
    const committedJson = fs.readFileSync(OUTPUT_FILE, 'utf8');
    if (committedJson !== manifestJson) {
      throw new Error(
        `Frozen gallery check failed: ${path.relative(PROJECT_ROOT, OUTPUT_FILE)} does not match ${photosDir}.\n` +
          'No tracked files were modified. Run `cd app && npm run build-gallery` and commit the updated manifest first.',
      );
    }
  } else {
    fs.mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });
    const tmpJson = `${OUTPUT_FILE}.tmp-${process.pid}`;
    fs.writeFileSync(tmpJson, manifestJson);
    fs.renameSync(tmpJson, OUTPUT_FILE);
  }

  const elapsedSec = ((Date.now() - startMs) / 1000).toFixed(2);
  console.log('=========================================');
  console.log(`✅ Gallery pipeline complete in ${elapsedSec}s${frozen ? ' (frozen manifest verified)' : ''}`);
  console.log(`   Albums:   ${totalAlbums}`);
  console.log(`   Photos:   ${totalImages} (${encodedImages} encoded, ${cachedImages} cached)`);
  console.log(`   Variants: ${totalVariants} files (${formatBytes(totalOutputBytes)})`);
  if (pruned > 0) console.log(`   Pruned:   ${pruned} stale file(s)`);
  console.log('=========================================');
}

main().catch((err) => {
  console.error('❌ Gallery build failed:', err instanceof Error ? err.message : err);
  process.exit(1);
});
