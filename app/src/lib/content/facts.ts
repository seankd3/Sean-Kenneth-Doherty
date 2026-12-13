/**
 * Facts that appear on more than one page. Each one lives here once, and pages
 * render it instead of retyping it. Prices come from wedding-pricing.ts.
 */
import {
  weddingPackages,
  getAddOn,
  pricingConfig,
  formatPrice,
} from './wedding-pricing';

// ─── Career ──────────────────────────────────────────────────────────────────

/**
 * Past role as a noun phrase; callers write "former" in their own sentence.
 * Former employers, not photo clients, so they never appear in the press row.
 */
const avionics = 'SpaceX and Firefly avionics technician';

export const career = {
  avionics,
  avionicsForPhotoClients:
    'I worked on avionics at SpaceX and Firefly, so I know what engineers need to see.',
  nsf: { org: 'NASASpaceFlight', role: 'photographer and cinematographer', start: 2023, end: 2025 },
  engineeringBand: `Also an engineer: former ${avionics}. I build software for factories, media and astronomy.`,
  astronomy:
    'I built a pipeline that finds moving objects in archival telescope images. The IAU Minor Planet Center accepted 124 of its submissions for processing.',
};

export const nsfYears = `${career.nsf.start}–${career.nsf.end}`;

// ─── Positioning ─────────────────────────────────────────────────────────────

export const oneLiner = 'Wedding, concert and rocket launch photographer in Austin, Texas.';

// ─── Booking ─────────────────────────────────────────────────────────────────

/** Set by hand when the calendar opens. Never computed from the build date. */
export const bookingSeason = '2027 & 2028';
export const bookingLine = `Now booking ${bookingSeason} weddings`;

export const responseTime = 'I reply within one business day.';
export const responseTimeDetail =
  'I reply within one business day with availability and next steps.';

// ─── Service area ────────────────────────────────────────────────────────────
// Austin is home; Sean flies between Austin and Los Angeles often. The pricing
// builder includes travel within Texas; nothing else is priced.

export const serviceArea = {
  base: 'Austin, Texas',
  cities: 'Austin, TX and Los Angeles, CA',
  summary: "I'm based in Austin, Texas, and often in Los Angeles.",
  travel: 'I travel for weddings, events and launches worldwide.',
  weddingTravel:
    'Travel within Texas is included in every wedding collection. Los Angeles and other travel is quoted with your date.',
};

// ─── Wedding prices (derived) ────────────────────────────────────────────────

export const payInFullSavings = formatPrice(pricingConfig.payInFullDiscount);
export const retainer = `${pricingConfig.retainerPercent}%`;

const rushEditing = getAddOn('rush-editing');
const rushIncludedIn = weddingPackages
  .filter((p) => p.includedAddOns.includes('rush-editing'))
  .map((p) => p.name)
  .join(' and ');

// ─── Turnaround, one statement per service ───────────────────────────────────

export const turnaround = {
  wedding: `Full wedding galleries arrive in 4 to 6 weeks, with sneak peeks within 48 hours on full-day collections. ${rushEditing.name} is included in ${rushIncludedIn} and ${formatPrice(rushEditing.price)} as an add-on.`,
  event: 'Event galleries arrive in 2 to 3 weeks. A few promo-ready selects can come the same week.',
  portrait: 'Portrait galleries arrive in 2 to 3 weeks.',
  aerospace: 'Aerospace delivery is set per assignment.',
};
