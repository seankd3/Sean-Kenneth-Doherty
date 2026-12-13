import type { ReactNode } from 'react';
import RouteShell from '@/components/RouteShell';
import { routeMetadata } from './metadata';

/**
 * Metadata and chrome for a leaf route whose page is a client component:
 *   const route = routeLayout('/weddings/');
 *   export const metadata = route.metadata;
 *   export default route.Layout;
 * Only for routes with no child routes, which would get a second shell.
 */
export function routeLayout(path: string) {
  function Layout({ children }: { children: ReactNode }) {
    return <RouteShell path={path}>{children}</RouteShell>;
  }
  return { metadata: routeMetadata(path), Layout };
}
