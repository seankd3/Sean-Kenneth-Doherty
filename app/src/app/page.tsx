import HomePage from '@/components/home/HomePage';
import RouteShell from '@/components/RouteShell';
import { routeMetadata } from '@/lib/seo/metadata';

export const metadata = routeMetadata('/');

export default function HomeRoute() {
  return (
    <RouteShell path="/">
      <HomePage />
    </RouteShell>
  );
}
