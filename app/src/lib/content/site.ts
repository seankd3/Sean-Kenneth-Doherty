import { resume } from './resume';

export type NavItem = {
  path: string;
  label: string;
  external?: boolean;
};

/**
 * Site-wide content configuration.
 * Edit this file to update contact info, social links, and global copy.
 */

export const siteConfig = {
  name: 'Sean Kenneth Doherty',
  title: 'Sean Kenneth Doherty Photography',
  tagline: 'Photographer & Cinematographer',
  location: 'Austin, TX',
  email: 'SeanDohertyPhotos@gmail.com',
  phone: '(856) 803-6982',
  phoneHref: 'tel:+18568036982',
  url: 'https://seankennethdoherty.com',
  social: {
    instagram: 'https://instagram.com/Seankd_photos',
    twitter: 'https://x.com/SeanKD_Photos',
    github: 'https://github.com/seankd3',
  },
  about: {
    shortBio:
      'Photographer & Cinematographer based in Austin, TX. Capturing everything from weddings to rocket launches.',
    /** Who Sean is, for search engines and AI agents (llms.txt, Person JSON-LD). */
    identity:
      'Photographer and cinematographer in Austin, TX. Software and systems engineer. Amateur astronomer with MPC-accepted minor planet submissions. Former SpaceX and Firefly avionics technician.',
  },
};

/**
 * Compact primary nav — keep top bar short and intentional.
 * Logo is Home. Contact is a CTA, not a plain link.
 */
export const primaryNavigationLinks = [
  { path: '/hire', label: 'Hire' },
  { path: '/weddings', label: 'Weddings' },
  { path: '/aerospace', label: 'Aerospace' },
  { path: '/galleries', label: 'Portfolio' },
  { path: '/pricing', label: 'Pricing' },
  { path: '/astronomy', label: 'Astronomy' },
];

/** Prominent inquire action in the header */
export const contactCta = { path: '/contact', label: 'Inquire' };

/** Focused engineering nav on /resume/ */
export const resumeNavigationLinks: NavItem[] = [
  { path: '/resume/', label: 'Résumé' },
  { path: '/projects/', label: 'Projects' },
  { path: '/astronomy/', label: 'Astronomy' },
  { path: '/aerospace/', label: 'Aerospace' },
  { path: resume.person.github, label: 'GitHub', external: true },
];

export const resumePdfCta = {
  path: resume.person.pdfFile,
  label: 'Download PDF',
};

/** Mobile sticky inquire strip. Which intent a page uses is set in lib/route-sections.ts. */
export const inquireStrip = {
  tagline: 'Austin, TX · available worldwide',
  intents: {
    general: { label: 'Start an inquiry', href: '/contact' },
    wedding: { label: 'Check wedding availability', href: '/contact?type=Wedding' },
    events: { label: 'Book event coverage', href: '/contact?type=Concert%2FFestival' },
    aerospace: { label: 'Book launch coverage', href: '/contact?type=Aerospace%2FCommercial' },
  },
} as const;

/** Full work catalog — mobile “All work” + footer Work column */
export const workNavigationLinks = [
  { path: '/weddings', label: 'Weddings' },
  { path: '/aerospace', label: 'Aerospace' },
  { path: '/events', label: 'Events' },
  { path: '/landscapes', label: 'Landscapes' },
  { path: '/portraits', label: 'Portraits' },
  { path: '/abstract', label: 'Abstract' },
  { path: '/galleries', label: 'All galleries' },
];

export const footerNavGroups = [
  {
    title: 'Photography',
    links: workNavigationLinks,
  },
  {
    title: 'Booking & Research',
    links: [
      { path: '/hire', label: 'Hire / book' },
      { path: '/pricing', label: 'Wedding pricing' },
      { path: '/astronomy', label: 'Astronomy discoveries' },
      { path: '/projects', label: 'Software & projects' },
      { path: '/resume', label: 'Résumé' },
      { path: '/austin-wedding-photographer', label: 'Austin weddings' },
      { path: '/starbase-aerospace-photographer', label: 'Aerospace / Starbase' },
      { path: '/austin-event-concert-photographer', label: 'Events & concerts' },
      { path: '/texas-wedding-photographer', label: 'Texas weddings' },
      { path: '/live-music-photographer-austin', label: 'Live music Austin' },
      { path: '/contact', label: 'Inquire' },
    ],
  },
];

/** Legacy flat list for any remaining consumers */
export const footerNavigationLinks = [
  ...workNavigationLinks,
  { path: '/pricing', label: 'Pricing' },
  { path: '/astronomy', label: 'Astronomy' },
  { path: '/projects', label: 'Projects' },
  { path: '/contact', label: 'Contact' },
];
