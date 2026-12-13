import path from 'node:path';
import sharp from 'sharp';
import { routeByCard } from '@/lib/seo/routes';

export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return [...routeByCard.keys()].map((card) => ({ card }));
}

/** A 1200x630 JPEG share card for each registry route, cut from its source image at build time. */
export async function GET(_request: Request, { params }: { params: Promise<{ card: string }> }) {
  const route = routeByCard.get((await params).card);
  if (!route) return new Response('Not found', { status: 404 });

  const contain = route.imageFit === 'contain';
  const card = await sharp(path.join(process.cwd(), 'public', decodeURIComponent(route.image)))
    .resize(1200, 630, {
      fit: contain ? 'contain' : 'cover',
      position: contain ? 'centre' : sharp.strategy.attention,
      background: '#0a0a0a',
    })
    .flatten({ background: '#0a0a0a' })
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer();

  return new Response(new Uint8Array(card), { headers: { 'Content-Type': 'image/jpeg' } });
}
