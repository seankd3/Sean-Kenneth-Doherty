import type { ReactNode } from 'react';
import BookingBanner from '@/components/BookingBanner';
import Footer from '@/components/Footer';
import InquireStrip from '@/components/InquireStrip';
import Navigation from '@/components/Navigation';
import { utilityChrome } from '@/lib/route-sections';
import { RouteJsonLd } from '@/lib/seo/jsonld';
import { getRoute, routeChrome } from '@/lib/seo/routes';

const themeSurface = {
  wedding: 'bg-[#0a0a0a]',
  aerospace: 'bg-[#e8e6e1]',
} as const;

/**
 * A page's chrome, decided on the server from its registry path: header,
 * booking banner, footer, bottom bar, theme surface and JSON-LD. Without a
 * path (the 404 page) it renders the bare utility chrome.
 */
export default function RouteShell({
  path,
  nodes,
  children,
}: {
  path?: string;
  nodes?: Record<string, unknown>[];
  children: ReactNode;
}) {
  const chrome = path ? routeChrome(getRoute(path)) : utilityChrome;
  const { theme, bottomBar } = chrome;

  return (
    <div className={`min-h-screen ${themeSurface[theme]}`} data-theme={theme}>
      {path && <RouteJsonLd path={path} nodes={nodes} />}
      <Navigation theme={theme} currentPath={path ?? null} />
      <div className="pt-16 md:pt-20">{chrome.bookingBanner && <BookingBanner />}</div>
      <main id="main-content">
        <div key={path} className="animate-fadeIn">
          {children}
        </div>
      </main>
      <Footer theme={theme} bottomBar={bottomBar} />
      {bottomBar.kind === 'inquire' && <InquireStrip intent={bottomBar.intent} theme={theme} />}
    </div>
  );
}
