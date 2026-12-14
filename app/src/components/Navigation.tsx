'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { Download, Menu, X } from 'lucide-react';
import {
  primaryNavigationLinks,
  mobileExtraNavigationLinks,
  contactCta,
  resumeNavigationLinks,
  resumePdfCta,
  type NavItem,
} from '@/lib/content';
import type { Theme } from '@/lib/route-sections';
import { withBasePath } from '@/lib/site-paths';
import { useScrollLock } from '@/hooks/use-scroll-lock';

/**
 * `currentPath` comes from the server (RouteShell), not usePathname(), so the
 * prerendered HTML and hydration agree, including on the shared 404 page.
 * Each route renders its own Navigation, so menu state resets on navigation.
 */
const Navigation = ({ theme, currentPath }: { theme: Theme; currentPath: string | null }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const menuDialogRef = useRef<HTMLDialogElement>(null);
  const openButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const pathname = currentPath;

  const isAerospace = theme === 'aerospace';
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

  const bgClass = isAerospace
    ? 'bg-[#e8e6e1]/95 border-[#1a1a1a]'
    : 'bg-[#0a0a0a] border-[#2a2a2a]';

  const headerSurfaceClass = `${bgClass} border-b backdrop-blur-md`;

  const textClass = isAerospace ? 'text-[#1a1a1a]' : 'text-white';
  const accentClass = isAerospace ? 'text-[#a51830]' : 'text-[#c9a962]';
  const hoverClass = isAerospace ? 'hover:text-[#a51830]' : 'hover:text-[#c9a962]';
  const ctaClass = isAerospace
    ? 'bg-[#c41e3a] text-white hover:bg-[#1a1a1a]'
    : 'bg-[#c9a962] text-[#0a0a0a] hover:bg-white';
  const ringClass = isAerospace
    ? 'focus-visible:ring-[#c41e3a] focus-visible:ring-offset-[#e8e6e1]'
    : 'focus-visible:ring-[#c9a962] focus-visible:ring-offset-[#0a0a0a]';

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
          className={`${className} ${textClass} ${hoverClass}`}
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
        className={`${className} ${active ? accentClass : `${textClass} ${hoverClass}`}`}
      >
        {link.label}
      </Link>
    );
  };

  const renderCta = (className: string, iconSize: number, onSelect?: () => void) =>
    isResume ? (
      <a href={ctaHref} download onClick={onSelect} className={className}>
        <Download aria-hidden="true" size={iconSize} />
        {ctaLabel}
      </a>
    ) : (
      <Link href={ctaHref} onClick={onSelect} className={className}>
        {ctaLabel}
      </Link>
    );

  return (
    <>
      <header
        data-fixed-chrome=""
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${headerSurfaceClass}`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 md:h-20 gap-4">
            {/* Logo — is Home */}
            <Link
              href="/"
              className="flex items-center min-w-0 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 rounded-sm"
              aria-label="Sean Kenneth Doherty, home"
            >
              <span
                className={`font-wedding-display text-lg sm:text-xl md:text-2xl font-semibold tracking-wide ${textClass}`}
              >
                <span className="hidden sm:inline">
                  SEAN <span className={accentClass}>KENNETH</span> DOHERTY
                </span>
                <span className="sm:hidden">
                  SEAN <span className={accentClass}>KD</span>
                </span>
              </span>
            </Link>

            {/* Desktop — focused engineering nav on /resume/, main nav elsewhere */}
            <nav
              className="hidden lg:flex items-center gap-5 xl:gap-7"
              aria-label="Main navigation"
            >
              {navLinks.map((link) =>
                renderNavLink(
                  link,
                  `link-underline text-sm tracking-[0.14em] uppercase transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${ringClass}`,
                ),
              )}
              {renderCta(
                `ml-1 inline-flex items-center gap-2 px-5 py-2.5 text-xs tracking-[0.16em] uppercase font-medium transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${ringClass} ${ctaClass}`,
                14,
              )}
            </nav>

            {/* Mobile toggle */}
            <button
              ref={openButtonRef}
              type="button"
              onClick={() => setIsMobileMenuOpen((v) => !v)}
              className={`lg:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] -mr-2 p-2 ${textClass} focus:outline-none focus-visible:ring-2 ${ringClass}`}
              aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-nav-menu"
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile full-screen menu in native top-layer <dialog> (always above fixed bottom bars) */}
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
        className={`fixed inset-0 m-0 h-dvh w-full max-h-none max-w-none border-0 p-0 overflow-y-auto overscroll-contain backdrop:bg-black/80 ${
          isAerospace ? 'bg-[#e8e6e1] text-[#1a1a1a]' : 'bg-[#0a0a0a] text-white'
        }`}
      >
        {isMobileMenuOpen && (
          <>
            <div className={`sticky top-0 z-10 ${headerSurfaceClass}`}>
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16 md:h-20 gap-4">
                  <Link
                    href="/"
                    onClick={closeMenu}
                    className="flex items-center min-w-0 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 rounded-sm"
                    aria-label="Sean Kenneth Doherty, home"
                  >
                    <span
                      className={`font-wedding-display text-lg sm:text-xl md:text-2xl font-semibold tracking-wide ${textClass}`}
                    >
                      <span className="hidden sm:inline">
                        SEAN <span className={accentClass}>KENNETH</span> DOHERTY
                      </span>
                      <span className="sm:hidden">
                        SEAN <span className={accentClass}>KD</span>
                      </span>
                    </span>
                  </Link>
                  <button
                    ref={closeButtonRef}
                    type="button"
                    onClick={closeMenu}
                    className={`inline-flex items-center justify-center min-w-[44px] min-h-[44px] -mr-2 p-2 ${textClass} focus:outline-none focus-visible:ring-2 ${ringClass}`}
                    aria-label="Close menu"
                  >
                    <X size={24} />
                  </button>
                </div>
              </div>
            </div>

            <div
              className="max-w-lg mx-auto px-6 pt-6 pb-16"
              style={{ paddingBottom: 'max(4rem, env(safe-area-inset-bottom))' }}
            >
              <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
                {navLinks.map((link) =>
                  renderNavLink(
                    link,
                    'font-wedding-display text-3xl py-3 tracking-wide transition-colors',
                    closeMenu,
                  ),
                )}
              </nav>

              {!isResume && (
                <nav
                  className={`mt-6 pt-6 border-t flex flex-col gap-1 ${isAerospace ? 'border-[#1a1a1a]/25' : 'border-[#2a2a2a]'}`}
                  aria-label="More photography"
                >
                  {mobileExtraNavigationLinks.map((link) =>
                    renderNavLink(
                      link,
                      'font-wedding-display text-2xl py-2 tracking-wide transition-colors opacity-85',
                      closeMenu,
                    ),
                  )}
                </nav>
              )}

              {renderCta(
                `mt-10 flex items-center justify-center gap-2 w-full py-4 text-sm tracking-[0.18em] uppercase font-medium transition-colors ${ctaClass}`,
                16,
                closeMenu,
              )}
            </div>
          </>
        )}
      </dialog>
    </>
  );
};

export default Navigation;
