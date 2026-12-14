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
    cta: 'Check Availability',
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
    title: 'Your Story, Beautifully Told',
    description:
      'Every love story is unique. I capture the authentic emotions, stolen glances, and joyful celebrations that make your day unforgettable.',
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
    title: 'AEROSPACE',
    subtitle: 'Starship launches and test campaigns at Starbase, Texas.',
    imageAlt: 'Starship lifting off from the launch tower at Starbase, Texas, on Flight 9',
  },
  equipment: [
    { code: 'CAM-01', name: 'Canon R5', type: 'PRIMARY BODY', status: 'ACTIVE' },
    { code: 'CAM-02', name: 'Canon RP', type: 'REMOTE BODY', status: 'ACTIVE' },
    { code: 'CAM-03', name: 'Canon A-1', type: '35MM FILM', status: 'DESTROYED' },
    { code: 'CAM-04', name: 'Minolta Maxxum 5000', type: '35MM FILM', status: 'ACTIVE' },
    { code: 'CAM-05', name: 'Polaroid Now+', type: 'INSTANT FILM', status: 'ACTIVE' },
    { code: 'LENS-01', name: 'RF 85mm f/1.2L', type: 'PRIME', status: 'ACTIVE' },
    { code: 'LENS-02', name: 'RF 50mm f/1.8', type: 'PRIME', status: 'ACTIVE' },
    { code: 'LENS-03', name: 'RF 24-105mm f/4L', type: 'STANDARD ZOOM', status: 'ACTIVE' },
    { code: 'LENS-04', name: 'RF 500mm f/6.3', type: 'SUPER TELEPHOTO', status: 'ACTIVE' },
    { code: 'LENS-05', name: 'Helios 44-2 f/2', type: 'VINTAGE PRIME', status: 'ACTIVE' },
  ],
  cta: {
    title: 'READY FOR',
    titleAccent: 'LAUNCH',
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

// ─── EVENTS PAGE ───────────────────────────────────────────────────────────────

export const eventsPage = {
  hero: {
    title: 'Capturing the',
    titleAccent: 'Energy',
    description: 'Concerts, performances, and live events frozen in time',
  },
  cta: {
    title: "Let's Capture Your",
    titleAccent: 'Event',
    description:
      'Available for concerts, performances, corporate events, and private celebrations.',
    type: 'event' as InquiryTypeId,
  },
};

// ─── LANDSCAPES PAGE ───────────────────────────────────────────────────────────

export const landscapesPage = {
  hero: {
    title: 'American',
    titleAccent: 'Landscapes',
    description:
      'The beauty of the American Southwest and beyond, captured in golden light',
  },
  cta: {
    title: 'Fine Art',
    titleAccent: 'Prints',
    description:
      'Bring the beauty of the American landscape into your home or office. Limited edition prints available on archival paper and metal.',
    type: 'other' as InquiryTypeId,
  },
};

// ─── PORTRAITS PAGE ────────────────────────────────────────────────────────────

export const portraitsPage = {
  hero: {
    title: 'Capturing',
    titleAccent: 'Character',
    description:
      'Professional and artistic portraits that reveal the essence of each subject',
  },
  cta: {
    title: 'Book a',
    titleAccent: 'Session',
    description:
      "Ready to capture your story? Let's create portraits that you'll treasure for years to come.",
    type: 'portrait' as InquiryTypeId,
  },
};

// ─── ABSTRACT PAGE ─────────────────────────────────────────────────────────────

export const abstractPage = {
  hero: {
    title: 'Beyond the',
    titleAccent: 'Literal',
    description:
      'Exploring form, color, texture, and the spaces between',
  },
  cta: {
    title: 'See the World',
    titleAccent: 'Differently',
    description:
      'Abstract photography challenges perception and invites new ways of seeing.',
    type: 'other' as InquiryTypeId,
  },
};

// ─── PORTFOLIO (GALLERIES) PAGE ───────────────────────────────────────────────

export const galleriesPage = {
  hero: {
    title: 'Explore the',
    titleAccent: 'Work',
    description: 'Weddings, events, aerospace, landscapes, portraits and abstract work.',
  },
  portfolioHeading: 'Portfolio categories',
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
