'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Mail, Phone, MapPin, Instagram, Twitter, Copy, AlertCircle, Package } from 'lucide-react';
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
    {
      icon: Mail,
      label: 'Email',
      value: siteConfig.email,
      href: `mailto:${siteConfig.email}`,
    },
    {
      icon: Phone,
      label: 'Phone',
      value: siteConfig.phone,
      href: siteConfig.phoneHref,
    },
    {
      icon: MapPin,
      label: 'Location',
      value: serviceArea.cities,
      href: undefined,
    },
  ];

  const socialLinks = [
    { icon: Instagram, href: siteConfig.social.instagram, label: 'Instagram' },
    { icon: Twitter, href: siteConfig.social.twitter, label: 'X' },
  ];

  const inputClass = (invalid: boolean) =>
    `w-full bg-[#0a0a0a] border text-[var(--ink)] px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#c9a962] transition-colors ${invalid ? 'border-red-500' : 'border-white/15 focus:border-[#c9a962]'}`;
  const plainInputClass = 'w-full bg-[#0a0a0a] border border-white/15 text-[var(--ink)] px-4 py-3 focus:border-[#c9a962] focus:outline-none focus:ring-2 focus:ring-[#c9a962] transition-colors';

  const fieldError = (field: keyof FormErrors) =>
    errors[field] ? (
      <p id={`${field}-error`} className="mt-1 text-red-400 text-xs flex items-center" role="alert">
        <AlertCircle size={12} className="mr-1" />
        {errors[field]}
      </p>
    ) : null;

  const required = (
    <>
      <span className="text-[#c9a962]" aria-hidden="true"> *</span>
      <span className="sr-only"> (required)</span>
    </>
  );
  const optional = <span className="text-[var(--ink-muted)] text-xs"> (optional)</span>;

  return (
    <div className="bg-[#0a0a0a] min-h-screen">
      <section className="pt-10 pb-20 md:pt-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-3xl mb-10">
            <h1 className="font-wedding-display text-5xl md:text-6xl text-[var(--ink)] mb-4">
              {contactPage.title}
            </h1>
            <p className="text-[var(--ink-secondary)] text-lg">{contactPage.description}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Form first in the DOM so it leads on mobile; sits right on desktop. */}
            <div className="lg:col-span-2 lg:order-2">
              <div className="bg-[#101010] border border-white/10 p-6 md:p-12">
                {pricingSelection && (
                  <div className="mb-8 p-4 border border-[#c9a962]/30 bg-[#c9a962]/5">
                    <div className="flex items-center gap-2 mb-3">
                      <Package size={16} className="text-[#c9a962]" />
                      <h2 className="text-[var(--ink)] font-medium text-sm">Your selection</h2>
                    </div>
                    <div className="space-y-1.5 text-sm">
                      <div className="flex justify-between">
                        <span className="text-[var(--ink-secondary)]">{pricingSelection.pkg.name}</span>
                        <span className="text-[var(--ink)]">{formatPrice(pricingSelection.pkg.price)}</span>
                      </div>
                      {pricingSelection.addons.map((a) => (
                        <div key={a.id} className="flex justify-between">
                          <span className="text-[var(--ink-secondary)]">
                            {a.name}{a.qty > 1 ? ` x${a.qty}` : ''}
                          </span>
                          <span className="text-[var(--ink)]">{formatPrice(a.price * a.qty)}</span>
                        </div>
                      ))}
                      {pricingSelection.discount > 0 && (
                        <div className="flex justify-between">
                          <span className="text-[#c9a962]">Pay-in-full discount</span>
                          <span className="text-[#c9a962]">-{formatPrice(pricingSelection.discount)}</span>
                        </div>
                      )}
                      <div className="flex justify-between pt-2 border-t border-[#c9a962]/20 mt-2">
                        <span className="text-[var(--ink)] font-medium">Total</span>
                        <span className="text-[var(--ink)] font-semibold">{formatPrice(pricingSelection.total)}</span>
                      </div>
                    </div>
                  </div>
                )}

                <form
                  ref={formRef}
                  onSubmit={handleSubmit}
                  noValidate
                  aria-label="Contact form"
                  className="relative"
                >
                  <div className="mb-6">
                    <label htmlFor="name" className="block text-[var(--ink-secondary)] text-sm mb-2">
                      Name{required}
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      aria-required="true"
                      aria-invalid={!!errors.name}
                      aria-describedby={errors.name ? 'name-error' : undefined}
                      autoComplete="name"
                      className={inputClass(!!errors.name)}
                    />
                    {fieldError('name')}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div>
                      <label htmlFor="email" className="block text-[var(--ink-secondary)] text-sm mb-2">
                        Email{required}
                      </label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        aria-required="true"
                        aria-invalid={!!errors.email}
                        aria-describedby={errors.email ? 'email-error' : undefined}
                        autoComplete="email"
                        className={inputClass(!!errors.email)}
                      />
                      {fieldError('email')}
                    </div>
                    <div>
                      <label htmlFor="phone" className="block text-[var(--ink-secondary)] text-sm mb-2">
                        Phone{optional}
                      </label>
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        autoComplete="tel"
                        className={plainInputClass}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div>
                      <label htmlFor="type" className="block text-[var(--ink-secondary)] text-sm mb-2">
                        Type of work{optional}
                      </label>
                      <select
                        id="type"
                        name="type"
                        value={formData.type}
                        onChange={handleChange}
                        className={plainInputClass}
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
                      <label htmlFor="date" className="block text-[var(--ink-secondary)] text-sm mb-2">
                        Date{optional}
                      </label>
                      <input
                        type="date"
                        id="date"
                        name="date"
                        value={formData.date}
                        onChange={handleChange}
                        className={`${plainInputClass} [color-scheme:dark]`}
                      />
                    </div>
                  </div>

                  <div className="mb-6">
                    <label htmlFor="referralSource" className="block text-[var(--ink-secondary)] text-sm mb-2">
                      How did you hear about me?{optional}
                    </label>
                    <select
                      id="referralSource"
                      name="referralSource"
                      value={formData.referralSource}
                      onChange={handleChange}
                      className={plainInputClass}
                    >
                      <option value="">Select an option</option>
                      {referralSources.map((source) => (
                        <option key={source} value={source}>
                          {source}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="mb-8">
                    <label htmlFor="message" className="block text-[var(--ink-secondary)] text-sm mb-2">
                      Message{required}
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      aria-required="true"
                      aria-invalid={!!errors.message}
                      aria-describedby={errors.message ? 'message-error' : 'message-hint'}
                      rows={6}
                      className={`${inputClass(!!errors.message)} resize-none`}
                      placeholder="The date, the place and what you need."
                    />
                    {fieldError('message') ?? (
                      <p id="message-hint" className="mt-1 text-[var(--ink-muted)] text-xs">
                        Include the date, location and any questions you have.
                      </p>
                    )}
                  </div>

                  {/* Honeypot, hidden from people. Sent to FormSubmit as _honey. */}
                  <div className="absolute -left-[9999px] opacity-0 h-0 overflow-hidden" aria-hidden="true">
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

                  <p className="text-[var(--ink-secondary)] text-sm mb-4">{responseTimeDetail}</p>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-[#c9a962] text-[#0a0a0a] py-4 px-6 font-medium tracking-[0.14em] uppercase text-xs sm:text-sm hover:bg-[#f4f1ea] transition-colors duration-300 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-[#c9a962] focus:ring-offset-2 focus:ring-offset-[#101010]"
                  >
                    {isSubmitting ? (
                      <>
                        <span>Sending...</span>
                        <div className="w-4 h-4 border-2 border-[#0a0a0a] border-t-transparent rounded-full animate-spin" aria-hidden="true" />
                        <span className="sr-only">Sending your inquiry</span>
                      </>
                    ) : (
                      <>
                        <span>Send</span>
                        <Mail size={16} aria-hidden="true" />
                      </>
                    )}
                  </button>

                  {failure && (
                    <div className="mt-6 p-4 border bg-red-900/30 border-red-500/50" role="alert">
                      <div className="flex items-start gap-3">
                        <AlertCircle className="text-red-400 flex-shrink-0 mt-0.5" size={20} />
                        <div className="space-y-3 text-sm">
                          <p className="text-red-200">
                            Your message did not send. Email me at{' '}
                            <a href={`mailto:${siteConfig.email}`} className="underline text-[var(--ink)]">
                              {siteConfig.email}
                            </a>
                            . You can copy what you wrote and paste it into the email.
                          </p>
                          <button
                            type="button"
                            onClick={copyInquiry}
                            className="inline-flex items-center gap-2 border border-[#c9a962] px-4 py-2 text-[#c9a962] text-xs tracking-wider uppercase hover:bg-[#c9a962] hover:text-[#0a0a0a] transition-colors"
                          >
                            <Copy size={14} aria-hidden="true" />
                            Copy inquiry
                          </button>
                          {failure.copy !== 'idle' && (
                            <p className="text-[#d8d4cc]" role="status">
                              {failure.copy === 'copied'
                                ? 'Copied. Paste it into your email.'
                                : 'Copy did not work in this browser. Your message is still in the form.'}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </form>
              </div>
            </div>

            <aside className="lg:col-span-1 lg:order-1" aria-label="Contact details">
              <ul className="space-y-6 mb-10">
                {contactInfo.map((item) => {
                  const content = (
                    <>
                      <div className="w-12 h-12 border border-white/15 flex items-center justify-center group-hover:border-[#c9a962] transition-colors">
                        <item.icon size={18} className="text-[#c9a962]" />
                      </div>
                      <div>
                        <p className="text-[var(--ink-muted)] text-xs uppercase tracking-[0.12em]">{item.label}</p>
                        <p className={`text-[var(--ink)] mt-0.5 ${item.href ? 'group-hover:text-[#c9a962] transition-colors' : ''}`}>
                          {item.value}
                        </p>
                      </div>
                    </>
                  );

                  return (
                    <li key={item.label}>
                      {item.href ? (
                        <a href={item.href} className="flex items-center space-x-4 group">
                          {content}
                        </a>
                      ) : (
                        <div className="flex items-center space-x-4">{content}</div>
                      )}
                    </li>
                  );
                })}
              </ul>

              <div className="flex space-x-3">
                {socialLinks.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-12 h-12 border border-white/15 flex items-center justify-center hover:border-[#c9a962] hover:text-[#c9a962] transition-colors text-[var(--ink)]"
                    aria-label={social.label}
                  >
                    <social.icon size={18} />
                  </a>
                ))}
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 border-t border-white/10">
        <div className="max-w-3xl mx-auto">
          <h2 className="font-wedding-display text-4xl md:text-5xl text-[var(--ink)] text-center mb-12">
            Common questions
          </h2>
          <Accordion type="single" collapsible className="space-y-0">
            {contactPage.faq.map((item, index) => (
              <AccordionItem key={index} value={`faq-${index}`} className="border-b border-white/10">
                <AccordionTrigger className="text-[var(--ink)] hover:text-[#c9a962] text-left py-5 text-sm font-medium">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="text-[var(--ink-secondary)] text-sm leading-relaxed pb-5">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-[#101010] border-t border-white/10">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="font-wedding-display text-4xl md:text-5xl text-[var(--ink)] mb-6">
            Based in {serviceArea.base}
          </h2>
          <p className="text-[var(--ink-secondary)]">{serviceArea.summary} {serviceArea.travel} {serviceArea.weddingTravel}</p>
        </div>
      </section>
    </div>
  );
}
