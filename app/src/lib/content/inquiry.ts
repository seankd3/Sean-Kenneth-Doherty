/**
 * Inquiry types: the one vocabulary for every call to action, the contact form's
 * type select, and the thanks page. The verb is "Check availability" for dated
 * work and "Inquire" for everything else; cta names the service where a page
 * offers more than one. Every CTA links through contactHref().
 */
import { retainer } from './facts';

export const inquiryTypes = [
  {
    id: 'wedding',
    label: 'Wedding or elopement',
    verb: 'Check availability',
    cta: 'Check wedding availability',
    prefill: "I'm planning a wedding and would like to check your availability.\n\n",
    nextSteps: `I'll tell you whether your date is open and which collection fits. A signed contract and a ${retainer} retainer hold the date.`,
    whileYouWait: { href: '/pricing', label: 'Review wedding collections' },
  },
  {
    id: 'event',
    label: 'Event or concert',
    verb: 'Check availability',
    cta: 'Check event availability',
    prefill: '',
    nextSteps: "I'll confirm availability and send a quote for the coverage and files you need.",
    whileYouWait: { href: '/events', label: 'Browse event galleries' },
  },
  {
    id: 'aerospace',
    label: 'Aerospace or launch',
    verb: 'Inquire',
    cta: 'Inquire about aerospace',
    prefill: "I'm interested in aerospace or launch coverage. Here are the details:\n\n",
    nextSteps: "I'll confirm availability and send a quote for the assignment.",
    whileYouWait: { href: '/aerospace', label: 'Browse aerospace galleries' },
  },
  {
    id: 'portrait',
    label: 'Portrait session',
    verb: 'Inquire',
    cta: 'Inquire about portraits',
    prefill: '',
    nextSteps: "I'll send open dates and a quote for the session.",
    whileYouWait: { href: '/portraits', label: 'Browse portrait galleries' },
  },
  {
    id: 'other',
    label: 'Other / not photography',
    verb: 'Inquire',
    cta: 'Inquire',
    prefill: '',
    nextSteps: "I'll read your note and reply directly.",
    whileYouWait: { href: '/resume', label: 'See my engineering work' },
  },
] as const;

export type InquiryType = (typeof inquiryTypes)[number];
export type InquiryTypeId = InquiryType['id'];

export function getInquiryType(id: InquiryTypeId): InquiryType {
  return inquiryTypes.find((t) => t.id === id)!;
}

export function contactHref(type?: InquiryTypeId): string {
  return type ? `/contact/?type=${type}` : '/contact/';
}

/**
 * Read ?type= from a contact URL. Accepts the current ids and the labels that
 * older links used (?type=Wedding, ?type=Aerospace%2FCommercial, ...).
 */
export function parseInquiryType(raw: string | null): InquiryTypeId | '' {
  const value = (raw || '').trim().toLowerCase();
  if (!value) return '';
  const exact = inquiryTypes.find((t) => t.id === value);
  if (exact) return exact.id;
  if (/wedding|elopement|engagement/.test(value)) return 'wedding';
  if (/concert|festival|event/.test(value)) return 'event';
  if (/aerospace|launch|commercial/.test(value)) return 'aerospace';
  if (/portrait/.test(value)) return 'portrait';
  return 'other';
}
