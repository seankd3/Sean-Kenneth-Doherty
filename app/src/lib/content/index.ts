/**
 * Centralized content management.
 *
 * To update any text on the site, edit the corresponding file:
 *   - site.ts: Contact info, social links, SEO defaults
 *   - albums.ts: Album titles, descriptions, locations, dates
 *   - pages.ts: Page hero text, CTAs, section copy
 *   - facts.ts: Facts used on several pages (prices, season, turnaround, career)
 *   - inquiry.ts: Inquiry types, CTA labels and contact links
 *   - projects.ts: Project index, build logs and public links
 *
 * All page components import from here instead of hardcoding strings.
 */

export {
  siteConfig,
  primaryNavigationLinks,
  mobileExtraNavigationLinks,
  contactCta,
  resumeNavigationLinks,
  resumePdfCta,
  footerNavGroups,
} from './site';
export type { NavItem } from './site';

export {
  weddingAlbums,
  aerospaceSections,
  type AerospaceSection,
  eventAlbums,
  landscapeAlbums,
  portraitAlbums,
  abstractAlbums,
} from './albums';

export {
  homePage,
  weddingsPage,
  aerospacePage,
  eventsPage,
  landscapesPage,
  portraitsPage,
  abstractPage,
  galleriesPage,
  contactPage,
  pressAndMedia,
  closingCta,
} from './pages';

export * from './facts';
export {
  inquiryTypes,
  getInquiryType,
  contactHref,
  parseInquiryType,
} from './inquiry';
export type { InquiryType, InquiryTypeId } from './inquiry';

export { projectsPage, projects, commitUrl } from './projects';
export type { Project, ProjectUpdate, PlayBuild } from './projects';

export {
  weddingPackages,
  weddingAddOns,
  pricingConfig,
  formatPrice,
  startingPrice,
  weddingPriceRange,
} from './wedding-pricing';
export type { WeddingPackage, WeddingAddOn, PricingConfig } from './wedding-pricing';
