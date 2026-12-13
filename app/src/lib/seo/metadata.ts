import type { Metadata } from 'next';
import { siteConfig } from '@/lib/content/site';
import { absoluteUrl } from './url';
import { cardFile, fullTitle, getRoute, routeSection, type Route } from './routes';

export const siteName = (route: Route) =>
  routeSection(route) === 'photography' ? siteConfig.title : siteConfig.name;

export const cardUrl = (route: Route) => absoluteUrl(`/og/${cardFile(route)}`);

/**
 * Complete metadata for one route. Next replaces (not merges) nested objects
 * like openGraph between layouts, so every route gets the full set here.
 */
export function routeMetadata(path: string): Metadata {
  const route = getRoute(path);
  const title = fullTitle(route);
  const url = absoluteUrl(route.canonicalPath ?? route.path);
  const image = { url: cardUrl(route), width: 1200, height: 630, alt: title, type: 'image/jpeg' };
  const handle = `@${new URL(siteConfig.social.twitter).pathname.slice(1)}`;

  return {
    title: { absolute: title },
    description: route.description,
    alternates: { canonical: url },
    robots: route.robots ?? { index: true, follow: true },
    openGraph: {
      type: 'website',
      locale: 'en_US',
      siteName: siteName(route),
      url,
      title,
      description: route.description,
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      site: handle,
      creator: handle,
      title,
      description: route.description,
      images: [image],
    },
  };
}
