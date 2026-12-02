const githubPagesBasePath =
  process.env.GITHUB_ACTIONS === 'true' ? '/Sean-Kenneth-Doherty' : '';
const siteBasePath =
  process.env.NEXT_PUBLIC_SITE_BASE_PATH || githubPagesBasePath;

export function withBasePath(path: string): string {
  if (!path.startsWith('/')) {
    return path;
  }

  return `${siteBasePath}${path}`;
}

export function isAerospaceRoute(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  return (
    pathname === '/aerospace' ||
    pathname.startsWith('/aerospace/') ||
    pathname === '/starbase-aerospace-photographer' ||
    pathname.startsWith('/starbase-aerospace-photographer/')
  );
}

export function isProjectRoute(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  return (
    pathname === '/projects' ||
    pathname.startsWith('/projects/') ||
    pathname === '/photoarchive' ||
    pathname.startsWith('/photoarchive/') ||
    pathname === '/openreviews' ||
    pathname.startsWith('/openreviews/')
  );
}

export function isAstronomyRoute(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  return pathname === '/astronomy' || pathname.startsWith('/astronomy/');
}
