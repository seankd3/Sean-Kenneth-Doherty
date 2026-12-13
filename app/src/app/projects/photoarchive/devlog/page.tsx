import RouteShell from '@/components/RouteShell';
import { routeMetadata } from '@/lib/seo/metadata';
import PhotoArchiveDevlogPage from '@/components/photoarchive/PhotoArchiveDevlogPage';

const path = '/projects/photoarchive/devlog/';
export const metadata = routeMetadata(path);

export default function PhotoArchiveDevlogRoute() {
  return (
    <RouteShell path={path}>
      <PhotoArchiveDevlogPage />
    </RouteShell>
  );
}
