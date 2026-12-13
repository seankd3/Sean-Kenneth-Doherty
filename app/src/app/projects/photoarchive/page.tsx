import RouteShell from '@/components/RouteShell';
import { routeMetadata } from '@/lib/seo/metadata';
import PhotoArchiveProductPage from '@/components/photoarchive/PhotoArchiveProductPage';

const path = '/projects/photoarchive/';
export const metadata = routeMetadata(path);

export default function PhotoArchiveRoute() {
  return (
    <RouteShell path={path}>
      <PhotoArchiveProductPage />
    </RouteShell>
  );
}
