/**
 * Résumé content: the single source for /resume/ and its PDF.
 *
 * The page renders this file. scripts/build-resume-pdf.mjs prints that page and stamps
 * the PDF with a hash of its inputs; scripts/check-resume-pdf.mjs fails the build
 * when the committed PDF no longer matches them.
 * Public only: no phone number, customer names, internal identifiers,
 * production data or private links.
 */

import { resumePdfPath } from './site';

/** Links are absolute so they work the same on the page and in the PDF. */
export type ResumeHref = `https://${string}` | `mailto:${string}`;
export type ResumeLink = { label: string; href: ResumeHref };

/** Diagrams are drawn from data, never from screenshots of an employer's system. */
export type ResumeFigure =
  | {
      kind: 'flow';
      caption: string;
      steps: string[];
    }
  | {
      kind: 'compare';
      caption: string;
      rows: { label: string; before: number; after: number; beforeLabel?: string; afterLabel?: string; unit: string }[];
    }
  | {
      kind: 'stats';
      caption: string;
      stats: { value: string; label: string }[];
    };

/** What a reader sees after clicking into an item. */
export type ResumeStory = {
  problem: string;
  built: string[];
  verification: string[];
  figure?: ResumeFigure;
  links?: ResumeLink[];
};

export type ResumeItem = {
  /** Stable anchor, so /resume/#id opens this item. */
  id: string;
  /** Short lead-in title for scannability. */
  lead?: string;
  /** The résumé line. This is what prints. */
  summary: string;
  /** Expand on first paint on screen (still prints collapsed in the PDF). */
  defaultOpen?: boolean;
  story?: ResumeStory;
};

export type ResumeRole = {
  id: string;
  org: string;
  orgNote?: string;
  title: string;
  place: string;
  dates: string;
  items: ResumeItem[];
};

export type ResumeProject = ResumeItem & {
  name: string;
  tagline: string;
  href: ResumeHref;
  hrefLabel: string;
};

export type HighlightCard = {
  metric: string;
  label: string;
  href: `#${string}`;
};

export type EarlierGroup = {
  label: string;
  detail: string;
};

const site = 'https://seankennethdoherty.com';
const github = 'https://github.com/seankd3';
const azimuthSite = 'https://azimuthphoto.com';

export const resume = {
  person: {
    name: 'Sean Doherty',
    legalName: 'Sean Kenneth Doherty',
    title: 'Forward Deployed Engineer & Systems Builder',
    location: 'Austin, TX',
    availability: 'Open to relocation and travel',
    email: 'seandohertyphotos@gmail.com',
    emailHref: 'mailto:seandohertyphotos@gmail.com' as ResumeHref,
    github: github as ResumeHref,
    azimuthSite: azimuthSite as ResumeHref,
    url: `${site}/resume/` as ResumeHref,
    /** A site asset, not a link: relative so preview builds serve their own copy. */
    pdfFile: resumePdfPath,
  },

  intro: [
    'I led the shop-floor software technicians at Loombotic use every day, from the Austin wire harness factory’s first weeks through a live data-model cutover. Before that, I built and tested flight avionics harnesses at SpaceX and Firefly Aerospace.',
    'I learn fast, work directly beside the people using the software, and direct AI coding agents to design, build, test, and ship production systems. Outside work, I build local-first systems software from scratch: a 4,000-commit Rust, Python, and Android photo and AI platform for 150,000+ photos, an archival astronomy pipeline that has reported 124 tracklets to the IAU Minor Planet Center, and low-level C and Linux tools.',
  ],

  highlights: [
    {
      metric: '10 s to under 0.35 s',
      label: 'Core factory work-queue read on production data copy',
      href: '#work-queue-speedup',
    },
    {
      metric: '4,000+ commits',
      label: 'Azimuth: Rust, Python & Android local AI platform',
      href: '#azimuth',
    },
    {
      metric: 'Flight hardware',
      label: 'SpaceX Starship & Firefly avionics harnesses',
      href: '#firefly-heading',
    },
    {
      metric: '124 tracklets',
      label: 'Archival observations submitted to the IAU MPC',
      href: '#astronomy',
    },
  ] satisfies HighlightCard[],

  roles: [
    {
      id: 'loombotic',
      org: 'Loombotic',
      orgNote: 'Wire harness manufacturing startup',
      title: 'Forward Deployed Engineer',
      place: 'Austin, TX',
      dates: 'Sep – Dec 2026',
      items: [
        {
          id: 'shop-floor-software',
          lead: 'Shop-floor software & AI-directed delivery:',
          summary:
            'Led the software that technicians at a new US wire harness factory use at their workstations every day, starting in the factory’s first weeks of production. Directed AI coding agents to design, build, test, and release that software, setting the goals and making the product decisions.',
          story: {
            problem:
              'A new factory needed daily workstation software built and refined alongside active production from its first weeks.',
            built: [
              'Owned the product goals, technical decisions, and release cadence for the shop-floor software technicians use at their workstations every day.',
              'Directed AI coding agents to design, implement, test, and release changes across the in-house application.',
            ],
            verification: [
              'Shipped continuously into daily technician use across the Austin factory’s early production months.',
            ],
          },
        },
        {
          id: 'data-model-cutover',
          lead: 'Transactional data model & live cutover:',
          summary:
            'Redesigned the factory’s production data model around one transactional record of floor activity, wrote its specification, and moved live production onto it in November 2026 with open orders carried across.',
          defaultOpen: true,
          story: {
            problem:
              'Production activity needed one coherent transactional record rather than older schemas split across the in-house ERP.',
            built: [
              'Designed a unified transactional data model capturing floor activity in one record and wrote its specification.',
              'Moved live production onto the new model in November 2026 with open orders carried across.',
            ],
            verification: [
              'Live production moved onto the new transactional model in November 2026 with open orders carried across.',
            ],
            figure: {
              kind: 'flow',
              caption: 'Migration from legacy schemas to one transactional record of floor activity.',
              steps: [
                'Legacy schemas',
                'Transactional data-model spec',
                'Nov 2026 live cutover (open orders carried)',
              ],
            },
          },
        },
        {
          id: 'work-queue-speedup',
          lead: 'Core work-queue performance:',
          summary:
            'Made a core work queue faster: its read went from about 10 seconds to under 0.35 seconds, measured on a copy of production data before release.',
          story: {
            problem:
              'A core work queue took about 10 seconds to read, slowing daily workstation use.',
            built: [
              'Optimized the core work-queue read path so latency dropped from about 10 seconds to under 0.35 seconds.',
            ],
            verification: [
              'Measured before release on a copy of production data (about 10 seconds down to under 0.35 seconds).',
            ],
            figure: {
              kind: 'compare',
              caption: 'Core work-queue read latency measured on a copy of production data before release.',
              rows: [
                {
                  label: 'Core work-queue read (production data copy)',
                  before: 10,
                  after: 0.35,
                  beforeLabel: '~10',
                  afterLabel: '<0.35',
                  unit: ' s',
                },
              ],
            },
          },
        },
        {
          id: 'legacy-erp-retirement',
          lead: 'Legacy ERP retirement:',
          summary:
            'Retired the legacy screens of the in-house ERP, about 41,000 lines, after checking that nothing had written to their tables in 90 days.',
          story: {
            problem:
              'Unused legacy screens in the in-house ERP added maintenance surface once active work no longer depended on them.',
            built: [
              'Verified that nothing had written to the legacy screens’ tables for 90 days, then retired roughly 41,000 lines of unused ERP screens.',
            ],
            verification: [
              'Confirmed nothing had written to the legacy tables for 90 days before removing the screens.',
            ],
          },
        },
        {
          id: 'quality-compliance',
          lead: 'IPC/WHMA-A-620 inspection & ISO 9001 audit records:',
          summary:
            'Built final inspection to IPC/WHMA-A-620 with the clause recorded against each finding, and added the traceability, calibration, training, and nonconformance records reviewed by the company’s ISO 9001 internal audit.',
          story: {
            problem:
              'Quality findings needed standard-backed clause tracking, and an internal ISO 9001 audit required structured traceability, calibration, training, and nonconformance records in the software.',
            built: [
              'Built the final inspection workflow around IPC/WHMA-A-620 criteria, recording the applicable clause against each finding.',
              'Added software records for traceability, equipment calibration, operator training, and nonconformance tracking.',
            ],
            verification: [
              'Traceability, calibration, training, and nonconformance records were reviewed during the company’s ISO 9001 internal audit (software scope only; no IPC or ISO certification or audit result is claimed).',
            ],
          },
        },
        {
          id: 'ste-operator-text',
          lead: 'ASD-STE100 Simplified Technical English:',
          summary:
            'Rewrote the text technicians read on screen to ASD-STE100 Simplified Technical English, with an automated check enforcing the standard on new text.',
          story: {
            problem:
              'Ambiguous or inconsistent on-screen wording slows technicians down and introduces avoidable interpretation errors.',
            built: [
              'Rewrote workstation-facing UI copy to follow ASD-STE100 Simplified Technical English.',
              'Added an automated check so new on-screen text stays compliant as features ship.',
            ],
            verification: [
              'Automated check runs on newly added technician-facing copy to prevent regressions.',
            ],
          },
        },
      ],
    },
    {
      id: 'firefly',
      org: 'Firefly Aerospace',
      title: 'Avionics Production Technician II',
      place: 'Texas',
      dates: 'Sep 2025 – 2026',
      items: [
        {
          id: 'firefly-harnesses',
          summary: 'Assembled, inspected, and tested launch vehicle avionics harnesses against flight engineering drawings.',
        },
        {
          id: 'firefly-tool',
          summary:
            'Prototyped a React visual harness-design tool with a wire catalog, multicore routing, and automatic bills of materials.',
        },
      ],
    },
    {
      id: 'spacex',
      org: 'SpaceX',
      title: 'Avionics Build Technician',
      place: 'Starbase, TX',
      dates: 'Feb – Aug 2025',
      items: [
        {
          id: 'spacex-harnesses',
          summary:
            'Built and tested Starship flight avionics harnesses; used schematics, multimeters, oscilloscopes, and continuity testers to isolate wiring faults.',
        },
        {
          id: 'spacex-drawings',
          summary: 'Flagged engineering drawing discrepancies for review and mentored junior technicians on electrical troubleshooting.',
        },
      ],
    },
    {
      id: 'launch-media',
      org: 'NASASpaceFlight and WAI Media',
      title: 'Photographer and Videographer',
      place: 'Starbase, TX',
      dates: '2023 – 2025',
      items: [
        {
          id: 'camera-systems',
          summary: 'Engineered off-grid camera systems with custom mounts, power management, and networked remote controls for high-speed orbital launch coverage.',
          story: {
            problem: 'An orbital launch gives you one chance; remote cameras near the pad must run unattended off-grid and trigger reliably.',
            built: [
              'Fabricated custom mounts and integrated off-grid power, networking, remote tracking, and high-speed triggering systems.',
              'Captured and edited high-speed stills and video for launch coverage.',
            ],
            verification: ['Published in my aerospace portfolio.'],
            links: [{ label: 'Aerospace portfolio', href: `${site}/aerospace/` }],
          },
        },
      ],
    },
  ] satisfies ResumeRole[],

  projects: [
    {
      id: 'azimuth',
      name: 'Azimuth',
      tagline: 'Local-first Rust, Python & Android media platform replacing Lightroom Classic + Google Photos',
      href: azimuthSite,
      hrefLabel: 'azimuthphoto.com',
      summary:
        'Built over 3+ years (4,087 commits) for a 150,000+ photo archive with zero cloud uploads: Rust peer & RAW darkroom engine, SIMD vector search & local ONNX AI, Kotlin/Jetpack Compose Android companion, USB focus-stacking, agent-driven video toolkit, and GPU sky stacker.',
      story: {
        problem:
          'Managing a 150,000+ photo and video archive meant choosing between slow cloud lock-in (Google Photos) or legacy desktop tools (Lightroom Classic) with no local semantic AI, no cross-machine sync, and no native mobile RAW workflow.',
        built: [
          'Rust peer engine & RAW Darkroom (azimuth-peer, darkroom, catalog): lock-free Arc<CatalogSnapshot> serving 144k+ photo libraries with sub-millisecond hot reads, bounded RAM LRU preview cache (< 1 ms warm hits + async pre-warming), append-only JSONL decision oplog syncing across desktop and mobile in < 2 ms, scoped SHA-256 device pairing, and a shared Rust RAW development engine (Lightroom XMP vocabulary) compiled for both desktop and Android.',
          'Local AI, SIMD vector search & ranking: Rayon-parallelized 8-wide unrolled SIMD dot-product top-K vector search over contiguous f32 embeddings, local SigLIP2 text-tower ONNX Runtime semantic search (CUDA + CPU fallback), offline EmbeddingGemma 2 mobile vector index, local GPU face clustering (InsightFace), active-learning labels, and Elo pairwise ranking (Refine).',
          'Native Android companion (Kotlin + Jetpack Compose): offline library browsing, on-device Live Develop powered by the Rust Darkroom engine, decision oplog convergence, streaming BLAKE2b-256 verified camera backup, and GPX 1.1 field track recording.',
          'Hardware capture, video & sky: USB tethered camera focus-stacking (libgphoto2 with live subject tracking and automated focus sweep); agent-driven video editor (azimuth-video, public) with stale-analysis JSON sidecars, Parakeet speech transcription, TitaNet speaker diarization, and GPU grade verification; multi-night GPU astrophotography plate-solving and stacking (AzimuthAstro).',
        ],
        verification: [
          '4,087 commits and 1,100+ pull requests across the unified monorepo, running daily on a real 150,000+ photo archive.',
          'Live interactive web demo at azimuthphoto.com runs real catalog exports, live pixel histograms, real Elo calculations, and recorded semantic search results.',
        ],
        figure: {
          kind: 'stats',
          caption: 'Azimuth local-first platform metrics across desktop, peer sync, and Android.',
          stats: [
            { value: '4,087', label: 'commits across Rust, Python, Kotlin & Web' },
            { value: '150,000+', label: 'photos in live local archive' },
            { value: '< 1 ms', label: 'warm RAM-cached preview & hot catalog reads' },
            { value: '0 bytes', label: 'uploaded to third-party servers' },
          ],
        },
        links: [
          { label: 'Live interactive demo (azimuthphoto.com)', href: azimuthSite },
          { label: 'Azimuth Video on GitHub', href: `${github}/azimuth-video` },
        ],
      },
    },
    {
      id: 'astronomy',
      name: 'Archival Astronomy Pipeline & IAU MPC Data Release',
      tagline: 'Gaia DR3 astrometry pipeline on archival DECam & CFHT survey pixels',
      href: `${site}/astronomy/`,
      hrefLabel: 'seankennethdoherty.com/astronomy',
      summary:
        'Built an archival image pipeline measuring positions of 124 moving solar-system objects against Gaia DR3 on original DECam and CFHT pixels; submitted all 124 tracklets to the IAU Minor Planet Center in 19 files, all accepted for processing with no errors.',
      story: {
        problem:
          'Public archival telescope surveys contain unreported moving objects whose precise astrometric positions must be measured directly on raw FITS pixels and formatted to IAU standards.',
        built: [
          'Built a pipeline to detect moving candidates, calibrate astrometry against Gaia DR3 on the original pixels, and generate compliant IAU Minor Planet Center submissions.',
          'Published the complete open dataset, blink comparisons, tables, and MPC receipts on the web and GitHub.',
        ],
        verification: [
          'The IAU Minor Planet Center accepted all 19 submission files (124 tracklets) for processing with no errors; all receipts and data tables are published openly (original survey teams credited as observers).',
        ],
        links: [
          { label: 'Interactive atlas & receipts', href: `${site}/astronomy/` },
          { label: 'Data release on GitHub', href: `${github}/astro-discoveries` },
        ],
      },
    },
    {
      id: 'linux-systems',
      name: 'Omarchy Live Themes & ARM64 Linux Enablement',
      tagline: 'GLSL reactive desktop shaders, safe upgrade tooling & ARM64 kernel/ACPI fixes',
      href: `${github}/omarchy-live-themes`,
      hrefLabel: 'github.com/seankd3/omarchy-live-themes',
      summary:
        'Built real-time GLSL reactive desktop themes and a non-destructive installer for 24 stock Omarchy Linux themes, plus ARM64 Linux hardware enablement (kernel patches, ACPI fixes, NVIDIA RTX Spark setup, thermal/power monitoring).',
      story: {
        problem:
          'Bringing up new ARM64 laptop hardware on Linux requires kernel and ACPI fixes, and desktop theme packs often clobber user settings or fail ungracefully on upgrade and removal.',
        built: [
          'Authored real-time GLSL desktop shaders and engineered an installer that preserves user themes, local overrides, and history across installs, upgrades, and full stock restoration.',
          'Documented and scripted ARM64 Linux enablement for the ASUS ProArt P16 (NVIDIA RTX Spark N1X), covering kernel patches, ACPI fixes, driver setup, and thermal/power monitoring.',
        ],
        verification: [
          'Added automated upgrade and recovery checks for unreadable settings; both repositories and commit history are public on GitHub.',
        ],
        links: [
          { label: 'omarchy-live-themes', href: `${github}/omarchy-live-themes` },
          { label: 'asus-proart-p16-rtx-spark-linux', href: `${github}/asus-proart-p16-rtx-spark-linux` },
        ],
      },
    },
    {
      id: 'systems-c',
      name: 'ML Embeddings & Game Boy Color ROM From Scratch in C',
      tagline: 'Zero-dependency C implementations for machine learning and constrained hardware',
      href: `${github}/embeddings-from-scratch-in-c`,
      hrefLabel: 'github.com/seankd3/embeddings-from-scratch-in-c',
      summary:
        'Implemented word2vec and a CLIP-style image/text embedding model in plain C with zero ML frameworks, plus a 32 KB Game Boy Color 2048 ROM in C with cartridge battery SRAM saves running on real hardware.',
      story: {
        problem:
          'Building from bare C without frameworks forces first-principles understanding of memory layout, gradient updates, and tight hardware constraints.',
        built: [
          'Wrote word2vec and a compact CLIP-style multimodal image/text model in plain C with no external ML libraries.',
          'Wrote a complete 2048 game for the Game Boy Color fitting inside a 32 KB ROM with battery-backed cartridge SRAM persistence.',
        ],
        verification: [
          'Both projects are open source on GitHub; gb-2048 verified running on real Game Boy Color hardware.',
        ],
        links: [
          { label: 'embeddings-from-scratch-in-c', href: `${github}/embeddings-from-scratch-in-c` },
          { label: 'gb-2048', href: `${github}/gb-2048` },
        ],
      },
    },
  ] satisfies ResumeProject[],

  skills: [
    {
      area: 'Languages & Systems',
      items: 'Rust, Python, TypeScript, C, Kotlin, SQL (PostgreSQL, SQLite), GLSL, Linux (ARM64, kernel/ACPI, systemd), Git',
    },
    {
      area: 'AI, Search & Verification',
      items: 'SIMD vector similarity, ONNX Runtime (CUDA/CPU), SigLIP2, EmbeddingGemma, InsightFace, Parakeet ASR, coding agent orchestration, MCP, Playwright/browser E2E testing',
    },
    {
      area: 'Web, Desktop & Mobile',
      items: 'React, Vue, Next.js, Jetpack Compose (Android), native desktop (Rust, Qt/QML), HTTP/peer oplog sync',
    },
    {
      area: 'Hardware & Manufacturing',
      items: 'Flight wire harnesses, schematics, oscilloscopes, microcontrollers, KiCad, libgphoto2, CAD, CNC, 3D printing, ERP/MES, IPC/WHMA-A-620, ISO 9001 quality records, ASD-STE100',
    },
  ],

  education: [
    {
      school: 'Camden County College',
      detail: 'Engineering Science coursework in machining, CAD and programming',
      dates: '2017 – 2019',
    },
  ],

  earlier: [
    {
      label: 'SeanDohertyPhotos (Founder, 2020 – 2025):',
      detail: 'Built and ran an independent commercial, aerospace, wedding, and event photography and cinema business.',
    },
    {
      label: 'CNC, CAD & Growth (2017 – 2023):',
      detail:
        'CNC machining and robotics lab support (Camden County College), AutoCAD civil and Inventor 3D product drafting (South Jersey Engineers, Active Ventilation Products), and paid search / web landing page engineering (Fasten Digital, MedicareInsurance.com, Green Cardigan Marketing).',
    },
  ] satisfies EarlierGroup[],
};

export type Resume = typeof resume;
