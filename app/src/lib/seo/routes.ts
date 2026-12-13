/**
 * Route registry: the one home for every page's search and share facts.
 *
 * Metadata (lib/seo/metadata.ts), JSON-LD (lib/seo/jsonld.tsx), the sitemap,
 * the OG cards (app/og/[card]/route.ts) and llms.txt all read from here, so a
 * page cannot have a canonical, share card or sitemap entry that disagrees
 * with the others. Copy for the pages themselves stays in lib/content.
 *
 * Server-only: it pulls in the full astronomy dataset.
 */
import { siteConfig } from '@/lib/content/site';
import { weddingsPage } from '@/lib/content/pages';
import { projects, projectsPage } from '@/lib/content/projects';
import { weddingPackages, formatPrice, startingPrice } from '@/lib/content/wedding-pricing';
import { astronomySummary, filedDiscoveries } from '@/lib/content/astronomy-data';
import { astronomyHubCopy, trackletCopy } from '@/lib/content/astronomy-pages';
import { getFirstLandscapeImage, homeHeroImage } from '@/lib/gallery-config';
import {
  aerospaceChrome,
  chromeFor,
  inquire,
  pricingChrome,
  type ChromeOverrides,
} from '@/lib/route-sections';

export type PlaceName = 'Austin' | 'Texas' | 'Starbase' | 'Hill Country' | 'Dallas' | 'Houston' | 'San Antonio';

export interface RouteService {
  name: string;
  serviceType: string;
  areaServed: PlaceName[];
  /** Price the service from the wedding packages. */
  weddingPricing?: boolean;
}

interface RouteFacts {
  /** Site path with its trailing slash. Also the key metadata and JSON-LD look up. */
  path: `/${string}`;
  /** Title without the brand; the helper adds " | Sean Kenneth Doherty". */
  title: string;
  /** Short label for breadcrumbs. */
  name: string;
  description: string;
  /** Source for the 1200x630 share card, a path under public/. */
  image: string;
  /** `contain` letterboxes wide science images instead of cropping them. */
  imageFit?: 'cover' | 'contain';
  /** Absent means indexable and followed. */
  robots?: { index: false; follow: boolean };
  /** Only for a page that stands in for another one (it must be noindex). */
  canonicalPath?: `/${string}`;
  /** Last real content change (ISO). Without it the sitemap uses git history. */
  updated?: string;
  service?: RouteService;
}

/**
 * A route's section decides its chrome (lib/route-sections.ts). Only
 * photography routes take chrome overrides, and a utility page (thank-you)
 * must be noindex.
 */
export type Route = RouteFacts &
  (
    | { section: 'photography'; chrome?: ChromeOverrides }
    | { section: 'engineering' | 'astronomy' }
    | { section: 'utility'; robots: { index: false; follow: boolean } }
  );

const brandSuffix = ` | ${siteConfig.name}`;

const prices = weddingPackages.map((p) => p.price);
export const weddingPriceRange = { min: Math.min(...prices), max: Math.max(...prices) };
const fromPrice = `from ${startingPrice}`;

const defaultCard = '/og-image.jpg';
const weddingImage = getFirstLandscapeImage('weddings/lauren-elphin') || homeHeroImage;
const aerospaceImage = getFirstLandscapeImage('aerospace/starbase') || homeHeroImage;
const eventsImage = getFirstLandscapeImage('events/beach-house-concert') || homeHeroImage;
const astronomyImage = astronomySummary.featured?.montageSrc ?? filedDiscoveries[0]?.montage.src ?? defaultCard;
const photoArchiveImage = '/images/photoarchive/library-grid.jpg';

const lastFiled = [astronomySummary.lastFiledUtc, astronomySummary.pipeline.syncedUtc]
  .map((d) => new Date(d).toISOString())
  .sort()
  .at(-1);

/** The lede sentence of longer copy, for a meta description. */
const lede = (text: string) => text.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? text;

const staticRoutes: Route[] = [
  {
    path: '/',
    section: 'photography',
    title: `${siteConfig.title} | ${siteConfig.location}`,
    name: 'Home',
    description: `Austin, TX photographer and cinematographer for weddings, concerts, events, and rocket launches. Wedding collections ${fromPrice}.`,
    image: defaultCard,
  },
  {
    path: '/weddings/',
    section: 'photography',
    chrome: pricingChrome,
    title: 'Wedding Photography in Austin, TX',
    name: 'Weddings',
    description: `Wedding photography and cinematography in Austin, TX. Full galleries from real weddings. Collections ${fromPrice}. Destination weddings welcome.`,
    image: weddingImage,
  },
  {
    path: '/aerospace/',
    section: 'photography',
    chrome: aerospaceChrome,
    title: 'Aerospace & Launch Photography',
    name: 'Aerospace',
    description:
      'Launch photography from Starbase, Texas, by a former SpaceX Starship avionics technician and NASASpaceFlight press photographer. Plus astrophotography.',
    image: aerospaceImage,
  },
  {
    path: '/events/',
    section: 'photography',
    chrome: { bottomBar: inquire('events') },
    title: 'Event Photography in Austin, TX',
    name: 'Events',
    description:
      'Live event photography capturing the energy of concerts, performances, and special occasions in Austin, TX and beyond.',
    image: eventsImage,
  },
  {
    path: '/landscapes/',
    section: 'photography',
    title: 'Landscape Photography & Prints',
    name: 'Landscapes',
    description:
      'Landscape photography from the American Southwest, Big Bend, Costa Rica, and beyond. Limited edition fine art prints available.',
    image: getFirstLandscapeImage('landscapes/american-landscapes') || defaultCard,
  },
  {
    path: '/portraits/',
    section: 'photography',
    title: 'Portrait Photography in Austin, TX',
    name: 'Portraits',
    description:
      'Professional and artistic portrait photography in Austin, TX. Individual, couple, and creative portrait sessions.',
    image: getFirstLandscapeImage('portraits/hillary-astrid') || defaultCard,
  },
  {
    path: '/abstract/',
    section: 'photography',
    title: 'Abstract Photography',
    name: 'Abstract',
    description:
      'Abstract photography exploring form, color, texture, and perspective. Aerial and experimental photography by Sean Kenneth Doherty.',
    image: getFirstLandscapeImage('abstract/from-above') || defaultCard,
  },
  {
    path: '/galleries/',
    section: 'photography',
    title: 'Photo Galleries & Client Collections',
    name: 'Galleries',
    description:
      'Photography galleries by Sean Kenneth Doherty: weddings, aerospace, events, landscapes, portraits, and published client collections.',
    image: homeHeroImage,
  },
  {
    path: '/pricing/',
    section: 'photography',
    chrome: pricingChrome,
    title: 'Wedding Photography Pricing',
    name: 'Pricing',
    description: `Wedding photography and cinematography collections ${fromPrice} to ${formatPrice(weddingPriceRange.max)}. Build a package and inquire with the price filled in. Austin, TX.`,
    image: weddingImage,
    service: {
      name: 'Wedding photography and cinematography',
      serviceType: 'Wedding photography',
      areaServed: ['Austin', 'Texas'],
      weddingPricing: true,
    },
  },
  {
    path: '/hire/',
    section: 'photography',
    title: 'Hire a Photographer in Austin, TX',
    name: 'Hire',
    description: `Book weddings (${fromPrice}), concerts and events, or Starbase launch coverage with Austin photographer Sean Kenneth Doherty. Clear process, fast reply.`,
    image: homeHeroImage,
  },
  {
    path: '/contact/',
    section: 'photography',
    chrome: { bottomBar: { kind: 'none' } },
    title: 'Contact & Booking',
    name: 'Contact',
    description:
      'Book wedding, portrait, or event photography in Austin, TX. Send your date and plans, and get a reply within one business day.',
    image: homeHeroImage,
  },
  {
    path: '/contact/thanks/',
    section: 'utility',
    title: 'Inquiry Received',
    name: 'Inquiry received',
    description: `Your inquiry reached ${siteConfig.name}. Expect a reply within one business day.`,
    image: homeHeroImage,
    robots: { index: false, follow: true },
  },
  {
    path: '/austin-wedding-photographer/',
    section: 'photography',
    chrome: { bottomBar: inquire('wedding') },
    title: 'Austin Wedding Photographer',
    name: 'Austin Wedding Photographer',
    description: `Documentary wedding photography and film in Austin, TX. Collections ${fromPrice}. Now booking ${weddingsPage.cta.bookingSeason}, with destination weddings across Texas.`,
    image: homeHeroImage,
    service: {
      name: 'Austin wedding photography',
      serviceType: 'Wedding photography',
      areaServed: ['Austin', 'Texas'],
      weddingPricing: true,
    },
  },
  {
    path: '/texas-wedding-photographer/',
    section: 'photography',
    title: 'Texas Wedding Photographer',
    name: 'Texas Wedding Photographer',
    description: `Texas wedding photographer and cinematographer based in Austin. Hill Country, Dallas, Houston, San Antonio, and destination weddings. Collections ${fromPrice}.`,
    image: homeHeroImage,
    service: {
      name: 'Texas wedding photography',
      serviceType: 'Wedding photography',
      areaServed: ['Texas', 'Austin', 'Hill Country', 'Dallas', 'Houston', 'San Antonio'],
      weddingPricing: true,
    },
  },
  {
    path: '/starbase-aerospace-photographer/',
    section: 'photography',
    chrome: aerospaceChrome,
    title: 'Starbase & Aerospace Photographer',
    name: 'Starbase Aerospace Photographer',
    description:
      'Launch and aerospace photographer in Texas: Starbase coverage, remote cameras, press and commercial work. Former SpaceX and Firefly avionics technician.',
    image: aerospaceImage,
    service: {
      name: 'Aerospace and launch photography',
      serviceType: 'Aerospace photography',
      areaServed: ['Starbase', 'Texas'],
    },
  },
  {
    path: '/austin-event-concert-photographer/',
    section: 'photography',
    chrome: { bottomBar: inquire('events') },
    title: 'Austin Event & Concert Photographer',
    name: 'Austin Event & Concert Photographer',
    description:
      'Austin event and concert photographer for live music, festivals, corporate events, and private parties across Texas.',
    image: eventsImage,
    service: {
      name: 'Event and concert photography',
      serviceType: 'Event photography',
      areaServed: ['Austin', 'Texas'],
    },
  },
  {
    path: '/live-music-photographer-austin/',
    section: 'photography',
    title: 'Live Music Photographer in Austin',
    name: 'Live Music Photographer Austin',
    description:
      'Live music photographer in Austin, TX. Concerts, festivals, club shows, and tour dates, with stage and crowd coverage for artists, venues, and promoters.',
    image: eventsImage,
    service: {
      name: 'Live music photography',
      serviceType: 'Concert photography',
      areaServed: ['Austin', 'Texas'],
    },
  },
  {
    path: '/astronomy/',
    section: 'astronomy',
    title: astronomyHubCopy.title,
    name: 'Astronomy',
    description: astronomyHubCopy.description,
    image: astronomyImage,
    imageFit: 'contain',
    updated: lastFiled,
  },
  {
    path: '/resume/',
    section: 'engineering',
    title: 'Résumé | Forward Deployed Engineer',
    name: 'Résumé',
    description:
      'Forward Deployed Engineer in Austin, TX. Built a factory and ERP after SpaceX and Firefly, plus Azimuth (Rust/AI) and 124 IAU MPC submissions.',
    image: '/resume/og.png',
    imageFit: 'contain',
  },
  {
    path: '/projects/',
    section: 'engineering',
    title: 'Software & Projects',
    name: 'Projects',
    description: projectsPage.description,
    image: photoArchiveImage,
  },
  {
    path: '/projects/photoarchive/',
    section: 'engineering',
    title: 'photoArchive: Local-First Photos',
    name: 'photoArchive',
    description:
      'photoArchive is open-source, self-hosted photo software for finding, choosing, developing, and sharing a local-first photography archive.',
    image: photoArchiveImage,
  },
  {
    path: '/projects/photoarchive/devlog/',
    section: 'engineering',
    title: 'photoArchive Development Log',
    name: 'Development Log',
    description:
      'A newest-first development log for photoArchive, from the original PhotoRanker through the current local-first product.',
    image: '/images/photoarchive/refine-mosaic.jpg',
  },
  {
    path: '/photoarchive/',
    section: 'engineering',
    title: 'photoArchive Has Moved',
    name: 'photoArchive',
    description: 'The photoArchive product page now lives at /projects/photoarchive/.',
    image: photoArchiveImage,
    robots: { index: false, follow: true },
    canonicalPath: '/projects/photoarchive/',
  },
  {
    path: '/openreviews/',
    section: 'engineering',
    title: 'OpenReviews: Open Source Reviews',
    name: 'OpenReviews',
    description:
      'OpenReviews is a free, open source review platform for collecting customer feedback without locking your reviews behind expensive SaaS pricing.',
    image: defaultCard,
  },
];

const astronomyRoutes: Route[] = filedDiscoveries.map((d) => ({
  path: `/astronomy/${d.id}/`,
  section: 'astronomy',
  ...trackletCopy(d),
  name: d.id,
  image: d.montage.src,
  imageFit: 'contain',
  updated: new Date(d.submittedUtc).toISOString(),
}));

const projectRoutes: Route[] = projects
  .filter((p) => !p.detailHref)
  .map((p) => ({
    path: `/projects/${p.slug}/`,
    section: 'engineering',
    title: p.title,
    name: p.title,
    description: p.metaDescription ?? lede(p.summary),
    image: p.image ?? defaultCard,
  }));

export const routes: Route[] = [...staticRoutes, ...astronomyRoutes, ...projectRoutes];

const byPath = new Map<string, Route>(routes.map((r) => [r.path, r]));

export function getRoute(path: string): Route {
  const route = byPath.get(path);
  if (!route) throw new Error(`No route registry entry for ${path}; add it to lib/seo/routes.ts`);
  return route;
}

export const fullTitle = (route: Route) => (route.path === '/' ? route.title : `${route.title}${brandSuffix}`);

export const isIndexable = (route: Route) => !route.robots;

export const routeChrome = (route: Route) =>
  chromeFor(route.section, route.section === 'photography' ? route.chrome : undefined);

/** Home, then each existing ancestor, then the page. */
export function breadcrumbTrail(route: Route): Route[] {
  const segments = route.path.split('/').filter(Boolean);
  const ancestors = segments
    .map((_, i) => byPath.get(`/${segments.slice(0, i).join('/')}${i ? '/' : ''}`))
    .filter((r): r is Route => Boolean(r));
  return [...ancestors, route];
}

/** Share card file for a route, served by app/og/[card]/route.ts. */
export const cardFile = (route: Route) =>
  `${route.path === '/' ? 'home' : route.path.slice(1, -1).replaceAll('/', '-')}.jpg`;

export const routeByCard = new Map(routes.map((r) => [cardFile(r), r]));
