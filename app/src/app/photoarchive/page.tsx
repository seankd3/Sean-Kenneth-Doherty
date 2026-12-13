import RouteShell from '@/components/RouteShell';
import { routeMetadata } from '@/lib/seo/metadata';
import PhotoArchiveLegacyRedirect from '@/components/photoarchive/PhotoArchiveLegacyRedirect';

const path = '/photoarchive/';
export const metadata = routeMetadata(path);

export default function PhotoArchivePage() {
  return (
    <RouteShell path={path}>
      <PhotoArchiveLegacyRedirect />
    </RouteShell>
  );
}
