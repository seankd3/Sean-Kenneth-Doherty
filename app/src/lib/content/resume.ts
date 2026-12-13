/**
 * Résumé content: the single source for /resume/ and its PDF.
 *
 * The page renders this file. scripts/build-resume-pdf.mjs prints that page and stamps
 * the PDF with a hash of its inputs; scripts/check-resume-pdf.mjs fails the build
 * when the committed PDF no longer matches them.
 * Public only: no phone number, customer names, internal identifiers,
 * production data or private links.
 */

/** Links are absolute so they work the same on the page and in the PDF. */
export type ResumeHref = `https://${string}` | `mailto:${string}`;
export type ResumeLink = { label: string; href: ResumeHref };

/** Diagrams are drawn from data, never from screenshots of an employer's system. */
export type ResumeFigure =
  | {
      kind: 'flow';
      caption: string;
      steps: string[];
      /**
       * Steps that follow `steps`, with a return path from the last loop step back to the first.
       * `after` continues the flow once the loop is done.
       */
      loop?: { steps: [string, string, ...string[]]; text: string; after: string[] };
    }
  | {
      kind: 'compare';
      caption: string;
      rows: { label: string; before: number; after: number; unit: string }[];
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
    pdfFile: '/resume/Sean-Kenneth-Doherty-Resume.pdf',
  },

  intro: [
    'I walked into an empty warehouse at Loombotic, built out the factory in three weeks, ran manual production, and built the full-stack ERP that ran the floor end-to-end. Before that, I built and tested flight avionics harnesses at SpaceX and Firefly Aerospace.',
    'I learn fast, work directly beside the people using the software, and ship fixes where the problem happens. Outside work, I build local-first systems software from scratch: a 4,000-commit Rust, Python, and Android photo and AI platform for 150,000+ photos, an archival astronomy pipeline with 124 IAU Minor Planet Center-accepted submissions, and low-level C and Linux tools.',
  ],

  highlights: [
    {
      metric: '3 weeks',
      label: 'Empty warehouse to running factory and live ERP',
      href: '#factory-build',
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
      metric: '124 accepted',
      label: 'Archival objects accepted by the IAU MPC',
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
          id: 'factory-build',
          lead: 'Zero-to-one factory build & operations:',
          summary:
            'Walked into an empty warehouse, built out the physical factory in three weeks, led manual production (production manager and technicians), and built every production process from scratch to prepare for an AS9100 audit.',
          story: {
            problem:
              'The building was an empty warehouse with no work stations, no written procedures, and no production software on the floor.',
            built: [
              'Stood up the physical production floor in three weeks and led day-to-day manual production alongside the production manager and technicians.',
              'Spent the following months refining the ERP and writing every production process from scratch to prepare the operation for an AS9100 audit.',
              'Worked through hundreds of live station issues at the bench, reproducing problems beside technicians, shipping fixes on the spot, and linking floor reports directly to releases.',
            ],
            verification: [
              'Prepared the production processes and ERP workflows for AS9100 audit readiness (preparation work; no audit outcome or certification claimed).',
              'Owned the full production software lifecycle from prioritization through deployment and floor support.',
            ],
            figure: {
              kind: 'flow',
              caption: 'From empty warehouse to running production and AS9100 readiness.',
              steps: ['Empty warehouse', 'Factory built in 3 weeks', 'Live ERP & production', 'Processes built for AS9100'],
            },
          },
        },
        {
          id: 'erp',
          lead: 'End-to-end factory ERP & rework engine:',
          summary:
            'Built the production ERP connecting receiving, inventory, and work orders with kitting, assembly, inspection, rework, and shipping. Redesigned rework so failed inspections returned only unfinished steps while preserving consumed material (7/7 end-to-end scenarios verified).',
          defaultOpen: true,
          story: {
            problem:
              'Every station needed one shared source of truth for material received, material consumed, work completed, and shipment destination. Restarting a failed work order wiped out completed steps and consumed wire.',
            built: [
              'Receiving: added weight-vs-count verification that triggers a recount prompt when entered part counts disagree with scale weight.',
              'Kitting: eliminated a race condition where a late network response could undo a completed pick.',
              'Rework & inspection: redesigned the rework loop so completed steps and consumed wire stayed on the record while only unfinished steps returned to assembly; corrected tote counts, placement instructions, QA bin returns, and added four default checks for harnesses without custom checklists.',
              'Shipping: traced a wrong-destination bug to two conflicting address sources; standardized on the confirmed order address, preserved deliberate overrides, and blocked mixed-destination shipments.',
              'Build instructions: unified setup guidance and improved measurement diagrams across work orders and crimp stations.',
            ],
            verification: [
              'Six merged changes brought all seven automated end-to-end station rework journeys to passing.',
              'In receiving validation against production reads and simulated writes, the weight-check prompt caught an entered count five times higher than scale weight implied.',
              'Verified the shipping address fix against the original failing case and isolated shipment tests.',
            ],
            figure: {
              kind: 'flow',
              caption: 'One record tracks each harness from receiving dock to shipping truck.',
              steps: ['Receiving', 'Inventory', 'Work orders', 'Kitting'],
              loop: {
                steps: ['Assembly', 'Inspection'],
                text: 'Failed inspection returns only unfinished steps to assembly while keeping consumed material on the record.',
                after: ['Shipping'],
              },
            },
          },
        },
        {
          id: 'agents',
          lead: 'AI-directed engineering at scale:',
          summary:
            'Shipped 7,000+ pull requests by directing coding agents alongside automated tests, browser traces, and on-floor verification; post-launch, used AI agents to operate the live ERP and manage software delivery.',
          story: {
            problem:
              'Owning the entire production software stack while running manual production demanded far more engineering throughput than manual coding alone could deliver.',
            built: [
              'Built and scaled an agent-directed development workflow to architect, implement, review, and ship the ERP across the full stack.',
              'After launch, used AI agents to operate the live ERP, triage station reports, and coordinate software releases.',
            ],
            verification: [
              'Every change was verified through automated test suites, repeatable browser traces, and hands-on checks on station hardware.',
              'The 7,000+ pull request count reflects total merged PRs including agent-directed work.',
            ],
          },
        },
        {
          id: 'performance',
          lead: 'Station latency & database optimization:',
          summary:
            'Cut network requests 50% per bag scan and 59% per job change in repeatable browser tests, reduced sequential shipment DB calls from 18 to 6, cut initial JS chunks from 39 to 19, and shrank compressed entry JS from 282 kB to 166 kB.',
          story: {
            problem:
              'Floor stations repeated redundant requests on every barcode scan and job switch, and shipment screens blocked on sequential database round-trips.',
            built: [
              'Profiled network waterfalls per operator action in repeatable browser tests and eliminated duplicate fetches.',
              'Parallelized independent database lookups and reused loaded records on shipment detail views.',
              'Helped split front-end bundles and moved PDF generation to on-demand loading.',
              'Traced a 3-second typing freeze in the problem-report dialog to eager screenshot capture and deferred it to submission (dropping interaction delay below 0.5 s in browser tests).',
            ],
            verification: [
              'Measured before and after in repeatable browser tests and production-equivalent builds; station network reductions confirmed shipped in release reporting.',
            ],
            figure: {
              kind: 'compare',
              caption: 'Before and after in repeatable browser tests and production-equivalent builds.',
              rows: [
                { label: 'Requests per bag scan (wire-stripping)', before: 10, after: 5, unit: '' },
                { label: 'Requests per job change', before: 80, after: 33, unit: '' },
                { label: 'Sequential DB calls (shipment details)', before: 18, after: 6, unit: '' },
                { label: 'Initial JavaScript chunks', before: 39, after: 19, unit: '' },
                { label: 'Compressed entry JavaScript', before: 282.4, after: 166.0, unit: ' kB' },
              ],
            },
          },
        },
        {
          id: 'harness-tester',
          lead: 'Hardware-in-the-loop QA tester & 288-channel instrument:',
          summary:
            'Wired an Arduino Mega + Python USB continuity tester displaying live faults on the technicians’ connector assembly diagram; designed a reusable 288-channel ESP32-S3 custom-PCB instrument (41,328 wire-pair short matrix, clean ERC/DRC, 21 tests passing).',
          story: {
            problem:
              'QA technicians needed instant pass/fail continuity feedback mapped visually onto the assembly drawing they already used, without decoding raw serial pin dumps or wiring a one-off fixture for every harness.',
            built: [
              'Built and deployed an Arduino Mega 2560 continuity tester with audio feedback and a known-good reference harness to catch opens, shorts, and swapped pins.',
              'Deployed a Python USB-serial service streaming live test state to a browser UI laid out identically to the assembly connector drawing.',
              'Architected a reusable successor instrument with swappable harness adapters: ESP32-S3 controller, custom KiCad main board, backlit faceplate, enclosure, firmware, test suite, and manufacturing package.',
            ],
            verification: [
              'Bench tester verified on a four-connector harness (catching an initial open, then passing 10/10 connections on retest) and deployed to the QA station.',
              'Reusable 288-channel design passed offline continuity simulation across all 288 channels (41,328 wire pairs), clean electrical and design rule checks, and 21 automated tests (ready for hardware fab).',
            ],
            figure: {
              kind: 'stats',
              caption: 'Deployed QA bench tester and next-generation 288-channel reusable design.',
              stats: [
                { value: '10 / 10', label: 'connections verified on QA bench tester' },
                { value: '288', label: 'channels in reusable ESP32-S3 design' },
                { value: '41,328', label: 'wire pairs checked for shorts' },
                { value: '21', label: 'automated tests passing with clean ERC/DRC' },
              ],
            },
          },
        },
        {
          id: 'scheduling',
          lead: 'Discrete-event scheduling simulator & live-editor AI QA:',
          summary:
            'Built a TypeScript/Vue discrete-event simulator comparing production schedules against historical task times and machine capacity; tested an AI harness-editor integration against the live editor (42 passing integration checks).',
          story: {
            problem:
              'Batching similar machine setups cuts changeover time but can push promised customer orders late; meanwhile, testing AI integrations only against mocks hides real editor failure modes.',
            built: [
              'Built a discrete-event factory simulator on read-only order snapshots, historical task durations, staffing, and machine capacity to compare FIFO, setup-grouped, and earliest-due-date policies.',
              'Validated an AI harness-editor integration against the real editor instead of simulated stubs, building a 38-connection CNC control-cabinet harness to stress-test it and packaging 42 integration checks.',
            ],
            verification: [
              'Simulator shipped in a November production release, surfacing setup-time vs. on-time-delivery tradeoffs on real order snapshots.',
              'All 42 real-editor integration checks passed, with reproducible bugs filed from the live runs.',
            ],
          },
        },
        {
          id: 'floor-pcs',
          lead: 'Unattended floor PC fleet & ARM64 CI:',
          summary:
            'Built automated USB provisioning for floor stations, fixed an updater hang so four floor PCs updated unattended with active station screens open, and configured a 5-slot ARM64 CI worker.',
          story: {
            problem:
              'Floor PCs drive live station screens all shift; manual setup slowed expansion and hung updates halted production.',
            built: [
              'Created a zero-touch USB enrollment workflow that provisions new floor PCs automatically.',
              'Root-caused an updater hang to a second browser process spawning during updates and fixed how browser settings were applied.',
              'Configured a 5-slot ARM64 CI worker and contributed automatic worker allocation at enrollment.',
            ],
            verification: [
              'Verified automatic USB enrollment on a fresh machine, unattended background updates across four live floor PCs with station screens open, and signed updater runs on two machines.',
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
        'Built an archival image pipeline measuring positions of 124 moving solar-system objects against Gaia DR3 on original DECam and CFHT pixels; submitted all 124 tracklets to the IAU Minor Planet Center with 100% acceptance.',
      story: {
        problem:
          'Public archival telescope surveys contain unreported moving objects whose precise astrometric positions must be measured directly on raw FITS pixels and formatted to IAU standards.',
        built: [
          'Built a pipeline to detect moving candidates, calibrate astrometry against Gaia DR3 on the original pixels, and generate compliant IAU Minor Planet Center submissions.',
          'Published the complete open dataset, blink comparisons, tables, and MPC receipts on the web and GitHub.',
        ],
        verification: [
          'The IAU Minor Planet Center accepted 124 of 124 submissions; all receipts and data tables are published openly (original survey teams credited as observers).',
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
      area: 'Hardware & Factory',
      items: 'Flight & production wire harnesses, schematics, oscilloscopes, Arduino, ESP32-S3, KiCad PCB design, USB serial, libgphoto2, CAD, CNC, 3D printing, ERP/MES, AS9100 process design',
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
