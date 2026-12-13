import Link from 'next/link';
import { ArrowRight, Images } from 'lucide-react';
import { galleriesPage } from '@/lib/content';
import { homeCategoryCards } from '@/lib/gallery-config';
import galleryManifest from '../../../public/g/manifest.json';
import RouteShell from '@/components/RouteShell';
import { routeMetadata } from '@/lib/seo/metadata';

interface PublishedGallery {
  slug: string;
  title: string;
  photo_count: number;
  date_range: string;
  cover: string;
  published_at: number;
}

interface PublishedGalleryManifest {
  galleries: PublishedGallery[];
}

const path = '/galleries/';
export const metadata = routeMetadata(path);

const publishedGalleries = (galleryManifest as PublishedGalleryManifest).galleries
  .slice()
  .sort((a, b) => b.published_at - a.published_at);

const photoCountFormatter = new Intl.NumberFormat('en-US');

const formatPhotoCount = (count: number) =>
  `${photoCountFormatter.format(count)} ${count === 1 ? 'photo' : 'photos'}`;

export default function GalleriesPage() {
  return (
    <RouteShell path={path}>
      <div className="min-h-screen bg-[#0a0a0a]">
        <section className="relative overflow-hidden px-4 sm:px-6 lg:px-8 pt-10 pb-14 md:pt-16 md:pb-20">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(201,169,98,0.14),transparent_36rem)]" />
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#0f0f0f] to-transparent" />

          <div className="relative z-10 max-w-7xl mx-auto">
            <div className="max-w-3xl">
              <div className="flex items-center gap-3 mb-6">
                <Images size={18} className="text-[#c9a962]" />
                <p className="text-[#c9a962] text-sm tracking-[0.3em] uppercase">
                  {galleriesPage.hero.subtitle}
                </p>
              </div>

              <h1 className="font-wedding-display text-5xl md:text-7xl text-white mb-6">
                {galleriesPage.hero.title}{' '}
                <span className="text-[#c9a962]">{galleriesPage.hero.titleAccent}</span>
              </h1>

              <p className="text-[#a0a0a0] text-lg md:text-xl leading-relaxed">
                {galleriesPage.hero.description}
              </p>
            </div>
          </div>
        </section>

        {/* Portfolio categories — always available, never a dead end */}
        <section className="px-4 sm:px-6 lg:px-8 py-14 md:py-20 bg-[#0f0f0f]">
          <div className="max-w-7xl mx-auto">
            <h2 className="font-wedding-display text-3xl md:text-4xl text-white mb-10">
              {galleriesPage.portfolioHeading}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {homeCategoryCards.map((card) => (
                <Link
                  key={card.link}
                  href={card.link}
                  className="group block border border-[#2a2a2a] bg-[#141414] transition-colors duration-300 hover:border-[#c9a962]/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a962] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0a]"
                >
                  <div className="relative aspect-[3/2] overflow-hidden bg-[#0a0a0a]">
                    {card.image ? (
                      <img
                        src={card.image}
                        alt={`${card.title} gallery`}
                        className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                        loading="lazy"
                      />
                    ) : null}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a]/85 via-transparent to-transparent" />
                  </div>

                  <div className="p-6">
                    <h3 className="font-wedding-display text-3xl text-white mb-3 transition-colors duration-300 group-hover:text-[#c9a962]">
                      {card.title}
                    </h3>
                    <p className="text-[#a0a0a0] text-sm leading-relaxed mb-6">
                      {card.description}
                    </p>
                    <div className="inline-flex items-center text-white text-xs tracking-[0.2em] uppercase transition-colors duration-300 group-hover:text-[#c9a962]">
                      <span>Open</span>
                      <ArrowRight
                        size={14}
                        className="ml-2 transition-transform duration-300 group-hover:translate-x-1"
                      />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Client deliveries when published */}
        <section className="px-4 sm:px-6 lg:px-8 py-14 md:py-20 bg-[#0a0a0a]">
          <div className="max-w-7xl mx-auto">
            <h2 className="font-wedding-display text-3xl md:text-4xl text-white mb-10">
              {galleriesPage.clientHeading}
            </h2>

            {publishedGalleries.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {publishedGalleries.map((gallery) => (
                  <a
                    key={gallery.slug}
                    href={`/g/${gallery.slug}/`}
                    className="group block border border-[#2a2a2a] bg-[#141414] transition-colors duration-300 hover:border-[#c9a962]/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a962] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a0a0a]"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-[#0a0a0a]">
                      <img
                        src={gallery.cover}
                        alt={`${gallery.title} gallery cover`}
                        className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a]/80 via-transparent to-transparent opacity-80" />
                    </div>

                    <div className="p-6">
                      <h3 className="font-wedding-display text-3xl text-white mb-3 transition-colors duration-300 group-hover:text-[#c9a962]">
                        {gallery.title}
                      </h3>
                      <p className="text-[#a0a0a0] text-sm leading-relaxed">
                        {formatPhotoCount(gallery.photo_count)} &middot; {gallery.date_range}
                      </p>
                      <div className="mt-6 inline-flex items-center text-white text-xs tracking-[0.2em] uppercase transition-colors duration-300 group-hover:text-[#c9a962]">
                        <span>Open Gallery</span>
                        <ArrowRight
                          size={14}
                          className="ml-2 transition-transform duration-300 group-hover:translate-x-1"
                        />
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            ) : (
              <div className="border border-[#2a2a2a] bg-[#141414] px-6 py-12 text-center">
                <p className="text-[#a0a0a0] text-sm md:text-base leading-relaxed max-w-xl mx-auto">
                  {galleriesPage.emptyState}
                </p>
                <Link
                  href="/contact"
                  className="inline-flex items-center mt-6 text-[#c9a962] text-sm tracking-wider uppercase hover:text-white transition-colors"
                >
                  <span>Book a session</span>
                  <ArrowRight size={14} className="ml-2" />
                </Link>
              </div>
            )}
          </div>
        </section>

        <section className="px-4 sm:px-6 lg:px-8 py-16 md:py-24 bg-[#141414] border-t border-[#2a2a2a]">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="font-wedding-display text-3xl md:text-5xl text-white mb-4">
              Ready to book?
            </h2>
            <p className="text-[#a0a0a0] mb-8">
              Tell me about your wedding, launch, or session — I will reply with availability and next steps.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/contact?type=Wedding"
                className="inline-flex items-center bg-[#c9a962] text-[#0a0a0a] px-8 py-4 text-sm tracking-wider uppercase font-medium hover:bg-white transition-colors"
              >
                Wedding inquiry
              </Link>
              <Link
                href="/contact?type=Aerospace%2FCommercial"
                className="inline-flex items-center border border-white/25 text-white px-8 py-4 text-sm tracking-wider uppercase hover:border-[#c9a962] hover:text-[#c9a962] transition-colors"
              >
                Aerospace inquiry
              </Link>
              <Link
                href="/contact?type=Concert%2FFestival"
                className="inline-flex items-center border border-white/25 text-white px-8 py-4 text-sm tracking-wider uppercase hover:border-[#c9a962] hover:text-[#c9a962] transition-colors"
              >
                Event / concert inquiry
              </Link>
            </div>
          </div>
        </section>
      </div>
    </RouteShell>
  );
}
