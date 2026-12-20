/**
 * Page chrome: the theme, booking banner, bottom bar (and the footer padding
 * it needs) and whether the photography business is in the JSON-LD. Each
 * route's section and overrides live on its entry in lib/seo/routes.ts;
 * chromeFor() turns them into chrome, and RouteShell applies it on the
 * server, so the HTML and the hydrated page always agree.
 *
 * Client-safe: client components import only the types from here.
 */

export type Section = 'photography' | 'engineering' | 'astronomy' | 'utility';
/** The color scheme a page uses. Both share one typeface and one set of token names. */
export type Theme = 'dark' | 'light';
import type { InquiryTypeId } from '@/lib/content/inquiry';

/** What the mobile inquire strip offers: an inquiry type (lib/content/inquiry.ts), or general. */
export type InquiryIntent = InquiryTypeId | 'general';

/** The one fixed bar a page may have at the bottom of a phone screen. */
export type BottomBar =
  | { kind: 'none' }
  | { kind: 'inquire'; intent: InquiryIntent }
  /** WeddingPricingBuilder's own sticky total bar. */
  | { kind: 'pricing' };

export interface Chrome {
  theme: Theme;
  bookingBanner: boolean;
  bottomBar: BottomBar;
  /** The photography business (#business) is in the page's JSON-LD. */
  business: boolean;
}

/** What a photography route may change from the photography defaults. */
export type ChromeOverrides = Partial<Pick<Chrome, 'theme' | 'bookingBanner' | 'bottomBar'>>;

export const inquire = (intent: InquiryIntent): BottomBar => ({ kind: 'inquire', intent });
export const aerospaceChrome: ChromeOverrides = {
  theme: 'light',
  bookingBanner: false,
  bottomBar: inquire('aerospace'),
};
export const pricingChrome: ChromeOverrides = { bottomBar: { kind: 'pricing' } };

/** Photography pages carry the booking chrome; every other section is bare. */
export function chromeFor(section: Section, overrides: ChromeOverrides = {}): Chrome {
  if (section !== 'photography') {
    return { theme: 'dark', bookingBanner: false, bottomBar: { kind: 'none' }, business: false };
  }
  return {
    theme: overrides.theme ?? 'dark',
    bookingBanner: overrides.bookingBanner ?? true,
    bottomBar: overrides.bottomBar ?? inquire('general'),
    business: true,
  };
}

/** Chrome for a page with no route of its own (the 404 page). */
export const utilityChrome = chromeFor('utility');
