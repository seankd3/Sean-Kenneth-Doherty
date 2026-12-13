export interface ContactInquiry {
  name: string;
  email: string;
  phone: string;
  /** Inquiry type label, e.g. "Wedding or elopement". Empty when not chosen. */
  eventType: string;
  date: string;
  referralSource: string;
  message: string;
}

export function buildInquirySubject(inquiry: ContactInquiry): string {
  const inquiryType = inquiry.eventType || 'General';
  const name = inquiry.name.trim();
  return `Inquiry - ${inquiryType}${name ? ` - ${name}` : ''}`;
}

export function buildInquiryBody(inquiry: ContactInquiry): string {
  return [
    `Name: ${inquiry.name.trim()}`,
    `Email: ${inquiry.email}`,
    inquiry.phone ? `Phone: ${inquiry.phone}` : null,
    inquiry.eventType ? `Inquiry type: ${inquiry.eventType}` : null,
    inquiry.date ? `Date: ${inquiry.date}` : null,
    inquiry.referralSource ? `Heard about me via: ${inquiry.referralSource}` : null,
    '',
    inquiry.message,
  ]
    .filter((line): line is string => line !== null)
    .join('\n');
}
