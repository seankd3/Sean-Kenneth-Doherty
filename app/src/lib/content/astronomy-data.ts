import type { AstronomyObject } from './astronomy-types';
import objects from './astronomy/objects.json';

/**
 * Full records, observations included. Import only from server code
 * (object pages, sitemap), never from a client component.
 */
export const astronomyObjects = objects as AstronomyObject[];

export function getAstronomyObject(id: string): AstronomyObject | undefined {
  const key = id.toUpperCase();
  return astronomyObjects.find((o) => o.id.toUpperCase() === key);
}
