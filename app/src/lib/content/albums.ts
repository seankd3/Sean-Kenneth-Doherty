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

// ─── AEROSPACE ALBUMS ──────────────────────────────────────────────────────────

export const aerospaceAlbums = [
  {
    id: 'starbase',
    galleryId: 'aerospace/starbase',
    title: 'Starbase',
    description:
      'SpaceX Starship development and launches at Starbase, Texas.',
    specs: ['4K video', 'Remote cameras', 'Launch coverage'],
  },
  {
    id: 'starbase-film',
    galleryId: 'aerospace-starbase-film',
    title: 'Starbase film',
    description:
      'The Starship program on 35mm and 120 film.',
    specs: ['35mm film', '120 film', 'Kodak', 'Portra'],
  },
  {
    id: 'astro',
    galleryId: 'aerospace/astro',
    title: 'Astro',
    description:
      'Deep sky and planetary astrophotography from dark sky locations across the American Southwest.',
    specs: ['Deep sky', 'Planetary', 'Tracking mount'],
  },
  {
    id: 'charlie-duke',
    galleryId: 'aerospace/astronauts-charlie-duke',
    title: 'Charlie Duke',
    description:
      'Portrait session with Apollo 16 astronaut Charlie Duke, the tenth person to walk on the Moon.',
    specs: ['Portrait', 'Historical', 'Apollo 16'],
  },
  {
    id: 'fred-haise',
    galleryId: 'aerospace/astronauts-fred-haise',
    title: 'Fred Haise',
    description:
      'Portrait session with Apollo 13 astronaut Fred Haise, lunar module pilot on Apollo 13.',
    specs: ['Portrait', 'Historical', 'Apollo 13'],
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
