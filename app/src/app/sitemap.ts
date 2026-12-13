import type { MetadataRoute } from 'next';
import { absoluteUrl } from '@/lib/seo/url';
import { isIndexable, routes } from '@/lib/seo/routes';

export const dynamic = 'force-static';

/** lastmod only where the content has a real date (route.updated); otherwise none. */
export default function sitemap(): MetadataRoute.Sitemap {
  return routes.filter(isIndexable).map((route) => {
    return { url: absoluteUrl(route.path), ...(route.updated && { lastModified: route.updated }) };
  });
}
