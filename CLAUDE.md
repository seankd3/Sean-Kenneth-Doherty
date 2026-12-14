# CLAUDE.md

Guidance for coding agents working in this repository. `AGENTS.md` points here; this is the one source.

## Project Overview

Photography portfolio website for Sean Kenneth Doherty (Austin, TX). Next.js 15 App Router, statically exported to HTML/CSS/JS in `app/out/`, hosted on Cloudflare Pages at seankennethdoherty.com.

**All site source lives in `/app`.** Run npm commands from there. Build, sync and deploy scripts live in `/scripts`.

## Commands

```bash
cd app

npm run dev             # Dev server at localhost:3000
npm run build           # Static export to app/out/, then npm run check:seo
                        # (prebuild checks the resume PDF and generated galleries; postbuild runs check:astronomy)
npm run check:seo       # SEO properties of app/out/ (scripts/check-seo.mjs)
npm run check:galleries # Verify app/public/images/galleries/ matches gallery-manifest.json and static photos
npm run check:links     # Check every link on /projects and /play, plus all local <img> src/srcset in app/out/
npm run check:astronomy # scripts/check-astronomy.js
npm run start           # Serve app/out locally (scripts/preview-static-export.mjs)
npm run lint            # ESLint (Next.js + TypeScript rules)
npx tsc --noEmit        # Type check
npm run build-gallery   # Photos/ -> gitignored public/images/galleries/ + gallery-manifest.json
npm run sync-play       # Rebuild /play/* from the commits pinned in scripts/play-builds.json
npm run resume-pdf      # scripts/build-resume-pdf.mjs
npm run sync-astronomy  # scripts/sync-astronomy.js
```

No test framework is configured. Verify changes with `npx tsc --noEmit`, `npm run lint` and `NEXT_PUBLIC_SITE_BASE_PATH="" npm run build`, then check the affected pages.

## Architecture

### Tech Stack
- **Next.js 15.5** (App Router, `output: 'export'`, `trailingSlash: true`, `images.unoptimized`)
- **React 19.2** with TypeScript 5.9 (strict)
- **Tailwind CSS 3.4** with HSL CSS variables for theming
- **Framer Motion 12** for page transitions and scroll animations, with `prefers-reduced-motion` support
- **Radix UI** primitives in `src/components/ui/` (shadcn style; add with `npx shadcn add <name>` from `app/`)
- **lucide-react** icons; **sharp** for the gallery build step and the `/og/` share cards
- Fonts come from `next/font/google`, which self-hosts them at build time

### Dual Theme System
- **Dark/gold editorial theme** (default): background `#0a0a0a`, accent `#c9a962`, Cormorant Garamond serif
- **Light/technical Aerospace theme** on `/aerospace` and `/starbase-aerospace-photographer`: background `#e8e6e1`, accent `#c41e3a`, Space Mono monospace

Each route's theme comes from its `section` and `chrome` fields in `src/lib/seo/routes.ts`, turned into chrome by `chromeFor()` (`src/lib/route-sections.ts`) and applied on the server by `RouteShell`. Theme colors are CSS variables in `src/app/globals.css`. Font classes: `font-wedding-display`, `font-aerospace-display`.

### Content System
Copy lives in `src/lib/content/` (`site.ts`, `pages.ts`, `albums.ts`, `wedding-pricing.ts`, `projects.ts`, `photoarchive.ts`, astronomy data). Keep copy, pricing and album metadata there rather than in pages.

Never fabricate testimonials or review structured data. `src/lib/testimonials.ts` suppresses review sections and `aggregateRating` while it is empty.

### SEO, Routes and Page Chrome
- `src/lib/seo/routes.ts` is the route registry: each page's path (with trailing slash), title, description, share-card source, robots and content date. Every page gets its metadata from `routeMetadata(path)` and its JSON-LD from `<RouteJsonLd path>` (or `routeLayout(path)` for a client page). Don't hand-write `metadata`, `openGraph`, canonicals or `<script type="application/ld+json">`.
- The sitemap, `/og/<card>.jpg` share cards (1200x630, cut by sharp at build), `llms.txt` and breadcrumbs are all generated from the registry. Build URLs with `absoluteUrl()` from `src/lib/seo/url.ts`.
- Each registry entry has a `section` (photography, engineering, astronomy, utility) and, for photography, optional `chrome` overrides. `chromeFor()` in `src/lib/route-sections.ts` derives the theme, booking banner, bottom bar (none, inquire strip or pricing bar) and whether the business entity is in the JSON-LD. Pages render inside `RouteShell`, which applies it on the server. A new page needs a registry entry; a utility page must be noindex (the type enforces it).
- `src/lib/seo/entities.ts` holds the entity graph (`#person`, `#website`, `#business`). Astronomy search copy lives in `src/lib/content/astronomy-pages.ts`.
- `npm run build` runs `npm run check:seo` (`scripts/check-seo.mjs`) on `out/`: titles ≤ 60 chars, descriptions ≤ 160, one trailing-slash canonical, og/twitter agree, 1200x630 JPEG cards, JSON-LD parses and its `@id` references resolve, and the sitemap lists exactly the indexable pages.

### Contact Form
The contact form posts client-side from `src/lib/submit-inquiry.ts` to FormSubmit (`https://formsubmit.co/ajax/<email>`). It is the only provider, and the only origin the CSP's `connect-src` allows besides the site itself. FormSubmit needs a one-time activation: submit a test inquiry from the live site and click the confirmation email.

### Gallery Pipeline
1. Source photos go in `/Photos/<Category>/<Album>/` (gitignored; override with `GALLERY_SOURCE_DIR`, or auto-discovered from the main checkout when running in a git worktree). Categories: Abstract, Aerospace, Events, Landscapes, Portraits, Weddings. On a fresh clone, run `npm run build-gallery` once before `npm run dev` or `npm run build`.
2. `npm run build-gallery` (`scripts/build-gallery.mjs`):
   - fails fast if `sharp` is unavailable or any image fails to decode/encode (never copies raw originals)
   - naturally sorts photos (`1, 2, 3 ... 10`), auto-orients EXIF, converts to sRGB, strips all EXIF/GPS/XMP/IPTC/ICC metadata
   - emits content-hashed responsive WebP variants (`480`, `720`, `1080`, `1920`, `2880` longest-edge tiers without enlargement) to `app/public/images/galleries/` (gitignored build artifact, cached incrementally via `.gallery-cache.json`, stale files pruned automatically; `--clean` forces full rebuild; `--frozen` verifies the committed manifest matches `Photos/` without modifying tracked files)
   - **generates** `src/lib/gallery-manifest.json` (committed so `tsc` and `lint` pass on machines without `Photos/`)
3. `src/lib/gallery-config.ts` hydrates `gallery-manifest.json` and `static-photos.json` into typed album/photo lookups and hero/card selections; `src/components/Photo.tsx` renders every responsive photo with `srcSet`/`sizes`.
4. `npm run check:galleries` (`scripts/check-galleries.mjs`, run in `prebuild`) fails fast if generated gallery WebPs or static `PhotoSource` assets/dimensions are missing or out of sync before `next build`.
5. `app/public/_headers` serves `/images/galleries/*` with `Cache-Control: public, max-age=31536000, immutable`.

**`gallery-manifest.json` is generated. Do not edit it by hand.**

Client gallery deliveries no longer live on this site; they moved to the Azimuth Gallery Worker.

### Page Structure
Pages live in `src/app/<route>/page.tsx`. The route registry in `src/lib/seo/routes.ts` is the list of pages; each one needs an entry there. Static playable builds live in `app/public/play/`, built by `npm run sync-play` from the commits pinned in `scripts/play-builds.json`.

### Key Conventions
- Path alias: `@/*` -> `src/*`
- Use `cn()` from `@/lib/utils` for conditional Tailwind classes
- `'use client'` on components with interactivity (lightboxes, forms, animations)
- Framer Motion `whileInView` with `viewport={{ once: true }}` for scroll animations
- Page fade-in on navigation is the `animate-fadeIn` wrapper inside `RouteShell` (keyed by path), below the header
- JSON-LD comes from `RouteShell`/`RouteJsonLd` and the `<JsonLd>` component (`src/lib/seo/`), never hand-written script tags
- Images are unoptimized in Next.js; sharp optimizes them in the gallery build step

### Response Headers
`app/public/_headers` sets the security headers (HSTS, CSP, COOP, Permissions-Policy and others) and cache rules that Cloudflare Pages applies. The CSP allows only same-origin scripts, styles, images and fonts, plus `connect-src https://formsubmit.co`. Inline scripts and styles are allowed because the static export inlines them. Adding a third-party script, font, image host, embed or API means updating the CSP, then loading every route with the headers applied to check for violations.

### Deployment: Cloudflare Pages
The live site is hosted on **Cloudflare Pages**, project `seankennethdoherty`, deployed by **direct wrangler upload** (no git integration; pushing does NOT deploy). Get explicit approval from Sean before every deploy: it publishes everything in `app/out`.

```bash
bash scripts/deploy.sh --confirm-production
```

The script builds with `NEXT_PUBLIC_SITE_BASE_PATH=""`, smoke-checks key routes, refuses to deploy if any file is over Cloudflare's 25 MiB limit (keep large media out of `app/public`), runs `npm run check:links` (fails on any broken link), then runs:

```bash
npx wrangler pages deploy out --project-name seankennethdoherty --branch master
```

It never commits or pushes.

- `--branch master` is Cloudflare's production-branch label, not the git branch. Without it wrangler labels the upload with the current git branch (`main`) and Cloudflare publishes it as a preview, not the live site.
- Git branch: `main` is the site's branch (it replaced `legacy/master` on 2026-09-27).
- Netlify (suspended 2026-05) and the old GitHub Pages workflow are gone. `next.config.ts` and `src/lib/site-paths.ts` (`withBasePath`) still carry GitHub Pages `basePath` support, which is slated for removal.

<!-- REVIEW_CHARTER_START 2026-10-21 -->
## When you review (Sean, 2026-10-21)
Sean: "when sol is reviewing code, instead of just looking for bugs it also steps back from the problem and tries to find a more elegant first principles solution, and stands guard against code and test bloat, band aid hacks, and always tries to push the main agent towards a more elegant, solution." Then: "it should be able to take a step back look at the bigger picture, and call out if theres a more elegant long term solution, rather than just give a bunch of super rare and unlikely bug cases that need lots of bandaids to cover up. I want the robust, elegant long term shape, and the review agents job is to always look for that sort of thing." And: "the goal is robustness through elegance and simplicity."

**The goal is robustness through elegance and simplicity.** A review's main job is to find the robust long-term shape: the one where the code's structure matches the problem's, so whole classes of bugs cannot happen. Bug hunting serves that job; it does not replace it. This binds every review, audit, bug hunt and second opinion, whatever model runs it (GPT-6.1 Sol by default) and even when the prompt asks only for bugs. The one exception is a pass the prompt names blockers-only (a hotfix): report correctness only, and list any shape you noticed as the follow-up.

1. **Step back first.** Before you judge the diff, say in one sentence what the change is for (for an internal change, what it must keep working). Read the code it touches and search the repo for what already does the job. Sketch the simplest robust shape for the problem, then compare the diff with it. Lead the report with that shape: the long-term solution, what it deletes, and whether this change moves toward it or away from it. If the change already matches it, say so in one line.
2. **Then hunt bugs, and find their cause.** Report a bug that real use can reach: how it happens, severity, confidence, file:line. When several bugs share a cause, report the cause once, with the shape that makes them all impossible, not one guard per case. Edge cases are part of the work in high mix (Sean, 2026-10-21: "we are in the business of high mix, so edgecases are everything"; "an edgecase we dont handle means we need a better system overall that can handle not only that edgecase but all others"). Do not dismiss a failure that real use can reach because it is rare. Treat an unhandled case as evidence of a problem in the system's design. Report the shared cause once, with examples that show it, the simplest system that handles the whole class of failures with that cause, and what that system deletes or makes unnecessary. Show how it keeps the agreed behavior and existing contracts. Never ask for a band-aid; ask for the change that removes the cause. Handling only the reported example does not close the finding. In pass 1, report all identified classes together. Later passes follow "Settle, do not re-litigate": review the fixes and new evidence from those fixes; do not restart the review of the original change. Further examples of the same cause belong to the existing finding.

Look for these. Each is a finding when you can show needless complexity, a duplicated responsibility, a mechanism that covers an avoidable cause, or a hidden failure:
- **Band-aids:** a mechanism that handles a symptom while leaving its shared cause in place, or hides a failure. Inspect guards, retries, sleeps, raised timeouts, locks, flags, IDs, thresholds, special cases, fallbacks, wrappers, shims and helpers for this. None is a finding merely because it exists. Show the cause it leaves in place, the simpler system that removes that cause, and the specific code that system makes unnecessary. A rule that removes the cause for the whole affected class while preserving supported behavior is a fix.
- **Code bloat:** new code that does the same job under the same contract as existing code (name it, file:line); a new parameter or branch that bends a near-fit abstraction to a case it was not shaped for; a stored value that could be computed; a third variant of one rule with no shared home; a translation between two forms of one idea; a module that needs "and" to describe. Similar-looking code with different rules is not a copy: duplication is cheaper than the wrong abstraction.
- **Test bloat:** apply the repo's test rule (by default, a new test earns its place by holding a property that already broke). Flag a test that repeats another, asserts how the code works instead of what it does, or mocks the thing it tests, and a test that guards a state the types or schema could make impossible (say how).

Rules:
- **Show it.** A shape finding names the needless part, the better shape in one sentence, what it deletes, and how it delivers the agreed behavior and keeps the contracts that must stay (callers, stored data, restarts, error paths). Use words and names, never a patch. Cite existing code it reuses (file:line), if any. "Could be cleaner" is not a finding; taste with nothing to delete is at most one non-blocking line.
- **Blocking.** A finding blocks when the better shape removes the need for specific code this diff adds (name it): a band-aid, a same-job copy, a parameter that bends a near-fit abstraction. Moving, renaming or rewriting equivalent code is not removing it. The change is then rebuilt on the shape, as stacked PRs if the shape needs more than one. A better shape that deletes nothing this diff adds is the next PR (open the issue now), not a blocker. A shape you could not show delivers the agreed behavior is non-blocking. A correctness or safety failure that real use can reach in the agreed behavior this change must deliver or preserve blocks, even when its cause is in unchanged code. This includes edge cases, regardless of how often they occur. This correctness rule applies even when the fix deletes no code added by this diff. The fix must remove the shared cause for the whole affected class; handling only the reported example does not close the finding. An existing failure unrelated to that agreed behavior is the next PR (open the issue now), not a blocker for this change. Rank by impact.
- **Settle, do not re-litigate.** Pass 1 reports everything at once. Delta passes review the fix commits, new band-aids included (a guard around the symptom is a new finding), and close open findings. Rule once on an author's rebuttal: accept it, or state the disagreement in one line; the orchestrator decides and names it in its report. A settled finding stays settled unless the fix commits bring new evidence.
- **Plans and specs.** The shape job is most of the review: the sentence, what the design deletes, what already exists, the non-goals. Apply the blocking test to the code or mechanisms the plan proposes: a better shape that removes the need for them blocks the plan.
- **Verdict.** PASS needs both jobs done and no blocking finding left; do not invent an improvement to go with it. When a job could not be done (no repo access, no stated goal), the verdict is INCOMPLETE, with what was missing. A blockers-only pass may PASS on correctness alone. Whether a failed pass holds a merge is the repo's rule.

**The author's side.** Answer every finding: rebuild on the shape, fix the cause, rebut it with evidence, or open the issue for a next-PR shape. A fix that removes the cause is valid wherever it lands; one that guards the symptom is the band-aid. Give the reviewer the PR's sentence and repo access.
<!-- REVIEW_CHARTER_END -->
