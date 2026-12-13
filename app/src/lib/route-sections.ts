/**
 * Which section a route belongs to, and the page chrome that follows from it.
 * The one place these are decided: the theme, booking banner, bottom bar
 * (and the footer padding it needs), the business entity in JSON-LD, the
 * share-card site name and the route registry's section all read from here.
 *
 * RouteShell decides chrome on the server from the route's own path, so the
 * HTML and the hydrated page always agree (including the one 404.html that
 * Cloudflare serves for every unknown URL).
 */

export type Section = 'photography' | 'engineering' | 'astronomy' | 'utility';
export type Theme = 'wedding' | 'aerospace';
/** What the mobile inquire strip offers; its copy lives in lib/content/site.ts. */
export type InquiryIntent = 'general' | 'wedding' | 'events' | 'aerospace';

/** The one fixed bar a page may have at the bottom of a phone screen. */
export type BottomBar =
  | { kind: 'none' }
  | { kind: 'inquire'; intent: InquiryIntent }
  /** WeddingPricingBuilder's own sticky total bar. */
  | { kind: 'pricing' };

export interface Chrome {
  section: Section;
  theme: Theme;
  bookingBanner: boolean;
  bottomBar: BottomBar;
  /** The photography business (#business) is in the page's JSON-LD. */
  business: boolean;
}

type PhotographyPage = Partial<Pick<Chrome, 'theme' | 'bookingBanner' | 'bottomBar'>>;

const inquire = (intent: InquiryIntent): BottomBar => ({ kind: 'inquire', intent });
const aerospace: PhotographyPage = { theme: 'aerospace', bookingBanner: false, bottomBar: inquire('aerospace') };
const pricing: PhotographyPage = { bottomBar: { kind: 'pricing' } };

/** Photography and booking pages, by exact path. Anything not listed or prefixed below is utility (404, thank-you). */
const photographyPages: Record<string, PhotographyPage> = {
  '/': {},
  '/weddings/': pricing,
  '/aerospace/': aerospace,
  '/events/': { bottomBar: inquire('events') },
  '/landscapes/': {},
  '/portraits/': {},
  '/abstract/': {},
  '/galleries/': {},
  '/pricing/': pricing,
  '/hire/': {},
  '/contact/': { bottomBar: { kind: 'none' } },
  '/austin-wedding-photographer/': { bottomBar: inquire('wedding') },
  '/texas-wedding-photographer/': {},
  '/starbase-aerospace-photographer/': aerospace,
  '/austin-event-concert-photographer/': { bottomBar: inquire('events') },
  '/live-music-photographer-austin/': {},
};

const sectionPrefixes: [prefix: string, section: Section][] = [
  ['/projects/', 'engineering'],
  ['/photoarchive/', 'engineering'],
  ['/openreviews/', 'engineering'],
  ['/resume/', 'engineering'],
  ['/astronomy/', 'astronomy'],
];

const bare = (section: Section): Chrome => ({
  section,
  theme: 'wedding',
  bookingBanner: false,
  bottomBar: { kind: 'none' },
  business: false,
});

/** Chrome for a page with no route of its own (the 404 page). */
export const utilityChrome = bare('utility');

/** `path` is a site path with its trailing slash, as in the route registry. */
export function chromeFor(path: string): Chrome {
  const page = photographyPages[path];
  if (page) {
    return {
      section: 'photography',
      theme: page.theme ?? 'wedding',
      bookingBanner: page.bookingBanner ?? true,
      bottomBar: page.bottomBar ?? inquire('general'),
      business: true,
    };
  }
  return bare(sectionPrefixes.find(([prefix]) => path.startsWith(prefix))?.[1] ?? 'utility');
}

export const sectionOf = (path: string) => chromeFor(path).section;
