export type NavItem = {
  path: string;
  label: string;
  external?: boolean;
};

/**
 * Site-wide content configuration.
 * Edit this file to update contact info, social links, and global copy.
 */

import { career, oneLiner } from './facts';

/** Relative site path for the downloadable résumé PDF (shared by nav and resume.ts). */
export const resumePdfPath = '/resume/Sean-Kenneth-Doherty-Resume.pdf';

export const siteConfig = {
  name: 'Sean Kenneth Doherty',
  title: 'Sean Kenneth Doherty Photography',
  tagline: 'Photographer & Cinematographer',
  location: 'Austin, TX',
  email: 'seandohertyphotos@gmail.com',
  /** Shown only on /contact. */
  phone: '(856) 803-6982',
  phoneHref: 'tel:+18568036982',
  url: 'https://seankennethdoherty.com',
  social: {
    instagram: 'https://instagram.com/Seankd_photos',
    twitter: 'https://x.com/SeanKD_Photos',
    github: 'https://github.com/seankd3',
  },
  about: {
    shortBio: oneLiner,
    /** Who Sean is, for search engines and AI agents (llms.txt, Person JSON-LD). */
    identity: `Photographer and cinematographer in Austin, TX. Software and systems engineer. Amateur astronomer who reports archival minor-planet observations to the MPC. Former ${career.avionics}.`,
  },
};

/** Desktop header, in order. The Inquire button (contactCta) follows it. */
export const primaryNavigationLinks: NavItem[] = [
  { path: '/weddings', label: 'Weddings' },
  { path: '/events', label: 'Events' },
  { path: '/aerospace', label: 'Aerospace' },
  { path: '/galleries', label: 'Portfolio' },
  { path: '/pricing', label: 'Pricing' },
  { path: '/resume', label: 'Engineering' },
];

/** Extra categories the mobile menu lists after the primary links. */
export const mobileExtraNavigationLinks = [
  { path: '/landscapes', label: 'Landscapes' },
  { path: '/portraits', label: 'Portraits' },
  { path: '/abstract', label: 'Abstract' },
];

/** Header and footer inquire button. Typed CTAs use contactHref() in inquiry.ts. */
export const contactCta = { path: '/contact/', label: 'Inquire' };

/** Focused engineering nav on /resume/ */
export const resumeNavigationLinks: NavItem[] = [
  { path: '/resume/', label: 'Résumé' },
  { path: '/projects/', label: 'Projects' },
  { path: '/astronomy/', label: 'Astronomy' },
  { path: '/aerospace/', label: 'Aerospace' },
  { path: siteConfig.social.github, label: 'GitHub', external: true },
];

export const resumePdfCta = {
  path: resumePdfPath,
  label: 'Download PDF',
};

export const footerNavGroups = [
  {
    title: 'Photography',
    links: [
      { path: '/weddings', label: 'Weddings' },
      { path: '/events', label: 'Events' },
      { path: '/aerospace', label: 'Aerospace' },
      { path: '/landscapes', label: 'Landscapes' },
      { path: '/portraits', label: 'Portraits' },
      { path: '/abstract', label: 'Abstract' },
      { path: '/galleries', label: 'All galleries' },
    ],
  },
  {
    title: 'Book',
    links: [
      { path: '/pricing', label: 'Wedding pricing' },
      { path: '/contact/', label: 'Inquire' },
      { path: '/austin-wedding-photographer', label: 'Austin weddings' },
      { path: '/texas-wedding-photographer', label: 'Texas weddings' },
      { path: '/austin-event-concert-photographer', label: 'Event & concert' },
      { path: '/live-music-photographer-austin', label: 'Live music' },
      { path: '/starbase-aerospace-photographer', label: 'Starbase' },
    ],
  },
  {
    title: 'Engineering',
    links: [
      { path: '/resume', label: 'Résumé' },
      { path: '/projects', label: 'Projects' },
      { path: '/astronomy', label: 'Astronomy' },
    ],
  },
];
