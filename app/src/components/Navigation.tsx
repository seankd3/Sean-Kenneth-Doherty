'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { Close, Download, Menu } from '@/components/Icon';
import {
  primaryNavigationLinks,
  mobileExtraNavigationLinks,
  contactCta,
  resumeNavigationLinks,
  resumePdfCta,
  type NavItem,
} from '@/lib/content';
import { withBasePath } from '@/lib/site-paths';
import { useScrollLock } from '@/hooks/use-scroll-lock';

/**
 * `currentPath` comes from the server (RouteShell), not usePathname(), so the
 * prerendered HTML and hydration agree, including on the shared 404 page.
 * Each route renders its own Navigation, so menu state resets on navigation.
 */
const Navigation = ({ currentPath }: { currentPath: string | null }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const menuDialogRef = useRef<HTMLDialogElement>(null);
  const openButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const pathname = currentPath;

  const isResume = pathname === '/resume/' || Boolean(pathname?.startsWith('/resume/'));

  const closeMenu = useCallback(() => {
    setIsMobileMenuOpen(false);
  }, []);

  useScrollLock(isMobileMenuOpen);

  // Sync mobile menu native <dialog> with React state (top layer, above all fixed bars)
  useEffect(() => {
    const dialog = menuDialogRef.current;
    if (!dialog) return;

    if (isMobileMenuOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
      closeButtonRef.current?.focus();
    } else if (dialog.open) {
      dialog.close();
      openButtonRef.current?.focus();
    }
  }, [isMobileMenuOpen]);

  // Close mobile menu automatically if viewport grows to desktop breakpoint
  useEffect(() => {
    if (!isMobileMenuOpen || typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 1024px)');
    const handleChange = (e: MediaQueryListEvent) => {
      if (e.matches) closeMenu();
    };
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, [isMobileMenuOpen, closeMenu]);

  // Keep Tab cycling strictly inside the mobile menu dialog
  const handleMenuKeyDown = (e: React.KeyboardEvent<HTMLDialogElement>) => {
    if (e.key !== 'Tab' || !menuDialogRef.current) return;
    const focusable = menuDialogRef.current.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled])',
    );
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const headerSurface = 'border-b border-line bg-canvas/95 backdrop-blur-md';

  const isActive = (path: string) => {
    const normalized = path.replace(/\/$/, '') || '/';
    return normalized === '/'
      ? pathname === '/'
      : pathname === normalized || pathname?.startsWith(`${normalized}/`);
  };

  const navLinks: NavItem[] = isResume ? resumeNavigationLinks : primaryNavigationLinks;
  const ctaHref = isResume ? withBasePath(resumePdfCta.path) : contactCta.path;
  const ctaLabel = isResume ? resumePdfCta.label : contactCta.label;

  const renderNavLink = (link: NavItem, className: string, onSelect?: () => void) => {
    if (link.external) {
      return (
        <a
          key={link.path}
          href={link.path}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onSelect}
          className={`${className} quiet-link`}
        >
          {link.label}
        </a>
      );
    }
    const active = isActive(link.path);
    return (
      <Link
        key={link.path}
        href={link.path}
        onClick={onSelect}
        aria-current={active ? 'page' : undefined}
        className={`${className} ${active ? 'text-ink underline decoration-line-strong underline-offset-8' : 'quiet-link'}`}
      >
        {link.label}
      </Link>
    );
  };

  const renderCta = (className: string, onSelect?: () => void) =>
    isResume ? (
      <a href={ctaHref} download onClick={onSelect} className={className}>
        <Download />
        {ctaLabel}
      </a>
    ) : (
      <Link href={ctaHref} onClick={onSelect} className={className}>
        {ctaLabel}
      </Link>
    );

  const logo = (onSelect?: () => void) => (
    <Link
      href="/"
      onClick={onSelect}
      className="min-w-0 shrink-0 text-body font-medium text-ink transition-colors hover:text-ink-quiet"
      aria-label="Sean Kenneth Doherty, home"
    >
      Sean Kenneth Doherty
    </Link>
  );

  const menuButton = 'inline-flex size-11 items-center justify-center -mr-3 text-ink transition-colors hover:text-ink-quiet active:text-ink-quiet';

  return (
    <>
      <header data-fixed-chrome="" className={`fixed inset-x-0 top-0 z-50 ${headerSurface}`}>
        <div className="page-column flex h-16 items-center justify-between gap-6 md:h-20">
          {logo()}

          {/* Desktop: the engineering nav on /resume/, the main nav elsewhere */}
          <nav className="hidden items-center gap-6 lg:flex" aria-label="Main navigation">
            {navLinks.map((link) => renderNavLink(link, 'py-2 text-small transition-colors'))}
            {renderCta('button-primary ml-2')}
          </nav>

          <button
            ref={openButtonRef}
            type="button"
            onClick={() => setIsMobileMenuOpen((v) => !v)}
            className={`${menuButton} lg:hidden`}
            aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-nav-menu"
          >
            {isMobileMenuOpen ? <Close size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </header>

      {/* Mobile menu: a native top-layer <dialog> that overlays the page (above every fixed bar) */}
      <dialog
        id="mobile-nav-menu"
        ref={menuDialogRef}
        aria-label="Mobile navigation menu"
        onCancel={(e) => {
          e.preventDefault();
          closeMenu();
        }}
        onClose={() => {
          if (isMobileMenuOpen) closeMenu();
        }}
        onKeyDown={handleMenuKeyDown}
        className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain border-0 bg-canvas p-0 text-ink backdrop:bg-scrim/80"
      >
        {isMobileMenuOpen && (
          <>
            <div className={`sticky top-0 z-10 ${headerSurface}`}>
              <div className="page-column flex h-16 items-center justify-between gap-6 md:h-20">
                {logo(closeMenu)}
                <button ref={closeButtonRef} type="button" onClick={closeMenu} className={menuButton} aria-label="Close menu">
                  <Close size={24} />
                </button>
              </div>
            </div>

            <div className="page-column pb-[max(4rem,env(safe-area-inset-bottom))] pt-6">
              <nav className="flex flex-col" aria-label="Mobile navigation">
                {navLinks.map((link) => renderNavLink(link, 'py-3 text-body transition-colors', closeMenu))}
              </nav>

              {!isResume && (
                <nav className="mt-6 flex flex-col border-t border-line pt-6" aria-label="More photography">
                  {mobileExtraNavigationLinks.map((link) =>
                    renderNavLink(link, 'py-3 text-body transition-colors', closeMenu),
                  )}
                </nav>
              )}

              {renderCta('button-primary mt-10 w-full', closeMenu)}
            </div>
          </>
        )}
      </dialog>
    </>
  );
};

export default Navigation;
