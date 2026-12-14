/**
 * The site's entity graph: Sean (#person), the site (#website) and the
 * photography business (#business). Person and website are in the root
 * layout on every page; the business is added by RouteJsonLd on pages whose
 * chrome includes it (photography and booking). Pages refer to them by @id.
 */
import { siteConfig } from '@/lib/content/site';
import { formatPrice } from '@/lib/content/wedding-pricing';
import { testimonials } from '@/lib/testimonials';
import { absoluteUrl } from './url';
import { weddingPriceRange } from '@/lib/content/wedding-pricing';
import type { PlaceName } from './routes';

export const entityId = {
  person: absoluteUrl('/#person'),
  business: absoluteUrl('/#business'),
  website: absoluteUrl('/#website'),
} as const;

export const ref = (id: string) => ({ '@id': id });

const texas = { '@type': 'State', name: 'Texas', containedInPlace: { '@type': 'Country', name: 'United States' } };
const city = (name: string) => ({ '@type': 'City', name: `${name}, TX`, containedInPlace: texas });
const places: Record<PlaceName, object> = {
  Austin: city('Austin'),
  Starbase: city('Starbase'),
  Dallas: city('Dallas'),
  Houston: city('Houston'),
  'San Antonio': city('San Antonio'),
  'Hill Country': { '@type': 'Place', name: 'Texas Hill Country', containedInPlace: texas },
  Texas: texas,
};
export const place = (name: PlaceName) => places[name];

export const weddingPriceSpecification = {
  '@type': 'PriceSpecification',
  priceCurrency: 'USD',
  minPrice: weddingPriceRange.min,
  maxPrice: weddingPriceRange.max,
};

const address = {
  '@type': 'PostalAddress',
  addressLocality: 'Austin',
  addressRegion: 'TX',
  addressCountry: 'US',
};

const person = {
  '@type': 'Person',
  '@id': entityId.person,
  name: siteConfig.name,
  url: absoluteUrl('/'),
  description: siteConfig.about.identity,
  jobTitle: 'Photographer, cinematographer, and software and systems engineer',
  knowsAbout: [
    'Wedding photography',
    'Aerospace photography',
    'Cinematography',
    'Launch documentation',
    'Avionics',
    'Embedded systems',
    'Software engineering',
    'Systems engineering',
    'Astronomy',
    'Minor planet astrometry',
  ],
  address,
  sameAs: Object.values(siteConfig.social),
};

export const business = {
  '@type': 'ProfessionalService',
  '@id': entityId.business,
  name: siteConfig.title,
  url: absoluteUrl('/'),
  logo: absoluteUrl('/favicon.svg'),
  image: absoluteUrl('/og-image.jpg'),
  description: `${siteConfig.tagline} in ${siteConfig.location}: weddings, aerospace and launch documentation, events, landscapes, and portraits.`,
  founder: ref(entityId.person),
  email: siteConfig.email,
  address,
  geo: { '@type': 'GeoCoordinates', latitude: 30.2672, longitude: -97.7431 },
  areaServed: [place('Austin'), place('Texas')],
  priceRange: `${formatPrice(weddingPriceRange.min)}–${formatPrice(weddingPriceRange.max)}`,
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Photography services',
    itemListElement: [
      {
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: 'Wedding photography and cinematography' },
        priceSpecification: weddingPriceSpecification,
      },
      { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Aerospace and launch documentation' } },
      { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Event photography' } },
      { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Portrait sessions' } },
    ],
  },
  sameAs: [siteConfig.social.instagram, siteConfig.social.twitter],
  ...(testimonials.length > 0 && {
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: testimonials.reduce((sum, t) => sum + t.rating, 0) / testimonials.length,
      reviewCount: testimonials.length,
      bestRating: 5,
      worstRating: 1,
    },
    review: testimonials.map((t) => ({
      '@type': 'Review',
      author: { '@type': 'Person', name: t.name },
      datePublished: t.date,
      reviewBody: t.quote,
      reviewRating: { '@type': 'Rating', ratingValue: t.rating, bestRating: 5 },
    })),
  }),
};

const website = {
  '@type': 'WebSite',
  '@id': entityId.website,
  name: siteConfig.name,
  url: absoluteUrl('/'),
  inLanguage: 'en-US',
  publisher: ref(entityId.person),
};

export const siteGraph = {
  '@context': 'https://schema.org',
  '@graph': [person, website],
};
