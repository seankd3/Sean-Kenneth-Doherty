import { absoluteUrl } from './url';
import { chromeFor } from '@/lib/route-sections';
import { business, entityId, place, ref, weddingPriceSpecification } from './entities';
import { cardUrl } from './metadata';
import { breadcrumbTrail, fullTitle, getRoute, type Route } from './routes';

type Node = Record<string, unknown>;

/** Renders JSON-LD, escaping "<" so copy can never close the script tag. */
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  );
}

const pageUrl = (route: Route) => absoluteUrl(route.path);

function serviceNode(route: Route): Node | undefined {
  const service = route.service;
  if (!service) return undefined;
  return {
    '@type': 'Service',
    '@id': `${pageUrl(route)}#service`,
    name: service.name,
    serviceType: service.serviceType,
    provider: ref(entityId.business),
    areaServed: service.areaServed.map(place),
    url: pageUrl(route),
    ...(service.weddingPricing && {
      offers: { '@type': 'Offer', priceSpecification: weddingPriceSpecification, url: absoluteUrl('/pricing/') },
    }),
  };
}

/**
 * The page's own nodes: WebPage, BreadcrumbList, the business on pages whose
 * chrome carries it, any Service from the registry, and page-specific nodes
 * (FAQPage, Dataset). Person and website come from the root layout's graph.
 */
export function RouteJsonLd({ path, nodes = [] }: { path: string; nodes?: Node[] }) {
  const route = getRoute(path);
  const url = pageUrl(route);
  const trail = breadcrumbTrail(route);
  const service = serviceNode(route);
  const hasBusiness = chromeFor(route.path).business;
  const webPage: Node = {
    '@type': 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: fullTitle(route),
    description: route.description,
    inLanguage: 'en-US',
    isPartOf: ref(entityId.website),
    about: ref(hasBusiness ? entityId.business : entityId.person),
    author: ref(entityId.person),
    primaryImageOfPage: { '@type': 'ImageObject', url: cardUrl(route), width: 1200, height: 630 },
    ...(trail.length > 1 && { breadcrumb: ref(`${url}#breadcrumb`) }),
  };
  const breadcrumb: Node | undefined =
    trail.length > 1
      ? {
          '@type': 'BreadcrumbList',
          '@id': `${url}#breadcrumb`,
          itemListElement: trail.map((r, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: r.name,
            item: pageUrl(r),
          })),
        }
      : undefined;

  return (
    <JsonLd
      data={{
        '@context': 'https://schema.org',
        '@graph': [webPage, breadcrumb, hasBusiness && business, service, ...nodes].filter(Boolean),
      }}
    />
  );
}
