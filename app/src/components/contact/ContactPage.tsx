'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Copy, Email, Instagram, Location, Package, Phone, Warning, XSocial } from '@/components/Icon';
import {
  contactPage,
  siteConfig,
  inquiryTypes,
  getInquiryType,
  parseInquiryType,
  payInFullSavings,
  responseTimeDetail,
  serviceArea,
  type InquiryTypeId,
} from '@/lib/content';
import {
  buildInquiryBody,
  type ContactInquiry,
} from '@/lib/contact-inquiry';
import { submitInquiry } from '@/lib/submit-inquiry';
import {
  weddingPackages,
  weddingAddOns,
  pricingConfig,
  formatPrice,
} from '@/lib/content/wedding-pricing';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

/** Shown only after a failed send: the email fallback, plus copy-to-clipboard. */
type SendFailure = { copy: 'idle' | 'copied' | 'failed' } | null;

type PricingSelection = {
  pkg: (typeof weddingPackages)[number];
  addons: Array<(typeof weddingAddOns)[number] & { qty: number }>;
  payInFull: boolean;
  total: number;
  discount: number;
};

const referralSources = [
  'Google Search',
  'Instagram',
  'Word of Mouth',
  'Wedding Vendor Referral',
  'Past Client',
  'Other',
];

const requiredFieldOrder: (keyof FormErrors)[] = ['name', 'email', 'message'];

function parsePricingFromSearch(search: string): PricingSelection | null {
  const params = new URLSearchParams(search);
  const packageId = params.get('package');
  if (!packageId) return null;

  const pkg = weddingPackages.find((p) => p.id === packageId);
  if (!pkg) return null;

  const addonIds = (params.get('addons') || '').split(',').filter(Boolean);
  const addons = addonIds
    .map((id) => {
      const addon = weddingAddOns.find((a) => a.id === id);
      if (!addon) return null;
      const qtyParam = params.get(`qty_${id}`);
      const qty = qtyParam ? Math.min(parseInt(qtyParam, 10) || 1, addon.maxQuantity || 4) : 1;
      return { ...addon, qty };
    })
    .filter((a): a is NonNullable<typeof a> => a !== null);

  const payInFull = params.get('payInFull') === '1';
  const addOnsTotal = addons.reduce((sum, a) => sum + a.price * a.qty, 0);
  const subtotal = pkg.price + addOnsTotal;
  const discount = payInFull ? pricingConfig.payInFullDiscount : 0;
  const total = subtotal - discount;

  return { pkg, addons, payInFull, total, discount };
}

function buildPrefillMessage(selection: PricingSelection): string {
  const { pkg, addons, payInFull, total } = selection;
  const lines = [`Hi! I'm interested in the ${pkg.name} package (${formatPrice(pkg.price)}).`];
  if (addons.length > 0) {
    lines.push('');
    lines.push('Add-ons:');
    for (const a of addons) {
      const qtyStr = a.qty > 1 ? ` x${a.qty}` : '';
      lines.push(`- ${a.name}${qtyStr} (${formatPrice(a.price * a.qty)})`);
    }
  }
  if (payInFull) {
    lines.push('');
    lines.push(`I'd like to pay in full for the ${payInFullSavings} discount.`);
  }
  lines.push('');
  lines.push(`Estimated total: ${formatPrice(total)}`);
  lines.push('');
  lines.push('Could you let me know about availability for my date?');
  return lines.join('\n');
}

export default function ContactPage() {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [pricingSelection, setPricingSelection] = useState<PricingSelection | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    type: '' as InquiryTypeId | '',
    date: '',
    referralSource: '',
    message: '',
    companyWebsite: '', // honeypot, leave empty
  });

  // Client-only URL parse; avoids Next useSearchParams CSR bailout (empty form without JS)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const selection = parsePricingFromSearch(window.location.search);
    const type: InquiryTypeId | '' = selection ? 'wedding' : parseInquiryType(params.get('type'));
    if (selection) setPricingSelection(selection);
    if (!type) return;
    const prefill = selection ? buildPrefillMessage(selection) : getInquiryType(type).prefill;
    setFormData((prev) => ({
      ...prev,
      type: prev.type || type,
      message: prev.message || prefill,
    }));
  }, []);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [failure, setFailure] = useState<SendFailure>(null);

  const validateForm = (): FormErrors => {
    const newErrors: FormErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.message.trim()) {
      newErrors.message = 'Message is required';
    } else if (formData.message.trim().length < 10) {
      newErrors.message = 'Message must be at least 10 characters';
    }

    return newErrors;
  };

  const focusFirstInvalidField = (newErrors: FormErrors) => {
    const firstErrorField = requiredFieldOrder.find((field) => newErrors[field]);
    if (!firstErrorField || !formRef.current) return;

    requestAnimationFrame(() => {
      const field = formRef.current?.querySelector<HTMLElement>(`[name="${firstErrorField}"]`);
      field?.focus();
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
    // Clear error when user starts typing
    if (errors[name as keyof FormErrors]) {
      setErrors({ ...errors, [name]: undefined });
    }
  };

  const inquiry = (): ContactInquiry => ({
    name: formData.name,
    email: formData.email,
    phone: formData.phone,
    eventType: formData.type ? getInquiryType(formData.type).label : '',
    date: formData.date,
    referralSource: formData.referralSource,
    message: formData.message,
  });

  const copyInquiry = async () => {
    const body = buildInquiryBody(inquiry());

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(body);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = body;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.left = '-9999px';
        document.body.appendChild(textarea);
        textarea.select();
        const copied = document.execCommand('copy');
        document.body.removeChild(textarea);
        if (!copied) {
          throw new Error('Copy command failed');
        }
      }

      setFailure({ copy: 'copied' });
    } catch {
      setFailure({ copy: 'failed' });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFailure(null);

    const validationErrors = validateForm();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      focusFirstInvalidField(validationErrors);
      return;
    }

    setIsSubmitting(true);
    const sent = await submitInquiry(inquiry(), formData.companyWebsite);
    setIsSubmitting(false);

    if (sent) {
      router.push(`/contact/thanks/${formData.type ? `?type=${formData.type}` : ''}`);
    } else {
      setFailure({ copy: 'idle' });
    }
  };

  const contactInfo = [
    { icon: Email, label: 'Email', value: siteConfig.email, href: `mailto:${siteConfig.email}` },
    { icon: Phone, label: 'Phone', value: siteConfig.phone, href: siteConfig.phoneHref },
    { icon: Location, label: 'Location', value: serviceArea.cities, href: undefined },
  ];

  const socialLinks = [
    { icon: Instagram, href: siteConfig.social.instagram, label: 'Instagram' },
    { icon: XSocial, href: siteConfig.social.twitter, label: 'X' },
  ];

  /** Required fields always reserve their error line, so a message never moves the form. */
  const fieldError = (field: keyof FormErrors) => (
    <p id={`${field}-error`} className="field-error" role={errors[field] ? 'alert' : undefined}>
      {errors[field] && (
        <>
          <Warning aria-hidden />
          {errors[field]}
        </>
      )}
    </p>
  );

  const required = (
    <>
      <span className="text-ink-quiet" aria-hidden="true"> *</span>
      <span className="sr-only"> (required)</span>
    </>
  );
  const optional = <span className="text-ink-quiet"> (optional)</span>;

  return (
    <div>
      <section className="page-section">
        <div className="page-column">
          <div className="mb-12 max-w-prose">
            <h1 className="mb-4 text-display font-medium text-ink">{contactPage.title}</h1>
            <p className="text-body text-ink-quiet">{contactPage.description}</p>
          </div>

          <div className="grid grid-cols-1 gap-12 lg:grid-cols-3">
            {/* Form first in the DOM so it leads on mobile; sits right on desktop. */}
            <div className="lg:order-2 lg:col-span-2">
              <div className="border border-line bg-surface p-6 md:p-12">
                {pricingSelection && (
                  <div className="mb-8 border border-line p-4">
                    <div className="mb-3 flex items-center gap-2">
                      <Package className="text-ink-quiet" />
                      <h2 className="text-small font-medium text-ink">Your selection</h2>
                    </div>
                    <dl className="space-y-2 text-small tabular-nums">
                      <div className="flex justify-between gap-4">
                        <dt className="text-ink-quiet">{pricingSelection.pkg.name}</dt>
                        <dd className="text-ink">{formatPrice(pricingSelection.pkg.price)}</dd>
                      </div>
                      {pricingSelection.addons.map((a) => (
                        <div key={a.id} className="flex justify-between gap-4">
                          <dt className="text-ink-quiet">
                            {a.name}
                            {a.qty > 1 ? ` x${a.qty}` : ''}
                          </dt>
                          <dd className="text-ink">{formatPrice(a.price * a.qty)}</dd>
                        </div>
                      ))}
                      {pricingSelection.discount > 0 && (
                        <div className="flex justify-between gap-4">
                          <dt className="text-ink-quiet">Pay-in-full discount</dt>
                          <dd className="text-ink">-{formatPrice(pricingSelection.discount)}</dd>
                        </div>
                      )}
                      <div className="mt-2 flex justify-between gap-4 border-t border-line pt-2">
                        <dt className="font-medium text-ink">Total</dt>
                        <dd className="font-medium text-ink">{formatPrice(pricingSelection.total)}</dd>
                      </div>
                    </dl>
                  </div>
                )}

                <form ref={formRef} onSubmit={handleSubmit} noValidate aria-label="Contact form" className="relative">
                  <div className="mb-4">
                    <label htmlFor="name" className="field-label">
                      Name{required}
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      disabled={isSubmitting}
                      aria-required="true"
                      aria-invalid={!!errors.name}
                      aria-describedby="name-error"
                      autoComplete="name"
                      className="field"
                    />
                    {fieldError('name')}
                  </div>

                  <div className="mb-4 grid grid-cols-1 gap-6 md:grid-cols-2">
                    <div>
                      <label htmlFor="email" className="field-label">
                        Email{required}
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        disabled={isSubmitting}
                        aria-required="true"
                        aria-invalid={!!errors.email}
                        aria-describedby="email-error"
                        autoComplete="email"
                        className="field"
                      />
                      {fieldError('email')}
                    </div>
                    <div>
                      <label htmlFor="phone" className="field-label">
                        Phone{optional}
                      </label>
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        disabled={isSubmitting}
                        autoComplete="tel"
                        className="field"
                      />
                    </div>
                  </div>

                  <div className="mb-6 grid grid-cols-1 gap-6 md:grid-cols-2">
                    <div>
                      <label htmlFor="type" className="field-label">
                        Type of work{optional}
                      </label>
                      <select
                        id="type"
                        name="type"
                        value={formData.type}
                        onChange={handleChange}
                        disabled={isSubmitting}
                        className="field"
                      >
                        <option value="">Select an option</option>
                        {inquiryTypes.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="date" className="field-label">
                        Date{optional}
                      </label>
                      <input
                        type="date"
                        id="date"
                        name="date"
                        value={formData.date}
                        onChange={handleChange}
                        disabled={isSubmitting}
                        className="field"
                      />
                    </div>
                  </div>

                  <div className="mb-6">
                    <label htmlFor="referralSource" className="field-label">
                      How did you hear about me?{optional}
                    </label>
                    <select
                      id="referralSource"
                      name="referralSource"
                      value={formData.referralSource}
                      onChange={handleChange}
                      disabled={isSubmitting}
                      className="field"
                    >
                      <option value="">Select an option</option>
                      {referralSources.map((source) => (
                        <option key={source} value={source}>
                          {source}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="mb-4">
                    <label htmlFor="message" className="field-label">
                      Message{required}
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      disabled={isSubmitting}
                      aria-required="true"
                      aria-invalid={!!errors.message}
                      aria-describedby="message-error"
                      rows={6}
                      className="field resize-none"
                    />
                    {fieldError('message')}
                  </div>

                  {/* Honeypot, hidden from people. Sent to FormSubmit as _honey. */}
                  <div className="absolute -left-[9999px] h-0 overflow-hidden opacity-0" aria-hidden="true">
                    <label htmlFor="companyWebsite">Company website</label>
                    <input
                      id="companyWebsite"
                      name="companyWebsite"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={formData.companyWebsite}
                      onChange={handleChange}
                    />
                  </div>

                  <p className="mb-4 text-small text-ink-quiet">{responseTimeDetail}</p>

                  <button type="submit" disabled={isSubmitting} aria-busy={isSubmitting} className="button-primary w-full">
                    {isSubmitting ? (
                      <>
                        <span
                          className="h-4 w-4 animate-spin rounded-full border-2 border-on-action border-t-transparent"
                          aria-hidden="true"
                        />
                        Sending
                      </>
                    ) : failure ? (
                      'Try again'
                    ) : (
                      'Send'
                    )}
                  </button>

                  {failure && (
                    <div className="mt-6 border border-danger/60 p-4" role="alert">
                      <div className="flex items-start gap-3">
                        <Warning size={20} className="mt-0.5 shrink-0 text-danger" />
                        <div className="space-y-4 text-small text-ink">
                          <p>
                            Your message did not send. Try again, or email me at{' '}
                            <a href={`mailto:${siteConfig.email}`} className="text-link">
                              {siteConfig.email}
                            </a>
                            . You can copy what you wrote and paste it into the email.
                          </p>
                          <div className="flex flex-wrap items-center gap-4">
                            <button type="button" onClick={copyInquiry} className="button-secondary">
                              <Copy />
                              Copy inquiry
                            </button>
                            <p className="flex min-h-[1.375rem] items-center gap-1.5 text-ink-quiet" role="status">
                              {failure.copy === 'copied' && (
                                <>
                                  <Check className="text-success" />
                                  Copied. Paste it into your email.
                                </>
                              )}
                              {failure.copy === 'failed' && (
                                <>
                                  <Warning className="text-danger" />
                                  Copy did not work in this browser. Your message is still in the form.
                                </>
                              )}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </form>
              </div>
            </div>

            <aside className="lg:order-1 lg:col-span-1" aria-label="Contact details">
              <ul className="mb-8 space-y-6">
                {contactInfo.map((item) => {
                  const content = (
                    <>
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center border border-line text-ink-quiet transition-colors group-hover:border-line-strong">
                        <item.icon size={20} />
                      </span>
                      <span>
                        <span className="block text-small text-ink-quiet">{item.label}</span>
                        <span className={`block text-body text-ink ${item.href ? 'group-hover:underline group-active:text-ink-quiet' : ''}`}>
                          {item.value}
                        </span>
                      </span>
                    </>
                  );

                  return (
                    <li key={item.label}>
                      {item.href ? (
                        <a href={item.href} className="group flex items-center gap-4 underline-offset-4">
                          {content}
                        </a>
                      ) : (
                        <div className="flex items-center gap-4">{content}</div>
                      )}
                    </li>
                  );
                })}
              </ul>

              <div className="flex gap-3">
                {socialLinks.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-12 w-12 items-center justify-center border border-line-strong text-ink transition-colors hover:border-ink active:bg-ink/10"
                    aria-label={social.label}
                  >
                    <social.icon size={20} />
                  </a>
                ))}
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section className="page-section border-t border-line">
        <div className="page-column">
          <div className="max-w-prose">
            <h2 className="mb-4 text-body font-medium text-ink">Common questions</h2>
            <Accordion type="single" collapsible>
              {contactPage.faq.map((item, index) => (
                <AccordionItem key={index} value={`faq-${index}`}>
                  <AccordionTrigger>{item.question}</AccordionTrigger>
                  <AccordionContent>{item.answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>

      <section className="page-section border-t border-line">
        <div className="page-column">
          <div className="max-w-prose">
            <h2 className="mb-4 text-body font-medium text-ink">Based in {serviceArea.base}</h2>
            <p className="text-body text-ink-quiet">
              {serviceArea.summary} {serviceArea.travel} {serviceArea.weddingTravel}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
