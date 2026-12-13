import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import type { MetadataRoute } from 'next';
import { absoluteUrl } from '@/lib/seo/url';
import { isIndexable, routes, type Route } from '@/lib/seo/routes';

export const dynamic = 'force-static';

/** Last commit touching the route's own source, or nothing if git can't say. */
function gitLastModified(route: Route): string | undefined {
  const dir = path.join('src/app', route.path);
  const source = route.path === '/' ? 'src/app/page.tsx' : dir;
  if (!fs.existsSync(source)) return undefined;
  try {
    return execFileSync('git', ['log', '-1', '--format=%cI', '--', source], { encoding: 'utf8' }).trim() || undefined;
  } catch {
    return undefined;
  }
}

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.filter(isIndexable).map((route) => {
    const lastModified = route.updated ?? gitLastModified(route);
    return { url: absoluteUrl(route.path), ...(lastModified && { lastModified }) };
  });
}
