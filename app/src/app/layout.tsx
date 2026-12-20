import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, Inter } from 'next/font/google';
import './globals.css';
import SkipLink from '@/components/SkipLink';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { siteConfig } from '@/lib/content/site';
import { siteGraph } from '@/lib/seo/entities';
import { JsonLd } from '@/lib/seo/jsonld';
import { withBasePath } from '@/lib/site-paths';

/** The site's one typeface, in its two weights. */
const inter = Inter({
  weight: ['400', '500'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

/** The serif for Sean's name on the home page (.name-heading), in its one weight. */
const cormorant = Cormorant_Garamond({
  weight: ['400'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-cormorant',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#0a0a0a',
};

/**
 * Site-wide defaults only. Each route's title, description, canonical and
 * share tags come from routeMetadata() and the registry in lib/seo/routes.ts.
 */
export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  applicationName: siteConfig.name,
  authors: [{ name: siteConfig.name, url: siteConfig.url }],
  icons: {
    icon: [
      { url: withBasePath('/favicon.ico'), sizes: '48x48' },
      { url: withBasePath('/favicon.svg'), type: 'image/svg+xml' },
    ],
    apple: withBasePath('/apple-touch-icon.png'),
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${cormorant.variable}`}>
      <head>
        <JsonLd data={siteGraph} />
      </head>
      <body>
        <ErrorBoundary>
          <SkipLink />
          {/* Each route renders its own chrome (RouteShell) so the server decides it per page. */}
          {children}
        </ErrorBoundary>
      </body>
    </html>
  );
}
