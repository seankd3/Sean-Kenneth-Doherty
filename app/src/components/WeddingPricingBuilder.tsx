'use client';

import { useState, useCallback, useEffect, useRef, type ReactNode } from 'react';
import Link from 'next/link';
import { CaretUp, Check, Minus, Plus } from '@/components/Icon';
import Reveal from '@/components/Reveal';
import {
  weddingPackages,
  weddingAddOns,
  pricingConfig,
  formatPrice,
  type WeddingPackage,
  type WeddingAddOn,
} from '@/lib/content/wedding-pricing';
import { contactHref, getInquiryType, retainer as retainerPercent, serviceArea } from '@/lib/content';

function buildContactUrl(
  packageId: string,
  addOnIds: Set<string>,
  quantities: Record<string, number>,
  payInFull: boolean,
): string {
  const params = new URLSearchParams();
  params.set('type', 'wedding');
  params.set('package', packageId);
  if (addOnIds.size > 0) {
    params.set('addons', Array.from(addOnIds).join(','));
  }
  for (const [id, qty] of Object.entries(quantities)) {
    if (addOnIds.has(id) && qty > 1) {
      params.set(`qty_${id}`, String(qty));
    }
  }
  if (payInFull) {
    params.set('payInFull', '1');
  }
  return `/contact/?${params.toString()}`;
}

export default function WeddingPricingBuilder() {
  const [selectedPackageId, setSelectedPackageId] = useState(weddingPackages[0].id);
  const [selectedAddOnIds, setSelectedAddOnIds] = useState<Set<string>>(new Set());
  const [addOnQuantities, setAddOnQuantities] = useState<Record<string, number>>({});
  const [payInFull, setPayInFull] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState(false);
  const packageGroupRef = useRef<HTMLDivElement>(null);

  const selectedPackage = weddingPackages.find((p) => p.id === selectedPackageId)!;

  // Switching packages drops add-ons the new package already includes.
  const selectPackage = useCallback((pkgId: string) => {
    const pkg = weddingPackages.find((p) => p.id === pkgId);
    if (!pkg) return;
    setSelectedPackageId(pkgId);
    setSelectedAddOnIds((prev) => {
      const next = new Set(prev);
      for (const id of pkg.includedAddOns) {
        next.delete(id);
      }
      return next;
    });
  }, []);

  const toggleAddOn = useCallback((addOnId: string) => {
    setSelectedAddOnIds((prev) => {
      const next = new Set(prev);
      if (next.has(addOnId)) {
        next.delete(addOnId);
      } else {
        next.add(addOnId);
      }
      return next;
    });
  }, []);

  const setQuantity = useCallback((addOnId: string, qty: number) => {
    setAddOnQuantities((prev) => ({ ...prev, [addOnId]: qty }));
  }, []);

  // Arrow keys move between packages, as in a native radio group.
  useEffect(() => {
    const group = packageGroupRef.current;
    if (!group) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      const items = Array.from(group.querySelectorAll<HTMLButtonElement>('[role="radio"]'));
      const currentIndex = items.findIndex((el) => el.getAttribute('aria-checked') === 'true');
      if (currentIndex === -1) return;

      const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1;
      const nextIndex = (currentIndex + step + items.length) % items.length;
      e.preventDefault();
      items[nextIndex].focus();
      const pkgId = items[nextIndex].getAttribute('data-pkg-id');
      if (pkgId) selectPackage(pkgId);
    };

    group.addEventListener('keydown', handleKeyDown);
    return () => group.removeEventListener('keydown', handleKeyDown);
  }, [selectPackage]);

  const addOnsTotal = weddingAddOns.reduce((sum, addon) => {
    if (!selectedAddOnIds.has(addon.id)) return sum;
    const qty = addon.hasQuantity ? (addOnQuantities[addon.id] || 1) : 1;
    return sum + addon.price * qty;
  }, 0);

  const subtotal = selectedPackage.price + addOnsTotal;
  const discount = payInFull ? pricingConfig.payInFullDiscount : 0;
  const total = subtotal - discount;

  // Payment plan: retainer up front, remainder spread over months until the wedding.
  const retainer = Math.round(total * pricingConfig.retainerPercent / 100);
  const remainder = total - retainer;
  const monthlyPayments = remainder > 0 ? Math.max(1, Math.min(12, Math.round(remainder / 400))) : 0;
  const perMonth = monthlyPayments > 0 ? Math.round(remainder / monthlyPayments) : 0;

  const activeAddOns = weddingAddOns.filter((a) => selectedAddOnIds.has(a.id));
  const contactUrl = buildContactUrl(selectedPackageId, selectedAddOnIds, addOnQuantities, payInFull);

  const summary: SummaryProps = {
    selectedPackage,
    activeAddOns,
    addOnQuantities,
    payInFull,
    onTogglePayInFull: () => setPayInFull((p) => !p),
    subtotal,
    discount,
    total,
    retainer,
    perMonth,
    monthlyPayments,
    contactUrl,
  };

  return (
    <section id="pricing" className="page-column page-section border-t border-line">
      <Reveal className="mb-12">
        <h2 className="text-body font-medium text-ink">Build your collection</h2>
        <p className="mt-2 max-w-prose text-body text-ink-quiet">
          Every collection includes editing, a private online gallery with full-resolution downloads,
          and a print release.
        </p>
      </Reveal>

      <div className="lg:grid lg:grid-cols-3 lg:gap-12">
        <div className="flex flex-col gap-12 lg:col-span-2">
          <Reveal>
            <fieldset>
              <legend className="mb-4 text-small font-medium text-ink">Package</legend>
              <div
                ref={packageGroupRef}
                role="radiogroup"
                aria-label="Wedding packages"
                className="grid grid-cols-1 gap-4 sm:grid-cols-2"
              >
                {weddingPackages.map((pkg) => (
                  <PackageCard
                    key={pkg.id}
                    pkg={pkg}
                    selected={pkg.id === selectedPackageId}
                    onSelect={selectPackage}
                  />
                ))}
              </div>
            </fieldset>
          </Reveal>

          <Reveal delay={0.05}>
            <fieldset>
              <legend className="mb-4 text-small font-medium text-ink">Add-ons</legend>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {weddingAddOns.map((addon) => (
                  <AddOnToggle
                    key={addon.id}
                    addon={addon}
                    included={selectedPackage.includedAddOns.includes(addon.id)}
                    selected={selectedAddOnIds.has(addon.id)}
                    quantity={addOnQuantities[addon.id] || 1}
                    onToggle={toggleAddOn}
                    onQuantityChange={setQuantity}
                  />
                ))}
              </div>
            </fieldset>
          </Reveal>

          <Reveal className="border border-line bg-surface p-6 md:p-8">
            <h3 className="text-body font-medium text-ink">Destination and custom</h3>
            <p className="mt-2 max-w-prose text-small text-ink-quiet">
              Multi-day celebrations, destination weddings or something bespoke: I&apos;ll build a
              collection around your timeline. {serviceArea.weddingTravel}
            </p>
            <Link href={contactHref('wedding')} className="button-secondary mt-6">
              {getInquiryType('wedding').verb}
            </Link>
          </Reveal>
        </div>

        <div className="hidden lg:block">
          <div className="sticky top-24 border border-line bg-surface p-6">
            <h3 className="mb-6 text-body font-medium text-ink">Your collection</h3>
            <SummaryBreakdown {...summary} />
          </div>
        </div>
      </div>

      {/* Phones: a fixed total bar that opens the same breakdown. */}
      <div data-fixed-chrome="" className="hide-short-viewport fixed inset-x-0 bottom-0 z-40 lg:hidden">
        {mobileExpanded && (
          <div id="mobile-pricing-breakdown" className="border-t border-line bg-surface">
            <div className="max-h-[60vh] overflow-y-auto overscroll-contain p-5">
              <SummaryBreakdown {...summary} />
            </div>
          </div>
        )}

        <div
          className="flex items-center justify-between gap-3 border-t border-line bg-canvas/95 px-5 pt-3 backdrop-blur-md"
          style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
        >
          <button
            type="button"
            onClick={() => setMobileExpanded((e) => !e)}
            aria-expanded={mobileExpanded}
            aria-controls="mobile-pricing-breakdown"
            className="flex min-h-11 min-w-0 items-center gap-2 text-left text-ink transition-colors hover:text-ink-quiet active:text-ink-quiet"
          >
            <span className="text-body font-medium tabular-nums" aria-live="polite">
              {formatPrice(total)}
            </span>
            <CaretUp
              className={`shrink-0 text-ink-quiet transition-transform duration-200 ${mobileExpanded ? 'rotate-180' : ''}`}
            />
            <span className="truncate text-small text-ink-quiet tabular-nums">
              {payInFull ? 'Pay in full' : `${formatPrice(retainer)} retainer`}
            </span>
          </button>
          <Link href={contactUrl} className="button-primary">
            Check availability
          </Link>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Parts
// ---------------------------------------------------------------------------

function PackageCard({
  pkg,
  selected,
  onSelect,
}: {
  pkg: WeddingPackage;
  selected: boolean;
  onSelect: (id: string) => void;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      data-pkg-id={pkg.id}
      tabIndex={selected ? 0 : -1}
      onClick={() => onSelect(pkg.id)}
      className={`flex flex-col gap-3 border bg-surface p-5 text-left transition-colors ${
        selected ? 'border-ink' : 'border-line hover:border-line-strong active:border-ink'
      }`}
    >
      <div className="flex w-full items-start justify-between gap-3">
        <div>
          <h3 className="text-body font-medium text-ink">{pkg.name}</h3>
          <p className="text-small text-ink-quiet">{pkg.subtitle}</p>
        </div>
        <span
          aria-hidden="true"
          className={`mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
            selected ? 'border-ink' : 'border-line-strong'
          }`}
        >
          <span className={`h-2.5 w-2.5 rounded-full bg-ink transition-opacity ${selected ? 'opacity-100' : 'opacity-0'}`} />
        </span>
      </div>

      <p className="text-body font-medium text-ink tabular-nums">
        {formatPrice(pkg.price)}
        <span className="ml-2 text-small font-normal text-ink-quiet">
          {pkg.hours} hours, {pkg.photoCount} photos
        </span>
      </p>

      <ul className="flex flex-col gap-1">
        {pkg.features.slice(0, 5).map((f) => (
          <li key={f} className="flex items-start gap-2 text-small text-ink-quiet">
            <Check className="mt-1 shrink-0" />
            <span>{f}</span>
          </li>
        ))}
        {pkg.features.length > 5 && (
          <li className="pl-6 text-small text-ink-quiet">{pkg.features.length - 5} more included</li>
        )}
      </ul>
    </button>
  );
}

function AddOnToggle({
  addon,
  included,
  selected,
  quantity,
  onToggle,
  onQuantityChange,
}: {
  addon: WeddingAddOn;
  included: boolean;
  selected: boolean;
  quantity: number;
  onToggle: (id: string) => void;
  onQuantityChange: (id: string, qty: number) => void;
}) {
  const active = selected && !included;
  const max = addon.maxQuantity || 4;

  return (
    <div
      className={`flex items-center border bg-surface transition-colors ${
        included ? 'border-line' : active ? 'border-ink' : 'border-line hover:border-line-strong'
      }`}
    >
      <button
        type="button"
        role="switch"
        aria-checked={included || active}
        disabled={included}
        onClick={() => onToggle(addon.id)}
        className="flex min-h-12 min-w-0 flex-1 items-center justify-between gap-3 p-3 text-left transition-colors active:bg-ink/5 disabled:cursor-default disabled:active:bg-transparent"
      >
        <span className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden="true"
            className={`flex h-5 w-5 shrink-0 items-center justify-center border transition-colors ${
              included ? 'border-line-strong bg-ink/10 text-ink-quiet' : active ? 'border-ink bg-ink text-canvas' : 'border-line-strong text-transparent'
            }`}
          >
            <Check size={12} />
          </span>
          <span className="min-w-0">
            <span className={`block truncate text-small ${included ? 'text-ink-quiet' : 'text-ink'}`}>
              {addon.name}
            </span>
            {included && <span className="block text-small text-ink-quiet">Included</span>}
          </span>
        </span>
        <span className={`shrink-0 text-small tabular-nums ${included ? 'text-ink-quiet line-through' : 'text-ink'}`}>
          {formatPrice(addon.price)}
        </span>
      </button>

      {/* The stepper is always there for quantity add-ons, so the row never changes size; it is disabled until the add-on is on. */}
      {addon.hasQuantity && (
        <div className="flex shrink-0 items-center gap-1 pr-3">
          <StepButton
            label={`Decrease ${addon.name} quantity`}
            disabled={!active || quantity <= 1}
            onClick={() => onQuantityChange(addon.id, quantity - 1)}
          >
            <Minus size={12} />
          </StepButton>
          <span className={`w-5 text-center text-small tabular-nums ${active ? 'text-ink' : 'text-ink-quiet'}`}>
            {quantity}
          </span>
          <StepButton
            label={`Increase ${addon.name} quantity`}
            disabled={!active || quantity >= max}
            onClick={() => onQuantityChange(addon.id, quantity + 1)}
          >
            <Plus size={12} />
          </StepButton>
        </div>
      )}
    </div>
  );
}

function StepButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex h-8 w-8 items-center justify-center border border-line-strong text-ink transition-colors hover:border-ink active:bg-ink/10 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-line-strong"
    >
      {children}
    </button>
  );
}

interface SummaryProps {
  selectedPackage: WeddingPackage;
  activeAddOns: WeddingAddOn[];
  addOnQuantities: Record<string, number>;
  payInFull: boolean;
  onTogglePayInFull: () => void;
  subtotal: number;
  discount: number;
  total: number;
  retainer: number;
  perMonth: number;
  monthlyPayments: number;
  contactUrl: string;
}

function Row({ label, value, quiet = false }: { label: ReactNode; value: string; quiet?: boolean }) {
  return (
    <div className="flex justify-between gap-4 text-small">
      <span className="text-ink-quiet">{label}</span>
      <span className={`tabular-nums ${quiet ? 'text-ink-quiet' : 'text-ink'}`}>{value}</span>
    </div>
  );
}

/**
 * Every row is always present (the discount shows $0 when off, the payment line
 * always has a sentence), so toggling an option never moves the rows below it.
 */
function SummaryBreakdown({
  selectedPackage,
  activeAddOns,
  addOnQuantities,
  payInFull,
  onTogglePayInFull,
  subtotal,
  discount,
  total,
  retainer,
  perMonth,
  monthlyPayments,
  contactUrl,
}: SummaryProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <Row label={selectedPackage.name} value={formatPrice(selectedPackage.price)} />
        <p className="text-small text-ink-quiet">
          {selectedPackage.hours} hours, {selectedPackage.photoCount} photos
        </p>
      </div>

      <div className="flex flex-col gap-2 border-t border-line pt-4">
        {activeAddOns.length === 0 ? (
          <p className="text-small text-ink-quiet">No add-ons</p>
        ) : (
          activeAddOns.map((addon) => {
            const qty = addon.hasQuantity ? (addOnQuantities[addon.id] || 1) : 1;
            return (
              <Row
                key={addon.id}
                label={qty > 1 ? `${addon.name} \u00d7 ${qty}` : addon.name}
                value={formatPrice(addon.price * qty)}
              />
            );
          })
        )}
      </div>

      <div className="flex flex-col gap-2 border-t border-line pt-4">
        <Row label="Subtotal" value={formatPrice(subtotal)} />
        <button
          type="button"
          role="switch"
          aria-checked={payInFull}
          onClick={onTogglePayInFull}
          className="group flex min-h-11 w-full items-center justify-between gap-3 text-left"
        >
          <span className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className={`relative h-5 w-9 shrink-0 rounded-full border transition-colors ${
                payInFull ? 'border-ink bg-ink' : 'border-line-strong bg-canvas group-hover:border-ink'
              }`}
            >
              <span
                className={`absolute top-0.5 h-3.5 w-3.5 rounded-full transition-[left,background-color] duration-200 ${
                  payInFull ? 'left-4 bg-canvas' : 'left-0.5 bg-ink-quiet'
                }`}
              />
            </span>
            <span className="text-small text-ink">Pay in full</span>
          </span>
          <span className="text-small text-ink-quiet">Save {formatPrice(pricingConfig.payInFullDiscount)}</span>
        </button>
        <Row label="Pay-in-full discount" value={discount > 0 ? `-${formatPrice(discount)}` : formatPrice(0)} quiet={discount === 0} />
      </div>

      <div className="border-t border-line pt-4">
        <div className="flex items-baseline justify-between gap-4">
          <span className="text-body font-medium text-ink">Total</span>
          <span className="text-body font-medium text-ink tabular-nums" aria-live="polite">
            {formatPrice(total)}
          </span>
        </div>
        <p className="mt-1 text-right text-small text-ink-quiet tabular-nums">
          {payInFull || monthlyPayments === 0
            ? 'One payment before your date'
            : `${formatPrice(retainer)} retainer, then ${formatPrice(perMonth)} a month for ${monthlyPayments} ${monthlyPayments === 1 ? 'month' : 'months'}`}
        </p>
      </div>

      <Link href={contactUrl} className="button-primary w-full">
        Check availability
      </Link>

      <p className="text-center text-small text-ink-quiet">
        {retainerPercent} retainer to book, remainder before your date.
      </p>
    </div>
  );
}
