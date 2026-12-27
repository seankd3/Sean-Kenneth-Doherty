/**
 * Page-level content: hero text, CTAs, section copy.
 * Edit this file to update any text that appears on specific pages.
 * Facts used on more than one page (prices, season, turnaround, career)
 * live in facts.ts; CTA labels and links live in inquiry.ts.
 */
import {
  bookingLine,
  career,
  nsfYears,
  oneLiner,
  responseTime,
  retainer,
  serviceArea,
  turnaround,
} from './facts';
import type { InquiryTypeId } from './inquiry';
import { formatPrice, startingPrice, weddingPriceRange } from './wedding-pricing';

// ─── HOME PAGE ─────────────────────────────────────────────────────────────────

export const homePage = {
  hero: {
    description: oneLiner,
    cta: 'Check availability',
    ctaSecondary: 'View the work',
  },
  hirePaths: [
    {
      type: 'wedding' as InquiryTypeId,
      label: 'Weddings',
      description: `Documentary wedding coverage. Collections from ${startingPrice}.`,
      explore: '/weddings',
    },
    {
      type: 'event' as InquiryTypeId,
      label: 'Events & concerts',
      description: 'Live music, festivals and private events.',
      explore: '/events',
    },
    {
      type: 'aerospace' as InquiryTypeId,
      label: 'Aerospace',
      description: 'Starbase launches, press and commercial work.',
      explore: '/aerospace',
    },
  ],
  about: {
    title: 'About',
    paragraphs: [
      'Photography has been part of my life since I first picked up a camera shooting home movies with my grandfather.',
      `From ${career.nsf.start} to ${career.nsf.end} I photographed and filmed SpaceX's Starship program at Starbase, Texas, for ${career.nsf.org}. I also worked as an avionics technician at SpaceX and Firefly.`,
      'Now I photograph weddings, concerts, events and portraits from Austin.',
    ],
  },
};

/** Closing call to action shared by the home, portfolio and /hire pages. */
export const closingCta = {
  title: 'Tell me the date and the job.',
};

// ─── WEDDINGS PAGE ─────────────────────────────────────────────────────────────

export const weddingsPage = {
  hero: {
    title: 'Weddings',
  },
  cta: {
    title: 'Check your date',
    description: `${bookingLine}. Tell me your date and where you are getting married. ${responseTime}`,
    type: 'wedding' as InquiryTypeId,
  },
};

// ─── AEROSPACE PAGE ────────────────────────────────────────────────────────────

export const aerospacePage = {
  hero: {
    title: 'Aerospace',
    subtitle: 'Starship launches and test campaigns at Starbase, Texas.',
    imageAlt: 'Starship climbing above its smoke at dusk at Starbase, Texas',
  },
  /** Shortest shutter speed to longest. Times, cameras and focal lengths come from the photo files. */
  exposures: {
    title: 'How they were shot',
    description: 'From 1/8000 of a second to 24 minutes.',
    shots: [
      {
        photo: 'aerospace/starbase/skd-starbase-print-2025-01-16-print-5',
        time: '1/8000 second',
        subject: 'Booster returning',
        gear: 'Canon R7 at 451mm',
      },
      {
        photo: 'aerospace/starbase/skd-starbase-print-2025-01-16-print-1',
        time: '1/1000 second',
        subject: 'Starship at liftoff',
        gear: 'Canon R7 at 500mm',
      },
      {
        photo: 'aerospace/starbase/skd-starbase-print-2025-01-14-print-2',
        time: '30 seconds',
        subject: 'Starship in the fog',
        gear: 'Canon R7 at 16mm',
      },
      {
        photo: 'aerospace/astro/skd-star-trails-2024-12-29',
        time: '24 minutes',
        subject: 'Stars turning overhead',
        gear: 'Canon R5',
      },
    ],
  },
  equipment: [
    { group: 'Digital', items: ['Canon R5', 'Canon R7', 'Canon RP, remote'] },
    { group: 'Film', items: ['Canon A-1, destroyed', 'Minolta Maxxum 5000', 'Polaroid Now+'] },
    {
      group: 'Lenses',
      items: [
        'RF 16mm f/2.8',
        'RF 24-105mm f/4L',
        'RF 50mm f/1.8',
        'RF 85mm f/1.2L',
        'RF 100-500mm f/4.5-7.1L',
        'Helios 44-2 58mm f/2',
      ],
    },
  ],
  cta: {
    title: 'Launch coverage',
    description:
      'Available for launch coverage, program documentation and technical photography.',
    type: 'aerospace' as InquiryTypeId,
  },
};

/** Media outlets Sean has shot for. Former employers belong in career, not here. */
export const pressAndMedia = [
  { name: career.nsf.org, role: `Photographer & cinematographer, ${nsfYears}`, logo: '/images/logos/nsf.svg' },
  { name: 'WhatAboutIt', role: 'Photographer & cinematographer', logo: '/images/logos/wai.png' },
  { name: 'Cosmic Perspective', role: 'Photographer & cinematographer', logo: '/images/logos/cosmic-perspective.png' },
  { name: 'Everyday Astronaut', role: 'Photographer', logo: '/images/logos/everyday-astronaut.png' },
  { name: 'Interstellar Gateway', role: 'Cinematographer', logo: '/images/logos/interstellar-gateway.png' },
];

// ─── PORTFOLIO CATEGORY PAGES ──────────────────────────────────────────────────
// Each is one GalleryPage (components/GalleryPage.tsx): a title and one way to book.

export const eventsPage = {
  title: 'Events',
  cta: {
    title: 'Book event coverage',
    description: 'Concerts, performances, corporate events and private celebrations.',
    type: 'event' as InquiryTypeId,
  },
};

export const landscapesPage = {
  title: 'Landscapes',
  cta: {
    title: 'Fine art prints',
    description: 'Limited edition prints on archival paper and metal.',
    type: 'other' as InquiryTypeId,
  },
};

export const portraitsPage = {
  title: 'Portraits',
  cta: {
    title: 'Book a portrait session',
    type: 'portrait' as InquiryTypeId,
  },
};

export const abstractPage = {
  title: 'Abstract',
  cta: {
    title: 'Ask about this work',
    type: 'other' as InquiryTypeId,
  },
};

// ─── PORTFOLIO (GALLERIES) PAGE ───────────────────────────────────────────────

export const galleriesPage = {
  title: 'Galleries',
};

// ─── CONTACT PAGE ──────────────────────────────────────────────────────────────

export const contactPage = {
  title: 'Get in touch',
  description: 'Tell me the date, the place and what you need.',
  faq: [
    {
      question: "What's your turnaround time?",
      answer: [turnaround.wedding, turnaround.event, turnaround.portrait].join(' '),
    },
    {
      question: 'Do you travel for weddings?',
      answer: `Yes. ${serviceArea.summary} ${serviceArea.weddingTravel}`,
    },
    {
      question: "What's included in your collections?",
      answer: `Every collection includes professional editing, an online gallery with full-resolution downloads, and a print release. Collections run from ${startingPrice} to ${formatPrice(weddingPriceRange.max)}. Payment plans are available on every collection, with ${retainer} due at booking.`,
    },
    {
      question: 'How do I book?',
      answer: `Fill out the form or email me. ${responseTime} We'll set up a free consultation about your plans. A signed contract and a ${retainer} retainer confirm the booking, and the rest is split into monthly payments before your date.`,
    },
    {
      question: 'What equipment do you use?',
      answer:
        'I shoot with full-frame mirrorless cameras and a range of prime and zoom lenses. Every wedding has backup bodies and cards so nothing is missed.',
    },
    {
      question: 'Do you offer videography as well?',
      answer:
        'Yes. Highlight films and full ceremony films are available as add-ons to any photography collection, or on their own.',
    },
    {
      question: "What's your cancellation or rescheduling policy?",
      answer:
        'Rescheduling is free up to 60 days before your event, subject to availability. Cancellations more than 90 days out receive a 50% refund of the retainer. Full details are in the contract.',
    },
    {
      question: 'Can I see a full gallery from a recent wedding?',
      answer:
        "Yes. During your consultation I'm happy to share complete galleries from recent weddings and events. You can also see selected work on the weddings page.",
    },
  ],
};
