import { routeLayout } from '@/lib/seo/route-layout';

const route = routeLayout('/weddings/');
export const metadata = route.metadata;
export default route.Layout;
