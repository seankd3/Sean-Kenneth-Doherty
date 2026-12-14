import machineFrameLabBuild from './project-updates/machine-frame-lab.json';
import marshlightSanctuaryBuild from './project-updates/marshlight-sanctuary.json';
import orbitalMechanicsBuild from './project-updates/orbital-mechanics.json';
import tenfoldBuild from './project-updates/tenfold.json';
import { astronomySummary } from './astronomy-summary';
import { siteConfig } from './site';

export type ProjectUpdate = {
  date: string;
  title: string;
  summary?: string;
  commit?: string;
};

/** What scripts/sync-play-builds.mjs records for a /play build. */
export type PlayBuild = {
  /** Full hash of the source commit the hosted build was made from. */
  commit: string;
  /** Shown in the /play bar on phones and next to the Play button: what the build needs. */
  note?: string;
  /** Recent app commits up to and including `commit`, newest first. */
  updates: ProjectUpdate[];
};

export type Project = {
  slug: string;
  title: string;
  status: string;
  summary: string;
  /** Search description (160 chars max) when the summary's first sentence is longer. */
  metaDescription?: string;
  image?: string;
  imageAlt?: string;
  /** Short typographic callouts shown in the card preview when no screenshot is attached. */
  cardStats?: Array<{ value: string; label: string }>;
  /** Public source repository. Leave unset for private code; commits then show as plain hashes. */
  sourceUrl?: string;
  /** The product's own public site. */
  liveUrl?: string;
  tags: string[];
  highlights: string[];
  updates: ProjectUpdate[];
  /** In-browser build hosted under /play/, made by scripts/sync-play-builds.mjs. */
  playUrl?: string;
  playLabel?: string;
  playNote?: string;
  build?: PlayBuild;
  /** Dedicated page outside /projects/[slug] (the astronomy dashboard). */
  detailHref?: string;
  detailLabel?: string;
};

/** Every public repo link on the project pages is built from the site's one GitHub owner. */
function githubRepo(name: string) {
  return `${siteConfig.social.github}/${name}`;
}

export function commitUrl(project: Project, commit: string) {
  return project.sourceUrl ? `${project.sourceUrl}/commit/${commit}` : undefined;
}

/** A card is listed only when a reader can check it: public code, a demo, a live site or a page of results. */
export function hasPublicArtifact(project: Project) {
  return Boolean(project.sourceUrl || project.playUrl || project.liveUrl || project.detailHref);
}

function playProject(build: PlayBuild, slug: string) {
  return { build, updates: build.updates, playUrl: `/play/${slug}/` };
}

export const projectsPage = {
  title: 'Projects',
  description:
    'Software, simulations and tools I build alongside my photography. Each one links to its code, a working build, or both.',
};

const allProjects: Project[] = [
  {
    slug: 'azimuth-photo',
    title: 'Azimuth Photo',
    status: 'In daily use',
    summary:
      'A photo library that runs on your own computer. It browses, culls, ranks and searches a large archive without uploading it anywhere. One Python program, one native window, no server.',
    image: '/images/projects/azimuth-photo.jpg',
    imageAlt: 'Azimuth Photo library grid with a folder tree and ranking panel.',
    liveUrl: 'https://azimuthphoto.com',
    tags: ['Python', 'SQLite', 'Desktop app', 'Search', 'Elo ranking'],
    highlights: [
      'Ranks photos by head-to-head picks with an Elo rating instead of star ratings.',
      'Combines text search, albums and labels, and meaning-based search into one ranked list, all on the local machine.',
      'Keyboard culling with undo for every change.',
      'azimuthphoto.com runs the library, loupe, ranking and search as live demos on real catalog data.',
    ],
    updates: [],
  },
  {
    slug: 'decam-asteroid-discovery',
    title: 'DECam Asteroid Discovery Engine & AstroOS',
    status: `${astronomySummary.totalFiled} MPC Filed · ${astronomySummary.pipeline.totalVerified.toLocaleString()} Verified`,
    detailHref: '/astronomy',
    detailLabel: 'Open Astronomy Dashboard',
    summary:
      `End-to-end archival astronomy discovery platform: Gaia DR3 native-pixel minor-planet astrometry, JPL DE440s topocentric RK4 orbit fitting, live MPChecker vetting, ADES 2022 MPC filing, and AstroOS cloud engines spanning ${astronomySummary.pipeline.multidomainBreakdown.length} astrophysical domains.`,
    cardStats: [
      {
        value: astronomySummary.pipeline.totalVerified.toLocaleString(),
        label: 'Verified discoveries',
      },
      {
        value: String(astronomySummary.pipeline.multidomainBreakdown.length),
        label: 'Astrophysical domains',
      },
      { value: String(astronomySummary.totalFiled), label: 'MPC-accepted minor planets' },
      { value: `${astronomySummary.medianRmsArcsec.toFixed(3)}"`, label: 'Median radial RMS' },
    ],
    tags: ['Python', 'PyTorch', 'Gaia DR3', 'JPL DE440s', 'DECam', 'DESI DR1', 'JWST', 'AstroOS'],
    highlights: [
      `${astronomySummary.pipeline.totalVerified.toLocaleString()} total verified discoveries: ${astronomySummary.pipeline.minorPlanetsTotal.toLocaleString()} minor planets (${astronomySummary.totalFiled} MPC-accepted AHT0007–AHT0037 with 0 faults, ${astronomySummary.pipeline.minorPlanetsQueued.toLocaleString()} queued) plus ${astronomySummary.pipeline.multidomainVerified.toLocaleString()} SIMBAD-vetted multi-domain candidates across ${astronomySummary.pipeline.multidomainBreakdown.length} domains and ${astronomySummary.pipeline.uniqueSubtypes.toLocaleString()} subtypes.`,
      `${astronomySummary.pipeline.uniqueRuns.toLocaleString()} cloud survey runs spanning ${astronomySummary.pipeline.surveyCount} public archives (${astronomySummary.pipeline.skyCoveragePct}% all-sky coverage): DECam, DESI DR1, SDSS/APOGEE, KiDS DR5, Kepler, TESS, Gaia DR3, SkyMapper DR4, CatWISE/AllWISE, LOFAR LoTSS DR2, VLASS 3 GHz, ASKAP RACS, Chandra, XMM-Newton, Swift, eROSITA, Fermi 4FGL-DR4, ESA Euclid Q1, and JWST.`,
      'Flagship breakthroughs include solar-neighborhood cold T/Y brown dwarfs (recovering WISE 0855−0714), Southern Pop-III ultra-metal-poor giants (recovering SMSS J0313−6708), dual-redshift DESI strong lenses, velocity-offset binary SMBHs, LOFAR/VLASS radio transients, and z~12 lensed JWST Cosmic Dawn galaxies.',
      `Strict scientific verification: empirical 4-shift null-sky false-alarm gates (<=5% FAR), blind positive control recovery, |b| >= 20° extragalactic cut, fail-closed SIMBAD/MPChecker vetting, and ${astronomySummary.medianRmsArcsec.toFixed(3)}" median DE440s astrometric RMS.`,
    ],
    updates: [
      {
        date: astronomySummary.pipeline.syncedUtc.slice(0, 10),
        title: `${astronomySummary.pipeline.totalVerified.toLocaleString()} verified discoveries across ${astronomySummary.pipeline.multidomainBreakdown.length} domains & ${astronomySummary.pipeline.surveyCount} archives`,
        summary:
          `Crossed ${astronomySummary.pipeline.totalVerified.toLocaleString()} verified discoveries (${astronomySummary.pipeline.multidomainVerified.toLocaleString()} SIMBAD-vetted multi-domain across ${astronomySummary.pipeline.uniqueSubtypes.toLocaleString()} subtypes + ${astronomySummary.pipeline.minorPlanetsTotal.toLocaleString()} minor planets, ${astronomySummary.totalFiled} MPC-filed) covering ${astronomySummary.pipeline.skyCoveragePct}% of the celestial sphere.`,
      },
    ],
  },
  {
    slug: 'tenfold',
    title: 'Tenfold',
    ...playProject(tenfoldBuild, 'tenfold'),
    playLabel: 'Open',
    playNote: 'Scroll, swipe or use the arrow keys to move one rung at a time.',
    status: 'Live',
    summary:
      'An interactive history of computing speed, one factor of ten per page. Each rung names the first machine to reach that speed, what it made possible, and how long it took, from three astronomers computing by hand in 1758 to the AI clusters of 2025.',
    image: '/images/projects/tenfold.png',
    imageAlt: 'Tenfold at the 10³ rung: ENIAC in 1945, with a field of base-ten blocks and the acceleration curve on punch-card paper.',
    tags: ['React', 'TypeScript', 'Canvas', 'History of computing'],
    highlights: [
      '23 rungs, from 10⁻¹ to 10²¹ operations per second, plus four projected rungs.',
      '28 record-holding machines and 56 sources, each one tap away from the figure it supports.',
      'Ten visual eras, from ledger paper to green phosphor, that change faster as the dates approach the present.',
      'One wheel notch, swipe or key press moves exactly one rung.',
    ],
  },
  {
    slug: 'obscura',
    title: 'Obscura',
    status: 'Working tool',
    summary:
      'A design tool for custom 35mm and 120 film cameras. One TOML file describes the body, lens, shutter and film gate. Obscura checks the optics and clearances, then writes STEP and DXF files for a machine shop.',
    cardStats: [
      { value: '135 / 120', label: 'Film formats' },
      { value: 'STEP + DXF', label: 'CAD outputs' },
      { value: 'TOML', label: 'Single-file spec' },
    ],
    tags: ['Python', 'CAD', 'Optics', 'Film cameras'],
    highlights: [
      'Covers 135 (full frame, half frame, panoramic) and 120 (645 to 6×17) in one spec format.',
      'Checks focus travel, lens image circle, shutter geometry and finder coverage for every lens.',
      '`obscura check` fails on a clearance or optical violation before `obscura build` writes any CAD.',
    ],
    updates: [
      {
        date: '2026-11-15',
        title: 'Universal 6×9 spec, dual-film gates and focus-travel checks',
        commit: '8ef772a',
      },
    ],
  },
  {
    slug: 'orbital-mechanics',
    title: 'Orbital Mechanics',
    ...playProject(orbitalMechanicsBuild, 'orbital-mechanics'),
    playLabel: 'Play',
    status: 'Playable',
    summary:
      'An Apollo 11 flight game on a green vector display, from trans-lunar injection to splashdown. Nine graded chapters, each with flight-director cues and real targeting and guidance.',
    image: '/images/projects/orbital-mechanics.png',
    imageAlt: 'Orbital Mechanics showing a vector Earth map, spacecraft, maneuver node editor, and navball.',
    sourceUrl: githubRepo('orbital-mechanics'),
    tags: ['TypeScript', 'Three.js', 'Orbital mechanics', 'Vite'],
    highlights: [
      'Patched-conic physics: RK4 integration in SI units, exact Kepler propagation under time warp, and a handoff between Earth and Moon spheres of influence.',
      'Flies the full Apollo stack: S-IVB, command and service module, and lunar module, with descent, ascent, rendezvous and docking.',
      'Powered descent with program alarms, a boulder field and landing-point redesignation.',
      'Real Apollo 11 air-to-ground audio at the key moments, with captions.',
    ],
  },
  {
    slug: 'marshlight-sanctuary',
    title: 'Marshlight Sanctuary',
    ...playProject(marshlightSanctuaryBuild, 'marshlight-sanctuary'),
    playLabel: 'Play',
    playNote: 'Two-thumb controls on a phone. Keyboard or click-to-walk on a desktop.',
    status: 'Playable',
    summary:
      'A small farming and building game. You play a capybara restoring an overgrown riverside into a home for rescued guinea pigs, chinchillas and degus.',
    image: '/images/projects/marshlight-sanctuary.png',
    imageAlt: 'Marshlight Sanctuary pixel-art scene with capybara caretakers, a guinea pig, cottages, flowers, and a river.',
    tags: ['TypeScript', 'Canvas', 'Pixel art', 'Mobile'],
    highlights: [
      'Clear habitats, build paths, fences and shelters, and move three residents in.',
      'Four seasons with deterministic weather, crops that grow over several days, and river fishing.',
      'Villagers keep daily schedules that change with the weather, plus a weekly event calendar.',
      'Phone controls with a thumb stick, a context action button and tap-to-walk.',
    ],
  },
  {
    slug: 'machine-frame-lab',
    title: 'Machine Frame Lab',
    ...playProject(machineFrameLabBuild, 'machine-frame-lab'),
    playLabel: 'Open',
    playNote: 'Compare extrusion stacks, mode shapes and safe spindle speeds.',
    status: 'Working tool',
    summary:
      'A browser tool for sizing the frame of a CNC machine. It compares aluminum extrusion, rail and fill choices against deflection and vibration limits you set, and exports the analysis as JSON.',
    image: '/images/projects/machine-frame-lab.png',
    imageAlt: 'Machine Frame Lab showing extrusion inputs, finite-element mode shapes, design criteria, and resonance analysis.',
    sourceUrl: githubRepo('machine-frame-lab'),
    tags: ['TypeScript', 'React', 'Finite elements', 'Modal analysis'],
    highlights: [
      'Euler-Bernoulli beam elements with consistent mass matrices and a point mass for the carriage.',
      'Tested against closed-form solutions for simply supported, fixed-fixed and cantilever beams.',
      'Checks spindle and tooth-pass frequencies against the first modes and suggests safer RPM bands.',
      '25 extrusion profiles, custom section properties, and shareable configurations.',
    ],
  },
  {
    slug: 'openreviews',
    title: 'OpenReviews',
    status: 'Prototype',
    summary: 'Self-hosted review widget. You keep the data. Docker Compose setup.',
    sourceUrl: githubRepo('open-reviews'),
    tags: ['Self-hosted', 'Docker Compose', 'Web'],
    highlights: [
      'Stores reviews in a SQLite database on your own server and shows them on your site with an embeddable widget.',
    ],
    updates: [],
  },
];

/** Projects with something a reader can check. The rest stay in the data until they have one. */
export const projects = allProjects.filter(hasPublicArtifact);
