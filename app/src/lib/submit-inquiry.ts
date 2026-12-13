/**
 * Form delivery for the static site, through FormSubmit.co to siteConfig.email.
 * Success means FormSubmit said so; anything else is an error, and visitors
 * never see the provider's own text (it can include setup instructions).
 */
import { siteConfig } from '@/lib/content';
import {
  buildInquiryBody,
  buildInquirySubject,
  type ContactInquiry,
} from '@/lib/contact-inquiry';

export async function submitInquiry(
  inquiry: ContactInquiry,
  honeypot: string
): Promise<boolean> {
  try {
    const res = await fetch(
      `https://formsubmit.co/ajax/${encodeURIComponent(siteConfig.email)}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: inquiry.name.trim(),
          email: inquiry.email,
          phone: inquiry.phone,
          inquiryType: inquiry.eventType,
          date: inquiry.date,
          referralSource: inquiry.referralSource,
          message: buildInquiryBody(inquiry),
          _subject: buildInquirySubject(inquiry),
          _replyto: inquiry.email,
          _template: 'table',
          _captcha: 'false',
          // The form's hidden honeypot field. FormSubmit drops the
          // submission server-side when it is not empty.
          _honey: honeypot,
        }),
      }
    );
    if (!res.ok) return false;
    const data = (await res.json().catch(() => ({}))) as { success?: unknown };
    return data.success === true || data.success === 'true';
  } catch {
    return false;
  }
}
