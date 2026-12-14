import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, Inter, Space_Mono, IBM_Plex_Sans, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';
import SkipLink from '@/components/SkipLink';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import MotionProvider from '@/components/MotionProvider';
import { siteConfig } from '@/lib/content/site';
import { siteGraph } from '@/lib/seo/entities';
import { JsonLd } from '@/lib/seo/jsonld';
import { withBasePath } from '@/lib/site-paths';

const cormorantGaramond = Cormorant_Garamond({
  weight: ['400', '600', '700'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-cormorant',
});

const inter = Inter({
  weight: ['400', '500', '600'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

const spaceMono = Space_Mono({
  weight: ['400', '700'],
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--font-space-mono',
});

const ibmPlexSans = IBM_Plex_Sans({
  weight: ['400', '500', '600'],
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--font-ibm-plex-sans',
});

const ibmPlexMono = IBM_Plex_Mono({
  weight: ['400'],
  subsets: ['latin'],
  display: 'swap',
  preload: false,
  variable: '--font-ibm-plex-mono',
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
    <html lang="en" className={`${cormorantGaramond.variable} ${inter.variable} ${spaceMono.variable} ${ibmPlexSans.variable} ${ibmPlexMono.variable}`}>
      <head>
        <JsonLd data={siteGraph} />
      </head>
      <body>
        <ErrorBoundary>
          <MotionProvider>
            <SkipLink />
            {/* Each route renders its own chrome (RouteShell) so the server decides it per page. */}
            {children}
          </MotionProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}
