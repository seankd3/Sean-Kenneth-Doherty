import orbitalMechanicsUpdates from './project-updates/orbital-mechanics.json';
import { astronomySummary } from './astronomy-summary';
import { siteConfig } from './site';

export type ProjectUpdate = {
  date: string;
  title: string;
  summary: string;
  commit?: string;
  commits?: string[];
};

export type ProjectLink = {
  label: string;
  href: string;
};

export type Project = {
  slug: string;
  title: string;
  eyebrow: string;
  status: string;
  summary: string;
  /** Search description (160 chars max) when the summary's first sentence is longer. */
  metaDescription?: string;
  image?: string;
  imageAlt?: string;
  /** Short typographic callouts shown in the card preview when no screenshot is attached. */
  cardStats?: Array<{ value: string; label: string }>;
  sourceUrl?: string;
  tags: string[];
  highlights: string[];
  updates: ProjectUpdate[];
  links?: ProjectLink[];
  /** In-browser playable/interactive build, hosted under /play/. */
  playUrl?: string;
  playLabel?: string;
  playNote?: string;
  /** Dedicated route outside /projects/[slug] (e.g. /projects/photoarchive or /openreviews). */
  detailHref?: string;
  detailLabel?: string;
};

export const projectsPage = {
  title: 'Projects',
  subtitle: 'Working Projects',
  description:
    'Software, astronomy pipelines, camera engineering, and interactive simulations built alongside my photography work.',
};

export const projects: Project[] = [
  {
    slug: 'photoarchive',
    title: 'Azimuth',
    eyebrow: 'Media System · Photo / Video / Astro / Android',
    status: 'In active use',
    summary:
      'Formerly photoArchive — now unified as One Azimuth: a local-first media system for stills, camera footage, astrophotography, and mobile sync. Keeps every original authoritative, records every decision in an oplog, and computes everything else from those two.',
    image: '/images/photoarchive/library-grid.jpg',
    imageAlt: 'Azimuth (photoArchive) library grid showing curated landscapes with folder tree and ranking panels.',
    sourceUrl: `${siteConfig.social.github}/Azimuth`,
    detailHref: '/projects/photoarchive',
    detailLabel: 'photoArchive Tour',
    tags: ['Native Desktop', 'Python', 'SQLite', 'RAW Darkroom', 'Kotlin / Compose', 'Astrophotography'],
    highlights: [
      '151,000+ active stills in the author’s working catalog with Elo taste ranking and three-engine search.',
      'Unified monorepo spanning photo/ (Darkroom RAW engine, Meridian tone curves & color wheels, tethered Capture), video/, astro/, android/, design/, and site/.',
      'Native Kotlin + Jetpack Compose Android companion with offline library browsing, decision oplog sync, and GPX tracks.',
      'Dedicated live data-driven product showcase at azimuthphoto.com built directly from real catalog exports.',
    ],
    updates: [
      {
        date: '2026-12-02',
        title: 'One Azimuth: native Meridian curves, color wheels & Android parity',
        summary:
          'Consolidated photo, video, astro, tethered Capture, design system, and Kotlin Android companion into the One Azimuth monorepo with native Meridian tone-curve and color-grading wheels.',
        commit: '3d5666ae',
      },
    ],
    links: [
      {
        label: 'azimuthphoto.com',
        href: 'https://azimuthphoto.com',
      },
      {
        label: 'Development Log',
        href: '/projects/photoarchive/devlog',
      },
      {
        label: 'Source',
        href: `${siteConfig.social.github}/Azimuth`,
      },
    ],
  },
  {
    slug: 'decam-asteroid-discovery',
    title: 'DECam Asteroid Discovery Engine & AstroOS',
    eyebrow: 'Astronomy / Multi-Domain Discovery Pipeline',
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
    playUrl: '/play/tenfold/',
    playLabel: 'Open App',
    playNote: 'Interactive essay — scroll, swipe, or use arrow keys to glide rung by rung.',
    eyebrow: 'Interactive / History of Computing',
    status: 'Live',
    summary:
      'Computing power, one factor of ten at a time. Each page is one rung on the frontier: the machine that first reached that speed, what it made possible, and how long it took to get there, from three astronomers computing by hand in 1758 to the AI clusters of 2025.',
    image: '/images/projects/tenfold.png',
    imageAlt: 'Tenfold at the 10³ rung: ENIAC in 1945, with a field of base-ten blocks and the acceleration curve on punch-card paper.',
    tags: ['React', 'TypeScript', 'Canvas', 'Data Story', 'History of Computing'],
    highlights: [
      '23 rungs, from 10⁻¹ to 10²¹ operations per second, plus four projected rungs bracketed by two paces.',
      'Every figure is sourced: 28 record-holding machines, 33 unlocks, and 56 sources, each one a tap away.',
      'Ten era themes — from ledger paper to green phosphor to near-black glow — arriving faster toward the present.',
      'Magnetic paging: one wheel notch, swipe, or key glides to the next rung on the ladder, flying past skipped rungs mid-glide.',
    ],
    updates: [
      {
        date: '2026-10-12',
        title: 'Frontier-only edition & magnetic paging',
        summary:
          'Focused Tenfold exclusively on frontier computing machines with desktop hero cards, relative asset paths for standalone hosting, and magnetic paging that glides cleanly past skipped rungs.',
        commit: 'ee08f69',
      },
    ],
  },
  {
    slug: 'obscura',
    title: 'Obscura',
    eyebrow: 'Hardware / Film Camera CAD',
    status: 'Working tool',
    summary:
      'Spec-driven design-engineering toolkit for custom 35mm and 120 medium-format film cameras. Describe a camera body, lens, shutter, and film gate in one TOML file; Obscura validates optics and clearances, then emits machine-shop STEP, DXF, and drawings.',
    cardStats: [
      { value: '135 / 120', label: 'Film formats' },
      { value: '6×9', label: 'Universal spec' },
      { value: 'STEP + DXF', label: 'CAD outputs' },
      { value: 'TOML', label: 'Single-file spec' },
    ],
    tags: ['Python', 'CAD', 'Optics', 'Film Cameras', 'STEP / DXF', 'Engineering'],
    highlights: [
      'Single-file TOML camera specs covering 135 (full, half, pano) and 120 (645 through 6×17), plus dual-film checks behind the same gate.',
      'Automated optical and mechanical verification: focus travel, lens image circle, shutter geometry, and finder coverage across every lens.',
      'CI-style `obscura check` gate that fails on clearance or optical violations before `obscura build` emits shop-ready CAD files.',
    ],
    updates: [
      {
        date: '2026-11-15',
        title: 'Universal 6×9 spec, dual-film gates & focus-travel checks',
        summary:
          'Added the Universal 6×9 camera specification, multi-format alt-film checks behind a shared gate, and per-lens focus travel and finder coverage validation.',
        commit: '8ef772a',
      },
    ],
  },
  {
    slug: 'orbital-mechanics',
    playUrl: '/play/orbital-mechanics/',
    playLabel: 'Play',
    title: 'Orbital Mechanics',
    eyebrow: 'Simulation / Game',
    status: 'Active prototype',
    metaDescription:
      'A retro vector-display orbital mechanics simulator: fly the full Apollo stack from Earth orbit to lunar landing, ascent, and docking.',
    summary:
      'A retro CRT vector-display orbital mechanics simulator: full Apollo stack (S-IVB, CSM, and LM) on patched-conic physics with maneuver nodes, trans-lunar flights, powered lunar touchdown, ascent, rendezvous, and hard-docking on a green-phosphor mission-control console.',
    image: '/images/projects/orbital-mechanics.png',
    imageAlt: 'Orbital Mechanics showing a vector Earth map, spacecraft, maneuver node editor, and navball.',
    sourceUrl: `${siteConfig.social.github}/orbital-mechanics`,
    tags: ['Three.js', 'Orbital Mechanics', 'Apollo CSM + LM', 'Vector UI', 'TypeScript'],
    highlights: [
      'Full Apollo stack: S-IVB trans-lunar injection, LM undocking, powered lunar descent and touchdown, ascent, rendezvous, and hard-docking with the CSM.',
      'Patched-conic physics: SI-unit RK4 + exact Kepler on-rails time warp to 100,000× and SOI handoff to a kinematic Moon.',
      'Maneuver node editor with TIG/prograde/normal/radial planning, predicted orbit, and finite auto-aligned burns.',
      'Real HYG star catalog and Natural Earth coastlines on a green-phosphor vector globe.',
    ],
    updates: orbitalMechanicsUpdates,
    links: [
      {
        label: 'Source',
        href: `${siteConfig.social.github}/orbital-mechanics`,
      },
      {
        label: 'Commit History',
        href: `${siteConfig.social.github}/orbital-mechanics/commits/main`,
      },
    ],
  },
  {
    slug: 'marshlight-sanctuary',
    playUrl: '/play/marshlight-sanctuary/',
    playLabel: 'Play',
    playNote: 'Two-thumb controls on phone; keyboard, click-to-walk, tile building, town schedules, fishing, and garden loop on desktop.',
    title: 'Marshlight Sanctuary',
    eyebrow: 'Game / Cozy Simulation',
    status: 'Playable build',
    metaDescription:
      'A cozy wetland restoration game where capybara caretakers turn an overgrown riverside into a sanctuary for small animals.',
    summary:
      'A cozy wetland restoration game where capybara caretakers turn an overgrown riverside into a safe sanctuary for guinea pigs, chinchillas, degus, and other small residents.',
    image: '/images/projects/marshlight-sanctuary.png',
    imageAlt: 'Marshlight Sanctuary pixel-art scene with capybara caretakers, a guinea pig, cottages, flowers, and a river.',
    tags: ['Cozy Game', 'Pixel Art', 'Canvas', 'TypeScript', 'Mobile'],
    highlights: [
      'Multi-resident sanctuary arcs: clear habitats, build paths/fences/beds/shelters, and welcome Pip, Mochi, and Bean home.',
      'Four-season calendar with deterministic weather, rainy-day auto-watering, three crop economies, and riverbank fishing.',
      'Weather-aware NPC schedules, daily gifts, ten-heart neighbor ledger, and a seven-day playable town-event rhythm with Web Audio cues.',
      'Purpose-built phone controls with an analog thumb stick, context-aware action button, safe-area layout, and tap-to-walk.',
    ],
    updates: [
      {
        date: '2026-07-25',
        title: 'River fishing activity',
        summary:
          'Added a fifth Rod tool and a riverbank fishing loop with deterministic weather/time catches, energy cost, coin value, daily earnings, touch labels, and regression coverage.',
        commit: '27646ea',
      },
      {
        date: '2026-07-25',
        title: 'Events become playable',
        summary:
          'Connected every calendar moment to a world location and once-per-day participation reward, with themed resources or reputation, completion feedback, and save-safe daily reset behavior.',
        commit: '265630e',
      },
      {
        date: '2026-07-25',
        title: 'Town events and richer sound',
        summary:
          'Added a repeating event calendar with lantern walks, clinic rain days, river picnics, garden swaps, workshop open houses, and the Marshlight Gathering, plus distinct audio cues for gifts, welcomes, and celebrations.',
        commit: 'c036221',
      },
      {
        date: '2026-07-25',
        title: 'More residents, more reasons to build',
        summary:
          'Extended the sanctuary beyond Pip: Chinchilla Lookout and Degu Burrow now support clear, build, care, and welcome arcs for Mochi and Bean, with resident dialogue, reputation, ledger status, and save-safe progression.',
        commit: 'f9a3385',
      },
      {
        date: '2026-07-25',
        title: 'Living town life and richer pixel art',
        summary:
          'Added weather-aware NPC routines, contextual dialogue, daily gifts, a ten-heart neighbor ledger, direction-aware movement, and a denser handmade pixel-art environment with flowers, lanterns, river life, gardens, and roof details.',
        commit: 'df7601e',
      },
      {
        date: '2026-07-25',
        title: 'Gardens, weather, and a real daily rhythm',
        summary:
          'Connected the tile builder to a multi-day farming loop with three crops, watering and pixel growth stages, harvest income, a seed market, four 28-day seasons, deterministic weather, rainy-day watering, and nightly earnings.',
        commit: 'ebc7693',
      },
      {
        date: '2026-07-25',
        title: 'Pixel world and sanctuary building',
        summary:
          'Converted the marsh to a deterministic tile-rendered landscape, locked the camera to Clover, and added a persistent building mode with four placeable sanctuary pieces across keyboard, mouse, and touch.',
        commit: '83fd2fe',
      },
      {
        date: '2026-07-25',
        title: 'Mobile controls and cozy pixel-art world',
        summary:
          'Rebuilt the game around two-thumb phone play, split the renderer into focused scene modules, and upgraded the sanctuary with expressive characters, layered scenery, animated water, charming buildings, and readable construction states.',
        commit: '9de5d3e',
      },
    ],
    links: [],
  },
  {
    slug: 'machine-frame-lab',
    title: 'Machine Frame Lab',
    playUrl: '/play/machine-frame-lab/',
    playLabel: 'Open App',
    playNote: 'Runs in your browser — compare extrusion stacks, modal shapes, and safer-RPM bands.',
    eyebrow: 'Engineering / Simulation',
    status: 'Working tool',
    summary:
      'A preliminary machine-frame engineering workbench for comparing aluminum extrusion, rail, and fill stacks against explicit design limits. It solves static and modal beam response, checks spindle and tooth-pass resonance, and exports a traceable analysis record.',
    image: '/images/projects/machine-frame-lab.png',
    imageAlt: 'Machine Frame Lab engineering workstation showing extrusion inputs, finite-element mode shapes, design criteria, and resonance analysis.',
    sourceUrl: `${siteConfig.social.github}/machine-frame-lab`,
    tags: ['Finite Elements', 'Modal Analysis', 'Machine Design', 'TypeScript', 'React'],
    highlights: [
      'Assembled Euler-Bernoulli stiffness and consistent mass matrices with a point carriage mass and numerically solved mode shapes.',
      'Focused verification against closed-form simply supported, fixed-fixed, and cantilever beam solutions.',
      'Editable deflection, first-mode, and modal-separation limits with a controlling-criterion verdict and safer-RPM guidance.',
      'Twenty-five seeded extrusion profiles, custom section-property intake, shareable configurations, and exportable JSON analysis reports.',
    ],
    updates: [
      {
        date: '2026-07-10',
        title: 'Finite-element modal solver and design qualification',
        summary:
          'Replaced analytical modal shortcuts with a generalized finite-element eigenproblem, added explicit acceptance criteria and model-confidence guidance, rebuilt the resonance view around operating decisions, and verified the workflow at desktop and phone widths.',
        commit: 'b065804',
      },
    ],
    links: [
      {
        label: 'Source',
        href: `${siteConfig.social.github}/machine-frame-lab`,
      },
    ],
  },
  {
    slug: 'openreviews',
    title: 'OpenReviews',
    eyebrow: 'Software / Open Source',
    status: 'Live showcase',
    summary:
      'An open-source, self-hosted alternative to paywalled customer-review widgets — own your verified review data, embed lightweight cards, and skip recurring SaaS fees.',
    detailHref: '/openreviews',
    detailLabel: 'View Showcase',
    sourceUrl: `${siteConfig.social.github}/open-reviews`,
    cardStats: [
      { value: 'MIT', label: 'Open source' },
      { value: 'Self-hosted', label: 'Zero SaaS lock-in' },
      { value: 'Embed', label: 'Drop-in widget' },
      { value: 'JSON-LD', label: 'Schema ready' },
    ],
    tags: ['Open Source', 'Self-Hosted', 'Review Widget', 'Web'],
    highlights: [
      'Own your customer reviews without monthly seat or impression tiers.',
      'Embeddable review widget preview and side-by-side comparison live at /openreviews.',
    ],
    updates: [],
    links: [
      {
        label: 'Source',
        href: `${siteConfig.social.github}/open-reviews`,
      },
    ],
  },
];
