import { routeLayout } from '@/lib/seo/route-layout';

const route = routeLayout('/pricing/');
export const metadata = route.metadata;
export default route.Layout;
