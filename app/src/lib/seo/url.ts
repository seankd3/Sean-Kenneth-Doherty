import { siteConfig } from '@/lib/content/site';

/**
 * The one place a site path becomes a public URL. The site exports with
 * `trailingSlash: true`, so a page URL without its slash is a redirect, not
 * the page. Files (anything with an extension) and fragments keep their form.
 */
export function canonicalPath(path: string): string {
  const [pathname, fragment] = path.split('#');
  const last = pathname.split('/').pop() ?? '';
  const slashed = pathname.endsWith('/') || last.includes('.') ? pathname : `${pathname}/`;
  return fragment === undefined ? slashed : `${slashed}#${fragment}`;
}

export function absoluteUrl(path: string): string {
  return `${siteConfig.url}${canonicalPath(path)}`;
}
