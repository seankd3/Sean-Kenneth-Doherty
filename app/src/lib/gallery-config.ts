import galleryManifest from './gallery-manifest.json';
import staticPhotos from './static-photos.json';
import type { PhotoSource, PhotoVariant } from '@/components/Photo';

export type { PhotoSource, PhotoVariant };

export interface GalleryImage extends PhotoSource {
  readonly id: string;
  readonly width: number;
  readonly height: number;
  readonly variants: readonly PhotoVariant[];
}

export interface AlbumConfig {
  readonly id: string;
  readonly title: string;
  readonly path: string;
  readonly images: readonly GalleryImage[];
}

export interface CategoryConfig {
  readonly id: string;
  readonly title: string;
  readonly albums: readonly AlbumConfig[];
}

interface ManifestPhoto {
  readonly id: string;
  readonly hash: string;
  readonly width: number;
  readonly height: number;
  readonly widths: readonly number[];
}

interface ManifestAlbum {
  readonly id: string;
  readonly name: string;
  readonly path: string;
  readonly photos: readonly ManifestPhoto[];
}

interface ManifestCategory {
  readonly id: string;
  readonly name: string;
  readonly albums: readonly ManifestAlbum[];
}

const FALLBACK_MAX_WIDTH = 1920;

function pickFallbackSrc(variants: readonly PhotoVariant[]): string {
  let fallback = variants[0].src;
  for (const variant of variants) {
    if (variant.width <= FALLBACK_MAX_WIDTH) fallback = variant.src;
  }
  return fallback;
}

function hydratePhoto(albumPath: string, photo: ManifestPhoto): GalleryImage {
  const variants: PhotoVariant[] = photo.widths.map((width) => ({
    width,
    src: `${albumPath}/${photo.id}-${photo.hash}-${width}w.webp`,
  }));

  return {
    id: photo.id,
    width: photo.width,
    height: photo.height,
    src: pickFallbackSrc(variants),
    variants,
  };
}

const rawCategories = galleryManifest.categories as Record<string, ManifestCategory>;

const categories: Record<string, CategoryConfig> = Object.fromEntries(
  Object.entries(rawCategories).map(([key, cat]) => [
    key,
    {
      id: cat.id,
      title: cat.name,
      albums: cat.albums.map((album) => ({
        id: album.id,
        title: album.name,
        path: album.path,
        images: album.photos.map((photo) => hydratePhoto(album.path, photo)),
      })),
    },
  ]),
);

// Legacy mappings from IDs used in content files to build-gallery.mjs album IDs
const legacyMappings: Record<string, string> = {
  'aerospace-starbase-film': 'aerospace/starbase-film',
  'aerospace/astronauts-charlie-duke': 'aerospace/charlie-duke',
  'aerospace/astronauts-fred-haise': 'aerospace/fred-haise',
  'weddings-lauren-2024': 'weddings/lauren-elphin',
  'portraits-hillary-astrid': 'portraits/hillary-astrid',
  'portraits-blackbeltbbj': 'portraits/blackbeltbbj',
  'landscapes-american-landscapes': 'landscapes/american-landscapes',
  'landscapes-big-bend-film': 'landscapes/big-bend-film',
  'landscapes-costa-rica': 'landscapes/costa-rica',
  'abstract-from-above': 'abstract/from-above',
};

function findAlbum(albumId: string): AlbumConfig | undefined {
  for (const cat of Object.values(categories)) {
    const album = cat.albums.find((a) => a.id === albumId);
    if (album) return album;
  }
  const mappedId = legacyMappings[albumId];
  if (mappedId) {
    for (const cat of Object.values(categories)) {
      const album = cat.albums.find((a) => a.id === mappedId);
      if (album) return album;
    }
  }
  return undefined;
}

/** Get all albums in a category (e.g. 'weddings'). */
export function getCategoryAlbums(categoryId: string): readonly AlbumConfig[] {
  return categories[categoryId]?.albums ?? [];
}

/** Get full image objects (with dimensions and responsive variants) for an album. */
export function getGalleryImages(albumId: string): readonly GalleryImage[] {
  return findAlbum(albumId)?.images ?? [];
}

/** Look up a single photo by album ID and stable image slug ID. */
export function getGalleryImage(albumId: string, imageId: string): GalleryImage | undefined {
  return getGalleryImages(albumId).find((img) => img.id === imageId);
}

/** Look up a curated photo and fail loudly at build time if it disappears. */
export function requireGalleryImage(albumId: string, imageId: string): GalleryImage {
  const image = getGalleryImage(albumId, imageId);
  if (!image) {
    throw new Error(`Missing curated gallery image "${imageId}" in album "${albumId}".`);
  }
  return image;
}

/** Get the first image object from an album. */
export function getFirstGalleryImage(albumId: string): GalleryImage | undefined {
  return getGalleryImages(albumId)[0];
}

/**
 * Get the first landscape (width >= height) image object from an album,
 * falling back to the first image when none are landscape.
 * Prevents portrait shots from getting heavily cropped in wide cards/heroes.
 */
export function getFirstLandscapeGalleryImage(albumId: string): GalleryImage | undefined {
  const images = getGalleryImages(albumId);
  return images.find((img) => img.width > 0 && img.height > 0 && img.width >= img.height) ?? images[0];
}

/** Get the first landscape image src from an album (for string-only consumers like OG routes). */
export function getFirstLandscapeImage(albumId: string): string | undefined {
  return getFirstLandscapeGalleryImage(albumId)?.src;
}

/** Responsive static hero photo (tracked in git under app/public/images/hero/). */
export const homeHeroPhoto: PhotoSource = staticPhotos.homeHero;

export const weddingHeroPhoto: PhotoSource = homeHeroPhoto;
export const homeHeroImage = homeHeroPhoto.src;

/** Starship Flight 9 liftoff, 2025-05-27 (portrait 2:3). */
export const aerospaceHeroPhoto: GalleryImage = requireGalleryImage(
  'aerospace/starbase',
  'skd-starbase-flight-9-2025-05-27',
);

/** Sean's own frame, not a client portrait. Swap for a headshot when one exists. */
export const homeAboutPhoto: GalleryImage = requireGalleryImage(
  'aerospace/starbase',
  'skd-starbase-print-2024-10-02',
);

// Home page & /galleries category cards — full portfolio surface
export const homeCategoryCards: Array<{
  title: string;
  link: string;
  icon: string;
  photo: PhotoSource | undefined;
  description: string;
}> = [
  {
    title: 'Weddings',
    link: '/weddings',
    icon: 'Camera',
    photo: getFirstLandscapeGalleryImage('weddings/rachel-andrew') ?? homeHeroPhoto,
    description: 'Weddings in Texas and New York.',
  },
  {
    title: 'Aerospace',
    link: '/aerospace',
    icon: 'Rocket',
    photo: getFirstGalleryImage('aerospace/starbase'),
    description: 'Starship launches at Starbase, Texas.',
  },
  {
    title: 'Events',
    link: '/events',
    icon: 'Music',
    photo: getFirstLandscapeGalleryImage('events/beach-house-concert'),
    description: 'Concerts, performances and racing.',
  },
  {
    title: 'Landscapes',
    link: '/landscapes',
    icon: 'Mountain',
    photo: getFirstGalleryImage('landscapes/american-landscapes'),
    description: 'Texas, the American West, Costa Rica and the Hudson Valley.',
  },
  {
    title: 'Portraits',
    link: '/portraits',
    icon: 'User',
    photo: getFirstGalleryImage('portraits/hillary-astrid'),
    description: 'Portrait and martial arts sessions.',
  },
  {
    title: 'Abstract',
    link: '/abstract',
    icon: 'Sparkles',
    photo: getFirstGalleryImage('abstract/from-above'),
    description: 'Form, light and aerial patterns.',
  },
];
