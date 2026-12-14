import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { galleriesPage } from '@/lib/content';
import { homeCategoryCards } from '@/lib/gallery-config';
import ClosingCta from '@/components/ClosingCta';
import Photo from '@/components/Photo';
import RouteShell from '@/components/RouteShell';
import { routeMetadata } from '@/lib/seo/metadata';

const path = '/galleries/';
export const metadata = routeMetadata(path);

export default function GalleriesPage() {
  return (
    <RouteShell path={path}>
      <div className="min-h-screen bg-[#0a0a0a]">
        <section className="relative overflow-hidden px-4 sm:px-6 lg:px-8 pt-10 pb-14 md:pt-16 md:pb-20">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(201,169,98,0.14),transparent_36rem)]" />
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#0f0f0f] to-transparent" />

          <div className="relative z-10 max-w-7xl mx-auto">
            <div className="max-w-3xl">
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

        {/* Portfolio categories */}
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
                    <Photo
                      photo={card.photo}
                      sizes="(max-width: 767px) calc(100vw - 32px), (max-width: 1279px) 50vw, 420px"
                      alt={`${card.title} gallery`}
                      className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                    />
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

        <ClosingCta />
      </div>
    </RouteShell>
  );
}
