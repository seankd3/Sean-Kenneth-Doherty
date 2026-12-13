import { routeLayout } from '@/lib/seo/route-layout';

const route = routeLayout('/landscapes/');
export const metadata = route.metadata;
export default route.Layout;
