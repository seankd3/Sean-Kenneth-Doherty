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

/**
 * Subject focal points (CSS object-position) for photos rendered inside
 * aspect-ratio cropped heroes and cards. Keeping Y at or above the highest
 * face/subject top edge mathematically guarantees object-fit: cover never
 * crops a head off at any viewport width, while X keeps the subject centered
 * on narrow mobile screens.
 */
const photoFocalPoints: Record<string, string> = {
  'weddings/catskills-wedding/wedding-1': '50% 8%',
  'weddings/lauren-elphin/lauren-elphin-2': '40% 20%',
  'weddings/rachel-andrew/rachel-andrew-17': '46% 18%',
  'portraits/hillary-astrid/astrid-1': '44% 12%',
  'events/beach-house-concert/beach-house-concert-6': '50% 15%',
  'aerospace/starbase/skd-starbase-flight-9-2025-05-27-9': '58% 25%',
  'aerospace/starbase/skd-starbase-print-2025-01-12-print-3': '50% 25%',
  'aerospace/starbase-film/skd-film-2025-05-17-28': '50% 5%',
  'aerospace/starbase-film/skd-starbase-print-2024-10-02-print-3': '50% 30%',
  'aerospace/charlie-duke/skd-starbase-2025-01-26-2': '50% 100%',
};

function hydratePhoto(albumId: string, albumPath: string, photo: ManifestPhoto): GalleryImage {
  const variants: PhotoVariant[] = photo.widths.map((width) => ({
    width,
    src: `${albumPath}/${photo.id}-${photo.hash}-${width}w.webp`,
  }));
  const objectPosition = photoFocalPoints[`${albumId}/${photo.id}`];

  return {
    id: photo.id,
    width: photo.width,
    height: photo.height,
    src: pickFallbackSrc(variants),
    variants,
    ...(objectPosition ? { objectPosition } : null),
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
        images: album.photos.map((photo) => hydratePhoto(album.id, album.path, photo)),
      })),
    },
  ]),
);

// Legacy mappings from IDs used in content files to build-gallery.mjs album IDs
const legacyMappings: Record<string, string> = {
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

/** Distinct wedding page hero (Catskills portrait with safe top focal point). */
export const weddingHeroPhoto: GalleryImage = requireGalleryImage(
  'weddings/catskills-wedding',
  'wedding-1',
);
export const homeHeroImage = homeHeroPhoto.src;

/** Starship climbing out of its smoke at dusk, on film (landscape, rocket centered). */
export const aerospaceHeroPhoto: GalleryImage = requireGalleryImage(
  'aerospace/starbase-film',
  'skd-starbase-film-portra-400-2024-11-19-2',
);

/** Clean borderless landscape Starship liftoff for cards and landscape heroes. */
export const aerospaceCardPhoto: GalleryImage = requireGalleryImage(
  'aerospace/starbase',
  'skd-starbase-flight-9-2025-05-27-9',
);

/**
 * Fill page sections with photos: hand-picked ones first, then the rest of the
 * section's albums. Each photo appears once, and `leftOut` photos not at all. A
 * missing photo or album, or a photo claimed twice, fails the build.
 */
export function resolveSections<T extends { photos?: readonly string[]; albums?: readonly string[] }>(
  sections: readonly T[],
  leftOut: readonly string[] = [],
): Array<T & { images: readonly GalleryImage[] }> {
  const placed = new Set<GalleryImage>();
  const place = (image: GalleryImage) => {
    if (placed.has(image)) throw new Error(`Gallery image "${image.src}" is listed twice.`);
    placed.add(image);
    return image;
  };
  const pick = (ref: string) => {
    const slash = ref.lastIndexOf('/');
    return place(requireGalleryImage(ref.slice(0, slash), ref.slice(slash + 1)));
  };
  leftOut.forEach(pick);
  // Picks claim their photos before any album is spread, whatever the section order.
  const picks = sections.map((section) => (section.photos ?? []).map(pick));
  return sections.map((section, i) => ({
    ...section,
    images: [
      ...picks[i],
      ...(section.albums ?? []).flatMap((albumId) => {
        const images = getGalleryImages(albumId);
        if (images.length === 0) throw new Error(`Missing gallery album "${albumId}".`);
        return images.filter((image) => !placed.has(image)).map(place);
      }),
    ],
  }));
}

/** Sean's own frame, not a client portrait. Swap for a headshot when one exists. */
export const homeAboutPhoto: GalleryImage = requireGalleryImage(
  'aerospace/starbase',
  'skd-starbase-print-2024-10-02',
);

export interface PortfolioCategoryCard {
  readonly title: string;
  readonly link: string;
  readonly photo: PhotoSource | undefined;
  readonly description: string;
}

// Home page & /galleries category cards — full portfolio surface
export const homeCategoryCards: readonly PortfolioCategoryCard[] = [
  {
    title: 'Weddings',
    link: '/weddings',
    photo: requireGalleryImage('weddings/rachel-andrew', 'rachel-andrew-17'),
    description: 'Weddings in Texas and New York.',
  },
  {
    title: 'Aerospace',
    link: '/aerospace',
    photo: aerospaceCardPhoto,
    description: 'Starship launches at Starbase, Texas.',
  },
  {
    title: 'Events',
    link: '/events',
    photo: getFirstLandscapeGalleryImage('events/beach-house-concert'),
    description: 'Concerts, performances and racing.',
  },
  {
    title: 'Landscapes',
    link: '/landscapes',
    photo: getFirstGalleryImage('landscapes/american-landscapes'),
    description: 'Texas, the American West, Costa Rica and the Hudson Valley.',
  },
  {
    title: 'Portraits',
    link: '/portraits',
    photo: getFirstGalleryImage('portraits/hillary-astrid'),
    description: 'Portrait and martial arts sessions.',
  },
  {
    title: 'Abstract',
    link: '/abstract',
    photo: getFirstGalleryImage('abstract/from-above'),
    description: 'Form, light and aerial patterns.',
  },
];
