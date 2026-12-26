/**
 * Album metadata for all gallery pages.
 * Edit this file to update album titles, descriptions, locations, and dates.
 * Image paths are resolved automatically from the gallery config system.
 */

// ─── WEDDING ALBUMS ────────────────────────────────────────────────────────────

export const weddingAlbums = [
  {
    id: 'catskills-wedding',
    galleryId: 'weddings/catskills-wedding',
    title: 'Catskills Wedding',
    description:
      'A magical autumn celebration at a mountaintop estate in the Catskills, surrounded by vibrant fall foliage and panoramic valley views.',
    location: 'Catskills, NY',
    date: 'October 2023',
  },
  {
    id: 'hudson-valley-wedding',
    galleryId: 'weddings/hudson-valley-wedding',
    title: 'Hudson Valley Wedding',
    description:
      'An elegant garden ceremony and barn reception set against the rolling hills and historic charm of the Hudson Valley.',
    location: 'Hudson Valley, NY',
    date: 'September 2023',
  },
  {
    id: 'lauren-elphin',
    galleryId: 'weddings/lauren-elphin',
    title: 'Lauren & Elphin',
    description:
      'An intimate lakeside ceremony with golden-hour portraits and a joyful reception under string lights.',
    location: 'Austin, TX',
    date: 'March 2024',
  },
  {
    id: 'nicole-kawame',
    galleryId: 'weddings/nicole-kawame',
    title: 'Nicole & Kawame',
    description:
      'A vibrant celebration blending cultural traditions with modern elegance, filled with color, music, and heartfelt moments.',
    location: 'Austin, TX',
    date: 'May 2024',
  },
  {
    id: 'rachel-andrew',
    galleryId: 'weddings/rachel-andrew',
    title: 'Rachel & Andrew',
    description:
      'A romantic hilltop wedding at sunset with sweeping views of the Texas Hill Country and a lively outdoor reception.',
    location: 'Dripping Springs, TX',
    date: 'April 2024',
  },
];

// ─── AEROSPACE SECTIONS ────────────────────────────────────────────────────────

export interface AerospaceSection {
  id: string;
  title: string;
  description: string;
  /** Hand-picked photos ('album/photo'), shown first and in this order. */
  photos?: readonly string[];
  /** Whole albums, minus any photo picked by hand in some section. */
  albums?: readonly string[];
  /** 'lead' opens with one large photo; 'strip' is a sideways run of frames. */
  layout?: 'lead' | 'strip';
  /** Photos run the full window width on desktop. Text stays in the page column. */
  fullBleed?: boolean;
  link?: { href: string; label: string };
}

const digital = (...ids: string[]) => ids.map((id) => `aerospace/starbase/skd-starbase-${id}`);
const film = (roll: string, ...frames: Array<number | string>) =>
  frames.map((frame) => `aerospace/starbase-film/skd-${roll}${frame && `-${frame}`}`);

/** Near-repeats and weaker frames. They stay in their albums but off the page. */
export const aerospaceLeftOut: readonly string[] = [
  ...film('film-2024-11-25', 3, 9, 12, 14, 18, 21, 27, 31, 36, 38, 43, 50, 54, 56, 61, 74, 78, ''),
  ...film('film-2025-09-02', 106, 108, 109, 116),
  ...film('starbase-print-2024-11-19', 'print-2', 'print-3'),
  ...film('starbase-film-portra-400-2024-11-19', 4),
  ...film('film-metropolis-2024-12-23', 16, 17, 18, 19),
  ...film('film-gold200-2024-12-23', 5, 8, 14, 18, ''),
  ...film('starbase-print-2024-10-02', 2),
];

/**
 * The aerospace page, top to bottom, sorted by subject. Starbase takes every
 * photo of its two albums that is not picked elsewhere or left out, so a new
 * photo always has a place and none shows twice.
 */
export const aerospaceSections: readonly AerospaceSection[] = [
  {
    id: 'launches',
    title: 'Launches',
    description: 'Starship on the pad and climbing away, on digital and film. The bronze torch frame is a composite.',
    layout: 'lead',
    fullBleed: true,
    photos: [
      ...digital(
        'flight-9-2025-05-27-9',
        'print-2025-01-16-print-1',
        '2025-01-16',
        '2025-01-16-13',
        '2025-01-16-19',
        '2026-11-13-torch-composite',
        'flight-9-2025-05-27',
        'flight-9-2025-05-27-2',
        'flight-9-2025-05-27-5',
        'flight-9-2025-05-27-6',
        '2025-01-16-skd-starbase-2',
        'flight-9-2025-05-27-3',
        'flight-9-2025-05-27-4',
        'flight-9-2025-05-27-7',
        'flight-9-2025-05-27-8',
      ),
      ...film('starbase-film-portra-400-2024-11-19', 2),
      ...film('starbase-film-portra-300-2024-11-19', ''),
      ...film('film-2024-11-25', 94, 95),
      ...film('film-2025-05-17', 27, 30, 31, 32),
    ],
  },
  {
    id: 'liftoff',
    title: 'Liftoff, frame by frame',
    description: 'One launch in fifteen frames of film.',
    layout: 'strip',
    fullBleed: true,
    albums: ['aerospace/film-launch-animation-sequence'],
  },
  {
    id: 'coming-home',
    title: 'Coming home',
    description: 'Boosters flying back to the launch tower, and a ship on its arms after the catch.',
    photos: digital(
      'print-2025-01-16-print-5',
      'print-2025-01-16-print-4',
      'print-2025-01-16-print-2',
      '2026-11-13-booster-return',
      '2026-11-13-ship-catch',
    ),
  },
  {
    id: 'starbase',
    title: 'Starbase',
    description: 'The rockets, the towers and the coast around them.',
    layout: 'lead',
    fullBleed: true,
    photos: [
      ...film('starbase-print-2024-10-02', 'print-3'),
      ...digital(
        '2024-12-30-100',
        '2024-12-30-52',
        '2024-12-30-90',
        '2024-12-30-131',
        '2024-12-27-62',
        '2025-01-03-wai-daily-59',
        '2025-01-02-66',
      ),
    ],
    albums: ['aerospace/starbase', 'aerospace/starbase-film'],
  },
  {
    id: 'after-dark',
    title: 'After dark',
    description: 'Night work, floodlights and fireworks over the pad.',
    layout: 'lead',
    fullBleed: true,
    photos: [
      ...digital(
        '2025-01-10',
        '2025-01-09-wai-daily-6',
        '2025-01-09-wai-daily-46',
        'print-2025-01-14-print-2',
        '2025-01-09-wai-daily-51',
        '2025-01-09-wai-daily-11',
        '2024-11-14-wai-daily-127',
        '2025-01-09-wai-daily-23',
        '2024-12-12-67',
      ),
      ...film('film-2025-09-02', 115),
      ...digital('print-2024-09-23'),
      ...film('film-metropolis-2024-12-23', 23, 10, 27, 11, 8, 22, 12, 28, 9),
      ...film('film-2025-09-02', 64, 65, 66, 51, 53, 50, 67, 177, 176, 175, 173, 171, 172, 174, 114, 170, 169, 178),
      ...film('film-2024-12-23', ''),
      ...film('film-2024-11-25', 68, 72, 69, 71),
      ...film('film-gold200-2024-12-23', 21, 12, 20, 6, 10, 2, 4, 15, 9),
    ],
  },
  {
    id: 'people',
    title: 'The people watching',
    description: 'Photographers, friends and crowds waiting on a rocket.',
    layout: 'lead',
    fullBleed: true,
    photos: [
      ...film('film-2025-05-17', 28, 29, 33),
      ...film('film-2024-11-25', 48, 24, 40, 37, 25, 30, 32, 42, 35, 41, 60, 55, 49, 51, 52, 77, 80),
    ],
  },
  {
    id: 'from-the-air',
    title: 'From the air',
    description: 'Starbase and the Gulf coast from above, on digital and film.',
    layout: 'lead',
    fullBleed: true,
    photos: [
      ...digital(
        'print-2025-01-12-print-3',
        '2025-01-12-wai-daily-10',
        '2025-01-12-wai-daily-45',
        '2025-01-12-wai-daily-111',
        '2025-01-18-219',
        '2025-01-18-199',
      ),
      'aerospace/helicopter-starbase-film/skd-film-2024-11-25-114',
    ],
    albums: ['aerospace/helicopter-starbase-film'],
  },
  {
    id: 'charlie-duke',
    title: 'Charlie Duke',
    description: 'Apollo 16 astronaut and the tenth person to walk on the Moon.',
    layout: 'lead',
    photos: ['aerospace/charlie-duke/skd-starbase-2025-01-26-2'],
    albums: ['aerospace/charlie-duke'],
  },
  {
    id: 'fred-haise',
    title: 'Fred Haise',
    description: 'Lunar module pilot on Apollo 13.',
    albums: ['aerospace/fred-haise'],
  },
  {
    id: 'night-sky',
    title: 'Night sky',
    description: 'Star trails, the Pleiades, the Andromeda Galaxy and the Orion Nebula.',
    layout: 'lead',
    fullBleed: true,
    photos: ['aerospace/astro/skd-star-trails-2024-12-29'],
    albums: ['aerospace/astro'],
    link: { href: '/astronomy/', label: 'See my astronomy work' },
  },
];

// ─── EVENT ALBUMS ──────────────────────────────────────────────────────────────

export const eventAlbums = [
  { id: 'beach-house-concert', galleryId: 'events/beach-house-concert', title: 'Beach House Concert', location: 'Austin, TX' },
  { id: 'fire-dancer', galleryId: 'events/fire-dancer', title: 'Fire Dancer', location: 'South Padre Island, TX' },
  { id: 'lone-star-rallycross', galleryId: 'aerospace/lone-star-rallycross', title: 'Lone Star Rallycross', location: 'Texas' },
];

// ─── LANDSCAPE ALBUMS ──────────────────────────────────────────────────────────

export const landscapeAlbums = [
  { id: 'american-landscapes', galleryId: 'landscapes-american-landscapes', title: 'American Landscapes', location: 'American West' },
  { id: 'big-bend-film', galleryId: 'landscapes-big-bend-film', title: 'Big Bend Film', location: 'Big Bend, TX' },
  { id: 'costa-rica', galleryId: 'landscapes-costa-rica', title: 'Costa Rica', location: 'Costa Rica' },
  { id: 'hudson-valley', galleryId: 'landscapes/hudson-valley', title: 'Hudson Valley', location: 'Hudson Valley, NY' },
];

// ─── PORTRAIT ALBUMS ───────────────────────────────────────────────────────────

/** `coverGalleryId` names an older gallery whose first photo is the album cover. */
export const portraitAlbums = [
  { id: 'hillary-astrid', galleryId: 'portraits/hillary-astrid', coverGalleryId: 'portraits-hillary-astrid', title: 'Hillary & Astrid' },
  { id: 'blackbeltbbj', galleryId: 'portraits/blackbeltbbj', coverGalleryId: 'portraits-blackbeltbbj', title: 'Blackbelt BJJ', category: 'Martial arts' },
];

// ─── ABSTRACT ALBUMS ───────────────────────────────────────────────────────────

export const abstractAlbums = [
  { id: 'abstract', galleryId: 'abstract', title: 'Abstract' },
  { id: 'from-above', galleryId: 'abstract-from-above', title: 'From Above' },
];
