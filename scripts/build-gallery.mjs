#!/usr/bin/env node
/**
 * Deterministic, fail-fast, incremental gallery image pipeline.
 *
 * Reads source photos from Photos/<Category>/<Album>/, encodes stripped sRGB
 * WebP variants at responsive widths with content-hashed filenames into
 * app/public/images/galleries/, prunes stale outputs, and writes the typed
 * manifest at app/src/lib/gallery-config-auto.ts.
 *
 * Usage:
 *   node scripts/build-gallery.mjs [--clean]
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
const OUTPUT_FILE = path.join(PROJECT_ROOT, 'app', 'src', 'lib', 'gallery-config-auto.ts');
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
const FALLBACK_MAX_WIDTH = 1920;
const PIPELINE_VERSION = 1;

const SETTINGS_SIGNATURE = JSON.stringify({
  v: PIPELINE_VERSION,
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

const CATEGORY_DESCRIPTIONS = {
  abstract: 'Exploring form, color, texture, and the spaces between',
  aerospace: 'Documenting the new space age through technical precision and artistic vision',
  events: 'Capturing the energy and emotion of your special occasions',
  landscapes: 'From dramatic mountain vistas to intimate natural scenes',
  portraits: 'Professional portraits that reveal the authentic you',
  weddings: 'Capturing your forever with timeless elegance and artistic vision',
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

function loadCache(clean) {
  if (clean || !fs.existsSync(CACHE_FILE)) return { version: PIPELINE_VERSION, settingsHash: SETTINGS_HASH, entries: {} };
  try {
    const parsed = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8'));
    if (parsed && parsed.version === PIPELINE_VERSION && parsed.settingsHash === SETTINGS_HASH && parsed.entries) {
      return parsed;
    }
  } catch {
    // Corrupt cache: rebuild cleanly.
  }
  return { version: PIPELINE_VERSION, settingsHash: SETTINGS_HASH, entries: {} };
}

function saveCache(cache) {
  const tmp = `${CACHE_FILE}.tmp-${process.pid}`;
  fs.writeFileSync(tmp, `${JSON.stringify(cache, null, 2)}\n`);
  fs.renameSync(tmp, CACHE_FILE);
}

function webSrcToDiskPath(webSrc) {
  return path.join(PROJECT_ROOT, 'app', 'public', webSrc.replace(/^\//, ''));
}

function cacheEntryOutputsExist(entry) {
  if (!entry || !Array.isArray(entry.variants) || entry.variants.length === 0) return false;
  for (const v of entry.variants) {
    const p = webSrcToDiskPath(v.src);
    if (!fs.existsSync(p) || fs.statSync(p).size === 0) return false;
  }
  return true;
}

function pickFallbackSrc(variants) {
  const underCap = variants.filter((v) => v.width <= FALLBACK_MAX_WIDTH);
  if (underCap.length > 0) return underCap[underCap.length - 1].src;
  return variants[0].src;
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

async function encodeImage({ srcPath, inputBuf, categoryId, albumId, baseSlug, sourceSha256 }) {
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

  const hash8 = variantHash8(sourceSha256);
  const albumOutDir = path.join(GALLERIES_DIR, categoryId, albumId);
  fs.mkdirSync(albumOutDir, { recursive: true });

  const tiers = planTiers(masterInfo.width, masterInfo.height);
  const variantsByWidth = new Map();
  let totalOutputBytes = 0;
  let maxWidth = 0;
  let maxHeight = 0;

  const encodedTiers = await Promise.all(
    tiers.map(async (tier) => {
      const tmpPath = path.join(albumOutDir, `.${baseSlug}-${hash8}-${tier.maxEdge}.tmp-${process.pid}.webp`);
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
        if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
        throw err;
      }

      if (!info.width || !info.height || info.size === 0) {
        if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
        throw new Error(`Sharp produced invalid output for ${srcPath} at maxEdge=${tier.maxEdge}`);
      }

      return { tmpPath, info };
    }),
  );

  for (const { tmpPath, info } of encodedTiers) {
    const outFilename = `${baseSlug}-${hash8}-${info.width}w.webp`;
    const finalPath = path.join(albumOutDir, outFilename);
    const webSrc = `/images/galleries/${categoryId}/${albumId}/${outFilename}`;

    fs.renameSync(tmpPath, finalPath);
    variantsByWidth.set(info.width, { width: info.width, height: info.height, src: webSrc, size: info.size });
  }

  const variants = [...variantsByWidth.values()]
    .sort((a, b) => a.width - b.width)
    .map((v) => {
      totalOutputBytes += v.size;
      if (v.width >= maxWidth) {
        maxWidth = v.width;
        maxHeight = v.height;
      }
      return { width: v.width, src: v.src };
    });

  return {
    width: maxWidth,
    height: maxHeight,
    src: pickFallbackSrc(variants),
    variants,
    outputBytes: totalOutputBytes,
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

function escapeTsString(value) {
  return value.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

function generateTypeScript(categories) {
  const lines = [
    '/**',
    ' * AUTO-GENERATED FILE - DO NOT EDIT DIRECTLY',
    ' * Run `npm run build-gallery` to regenerate',
    ' */',
    '',
    'export interface ImageVariant {',
    '  readonly width: number;',
    '  readonly src: string;',
    '}',
    '',
    'export interface GalleryImage {',
    '  readonly id: string;',
    '  readonly filename: string;',
    '  readonly width: number;',
    '  readonly height: number;',
    '  readonly src: string;',
    '  readonly variants: readonly ImageVariant[];',
    '}',
    '',
    'export interface AlbumConfig {',
    '  readonly id: string;',
    '  readonly title: string;',
    '  readonly path: string;',
    '  readonly images: readonly GalleryImage[];',
    '}',
    '',
    'export interface CategoryConfig {',
    '  readonly id: string;',
    '  readonly title: string;',
    '  readonly description: string;',
    '  readonly totalImages: number;',
    '  readonly albums: readonly AlbumConfig[];',
    '}',
    '',
    'export const categories: Record<string, CategoryConfig> = {',
  ];

  for (const [id, cat] of Object.entries(categories)) {
    lines.push(`  ${id}: {`);
    lines.push(`    id: '${escapeTsString(cat.id)}',`);
    lines.push(`    title: '${escapeTsString(cat.title)}',`);
    lines.push(`    description: '${escapeTsString(cat.description)}',`);
    lines.push(`    totalImages: ${cat.totalImages},`);
    lines.push('    albums: [');

    for (const album of cat.albums) {
      lines.push('      {');
      lines.push(`        id: '${escapeTsString(album.id)}',`);
      lines.push(`        title: '${escapeTsString(album.title)}',`);
      lines.push(`        path: '${escapeTsString(album.path)}',`);
      lines.push('        images: [');

      for (const img of album.images) {
        const variantsTs = img.variants
          .map((v) => `{ width: ${v.width}, src: '${escapeTsString(v.src)}' }`)
          .join(', ');
        lines.push(
          `          { id: '${escapeTsString(img.id)}', filename: '${escapeTsString(img.filename)}', width: ${img.width}, height: ${img.height}, src: '${escapeTsString(img.src)}', variants: [${variantsTs}] },`,
        );
      }

      lines.push('        ],');
      lines.push('      },');
    }

    lines.push('    ],');
    lines.push('  },');
  }

  lines.push('};');
  lines.push('');
  lines.push('export function getCategoryById(id: string): CategoryConfig | undefined {');
  lines.push('  return categories[id];');
  lines.push('}');
  lines.push('');
  lines.push('export function getAlbumById(albumId: string): AlbumConfig | undefined {');
  lines.push('  for (const cat of Object.values(categories)) {');
  lines.push('    const album = cat.albums.find((a) => a.id === albumId);');
  lines.push('    if (album) return album;');
  lines.push('  }');
  lines.push('  return undefined;');
  lines.push('}');
  lines.push('');

  return lines.join('\n');
}

async function main() {
  const startMs = Date.now();
  const clean = process.argv.includes('--clean');
  const photosDir = resolvePhotosDir();

  console.log('=========================================');
  console.log('  Gallery Image Pipeline');
  console.log('=========================================');
  console.log(`Source:   ${photosDir}`);
  console.log(`Output:   ${GALLERIES_DIR}`);
  console.log(`Tiers:    ${VARIANT_TIERS.map((t) => `${t.maxEdge}px@q${t.quality}`).join(', ')}`);
  console.log(`Settings: ${SETTINGS_HASH}${clean ? ' (--clean)' : ''}`);
  console.log('');

  if (clean && fs.existsSync(GALLERIES_DIR)) {
    fs.rmSync(GALLERIES_DIR, { recursive: true, force: true });
  }
  fs.mkdirSync(GALLERIES_DIR, { recursive: true });

  const oldCache = loadCache(clean);
  const nextCache = { version: PIPELINE_VERSION, settingsHash: SETTINGS_HASH, entries: {} };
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
      console.error(`❌ Expected category directory not found: ${categoryPath}`);
      process.exit(1);
    }

    const albums = [];
    const albumEntries = fs
      .readdirSync(categoryPath, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort(naturalCompare);

    console.log(`📂 ${categoryName}:`);

    for (const albumName of albumEntries) {
      const albumPath = path.join(categoryPath, albumName);
      const albumId = toSlug(albumName);
      const files = fs.readdirSync(albumPath).filter(isImage).sort(naturalCompare);
      if (files.length === 0) continue;

      // Detect slug collisions within the album up front so IDs and filenames are always unique.
      const slugCounts = new Map();
      for (const file of files) {
        const base = path.basename(file, path.extname(file));
        const slug = toSlug(base) || 'image';
        slugCounts.set(slug, (slugCounts.get(slug) || 0) + 1);
      }

      const usedIds = new Set();
      let albumEncoded = 0;
      let albumCached = 0;

      // Resolve deterministic IDs first without keeping source buffers in memory.
      const tasks = [];
      for (const file of files) {
        const srcPath = path.join(albumPath, file);
        const relKey = path.relative(photosDir, srcPath).split(path.sep).join('/');
        const stat = fs.statSync(srcPath);
        const base = path.basename(file, path.extname(file));
        const rawSlug = toSlug(base) || 'image';
        const hasCollision = (slugCounts.get(rawSlug) || 0) > 1;
        const prev = oldCache.entries[relKey];

        if (
          prev &&
          prev.mtimeMs === stat.mtimeMs &&
          prev.size === stat.size &&
          prev.hasCollision === hasCollision &&
          !usedIds.has(prev.id) &&
          cacheEntryOutputsExist(prev)
        ) {
          usedIds.add(prev.id);
          tasks.push({ cached: true, relKey, entry: prev });
        } else {
          // Only read file bytes now if needed to disambiguate a slug collision; otherwise defer to worker.
          let sourceSha256 = null;
          let stableId = rawSlug;
          if (hasCollision || usedIds.has(rawSlug)) {
            sourceSha256 = sha256Buffer(fs.readFileSync(srcPath));
            stableId = `${rawSlug}-${variantHash8(sourceSha256)}`;
            let disambig = 2;
            while (usedIds.has(stableId)) {
              stableId = `${rawSlug}-${variantHash8(sourceSha256)}-${disambig++}`;
            }
          }
          usedIds.add(stableId);
          tasks.push({
            cached: false,
            relKey,
            srcPath,
            stat,
            prev,
            sourceSha256,
            hasCollision,
            stableId,
          });
        }
      }

      const results = new Array(tasks.length);
      let cursor = 0;
      let sinceCheckpoint = 0;
      async function worker() {
        while (true) {
          const idx = cursor++;
          if (idx >= tasks.length) return;
          const task = tasks[idx];
          if (task.cached) {
            albumCached++;
            cachedImages++;
            results[idx] = { relKey: task.relKey, entry: task.entry };
            continue;
          }

          const inputBuf = fs.readFileSync(task.srcPath);
          const sourceSha256 = task.sourceSha256 || sha256Buffer(inputBuf);

          if (
            task.prev &&
            task.prev.sourceSha256 === sourceSha256 &&
            task.prev.id === task.stableId &&
            cacheEntryOutputsExist(task.prev)
          ) {
            albumCached++;
            cachedImages++;
            results[idx] = {
              relKey: task.relKey,
              entry: {
                ...task.prev,
                mtimeMs: task.stat.mtimeMs,
                size: task.stat.size,
                hasCollision: task.hasCollision,
              },
            };
            continue;
          }

          let encoded;
          try {
            encoded = await encodeImage({
              srcPath: task.srcPath,
              inputBuf,
              categoryId,
              albumId,
              baseSlug: task.stableId,
              sourceSha256,
            });
          } catch (err) {
            console.error(`❌ Encoding failed for ${task.srcPath}:`);
            console.error(`   ${err instanceof Error ? err.message : String(err)}`);
            process.exit(1);
          }

          const newEntry = {
            mtimeMs: task.stat.mtimeMs,
            size: task.stat.size,
            sourceSha256,
            hasCollision: task.hasCollision,
            id: task.stableId,
            filename: `${task.stableId}.webp`,
            width: encoded.width,
            height: encoded.height,
            src: encoded.src,
            variants: encoded.variants,
          };
          albumEncoded++;
          encodedImages++;
          nextCache.entries[task.relKey] = newEntry;
          results[idx] = { relKey: task.relKey, entry: newEntry };

          sinceCheckpoint++;
          if (sinceCheckpoint >= 20) {
            sinceCheckpoint = 0;
            saveCache({
              version: PIPELINE_VERSION,
              settingsHash: SETTINGS_HASH,
              entries: { ...oldCache.entries, ...nextCache.entries },
            });
          }
        }
      }

      await Promise.all(
        Array.from({ length: Math.min(PHOTO_CONCURRENCY, tasks.length) }, () => worker()),
      );

      const images = [];
      for (const { relKey, entry } of results) {
        nextCache.entries[relKey] = entry;
        for (const v of entry.variants) {
          const diskPath = webSrcToDiskPath(v.src);
          expectedFiles.add(diskPath);
          totalOutputBytes += fs.statSync(diskPath).size;
        }
        totalVariants += entry.variants.length;

        images.push({
          id: entry.id,
          filename: entry.filename,
          width: entry.width,
          height: entry.height,
          src: entry.src,
          variants: entry.variants,
        });
      }

      // Checkpoint incremental cache after each album so partial runs resume cleanly.
      saveCache({
        version: PIPELINE_VERSION,
        settingsHash: SETTINGS_HASH,
        entries: { ...oldCache.entries, ...nextCache.entries },
      });

      albums.push({
        id: `${categoryId}/${albumId}`,
        title: toTitle(albumId),
        path: `/images/galleries/${categoryId}/${albumId}`,
        images,
      });
      totalAlbums++;
      totalImages += images.length;

      console.log(
        `  📁 ${albumName} -> ${categoryId}/${albumId} (${images.length} photos: ${albumEncoded} encoded, ${albumCached} cached)`,
      );
    }

    albums.sort((a, b) => naturalCompare(a.title, b.title));

    categories[categoryId] = {
      id: categoryId,
      title: categoryName,
      description: CATEGORY_DESCRIPTIONS[categoryId] || '',
      totalImages: albums.reduce((sum, a) => sum + a.images.length, 0),
      albums,
    };
    console.log('');
  }

  const pruned = pruneStaleOutputs(GALLERIES_DIR, expectedFiles);
  saveCache(nextCache);

  const tsContent = generateTypeScript(categories);
  fs.mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });
  const tmpTs = `${OUTPUT_FILE}.tmp-${process.pid}`;
  fs.writeFileSync(tmpTs, tsContent);
  fs.renameSync(tmpTs, OUTPUT_FILE);

  const elapsedSec = ((Date.now() - startMs) / 1000).toFixed(2);
  console.log('=========================================');
  console.log(`✅ Gallery pipeline complete in ${elapsedSec}s`);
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
