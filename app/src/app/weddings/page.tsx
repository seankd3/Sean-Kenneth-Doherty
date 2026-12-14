'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, ChevronDown } from 'lucide-react';
import WeddingPricingBuilder from '@/components/WeddingPricingBuilder';
import ProgressiveGalleryGrid from '@/components/ProgressiveGalleryGrid';
import GalleryLightbox, { type LightboxPosition } from '@/components/GalleryLightbox';
import AlbumCoverCard from '@/components/AlbumCoverCard';
import Photo from '@/components/Photo';
import Reveal from '@/components/Reveal';
import {
  getCategoryAlbums,
  weddingHeroPhoto as configuredWeddingHero,
  type GalleryImage,
} from '@/lib/gallery-config';
import { weddingAlbums as weddingAlbumContent, weddingsPage, contactHref, getInquiryType } from '@/lib/content';
import { testimonials } from '@/lib/testimonials';
import Testimonials from '@/components/Testimonials';

interface WeddingAlbum {
  id: string;
  couple: string;
  description: string;
  images: readonly GalleryImage[];
  coverImage: GalleryImage | undefined;
  date?: string;
  location?: string;
}

const buildWeddingAlbums = (): WeddingAlbum[] =>
  getCategoryAlbums('weddings').map((album) => {
    const contentAlbum = weddingAlbumContent.find((a) => a.galleryId === album.id);

    return {
      id: album.id.replace('weddings/', ''),
      couple: contentAlbum?.title || album.title,
      description: contentAlbum?.description || 'A beautiful celebration of love and commitment',
      images: album.images,
      coverImage: album.images[0],
      date: contentAlbum?.date,
      location: contentAlbum?.location,
    };
  });

const weddingAlbums = buildWeddingAlbums();
const lightboxAlbums = weddingAlbums.map((album) => ({
  title: album.couple,
  images: album.images,
}));

const heroPhoto = configuredWeddingHero ?? weddingAlbums[0]?.coverImage;

export default function WeddingsPage() {
  const [lightboxState, setLightboxState] = useState<LightboxPosition | null>(null);
  const [showFloatingCta, setShowFloatingCta] = useState(false);

  // Show floating CTA after scrolling past hero
  useEffect(() => {
    const handleScroll = () => {
      setShowFloatingCta(window.scrollY > 600);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const openLightbox = (albumIndex: number, imageIndex: number) => {
    setLightboxState({ albumIndex, imageIndex });
  };

  return (
    <div className="bg-[#0a0a0a] min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-[82svh] flex items-end justify-center overflow-hidden pt-32 pb-14 sm:pb-20">
        <div className="absolute inset-0">
          <Photo
            photo={heroPhoto}
            sizes="100vw"
            priority
            alt="Wedding photography"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0f0f0f] via-[#0a0a0a]/60 via-40% to-[#0a0a0a]/15" />
          <div className="absolute bottom-0 left-0 right-0 h-36 bg-gradient-to-t from-[#0f0f0f] via-[#0f0f0f]/80 to-transparent" />
        </div>

        <div className="relative z-10 text-center px-4">
          <h1
            className="font-wedding-display text-5xl md:text-7xl lg:text-8xl text-[var(--ink)] mb-5"
            style={{ textShadow: '0 4px 28px rgba(0,0,0,0.65)' }}
          >
            {weddingsPage.hero.title.split(', ')[0]},<br />
            <span className="text-[#c9a962]">{weddingsPage.hero.title.split(', ')[1]}</span>
          </h1>

          <p className="text-[#f4f1ea]/90 text-lg md:text-xl max-w-2xl mx-auto mb-8 sm:mb-10">
            {weddingsPage.hero.description}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href="#pricing"
              className="inline-flex items-center space-x-2 bg-[#c9a962] text-[#0a0a0a] px-8 py-4 rounded-none font-medium tracking-[0.14em] uppercase text-xs sm:text-sm hover:bg-[#f4f1ea] transition-colors duration-300"
            >
              <span>View Pricing</span>
              <ArrowRight size={16} />
            </a>
            <a
              href="#galleries-start"
              className="inline-flex items-center space-x-2 border border-white/35 bg-[#0a0a0a]/45 text-[var(--ink)] px-8 py-4 rounded-none font-medium tracking-[0.14em] uppercase text-xs sm:text-sm hover:border-[#c9a962] hover:text-[#c9a962] transition-colors duration-300"
            >
              <span>View Galleries</span>
              <ChevronDown size={16} />
            </a>
          </div>
        </div>
      </section>

      {/* Album Cover Cards - Masonry Grid */}
      <section id="galleries-start" className="py-20 px-4 sm:px-6 lg:px-8 bg-[#0f0f0f]">
        <div className="max-w-[1920px] mx-auto">
          <Reveal className="text-center mb-16">
            <h2 className="font-wedding-display text-4xl md:text-5xl text-[var(--ink)] mb-5">
              Wedding Stories
            </h2>
            <p className="text-[var(--ink-secondary)] max-w-2xl mx-auto">
              Each love story is unique. Explore galleries from beautiful couples I&apos;ve had the honor to photograph.
            </p>
          </Reveal>

          {/* Masonry Grid */}
          <div className="columns-2 md:columns-3 lg:columns-4 gap-6">
            {weddingAlbums.map((album, index) => (
              <Reveal key={album.id} delay={index * 0.05} className="break-inside-avoid mb-8">
                <AlbumCoverCard
                  href={`#gallery-${album.id}`}
                  title={album.couple}
                  meta={[album.location, album.date, `${album.images.length} photos`].filter(Boolean).join(' · ')}
                  photo={album.coverImage}
                  sizes="(max-width: 767px) 50vw, (max-width: 1023px) 33vw, 25vw"
                />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Pricing Builder */}
      <WeddingPricingBuilder />

      {/* Full Galleries */}
      {weddingAlbums.map((album, albumIndex) => (
        <section
          key={album.id}
          id={`gallery-${album.id}`}
          className={`py-20 px-2 sm:px-4 ${albumIndex % 2 === 0 ? 'bg-[#0a0a0a]' : 'bg-[#0f0f0f]'}`}
        >
          <div className="max-w-[1920px] mx-auto">
            {/* Section Header */}
            <Reveal className="px-2 mb-8 text-center">
              <div className="flex items-center justify-center space-x-3 mb-2">
                <span className="text-[#c9a962] text-sm tracking-[0.2em] uppercase">
                  {String(albumIndex + 1).padStart(2, '0')}
                </span>
                <div className="h-px w-12 bg-[#c9a962]/30" />
                <span className="text-[var(--ink-secondary)] text-sm">{album.images.length} Photos</span>
              </div>
              <h3 className="font-wedding-display text-3xl md:text-4xl text-white">
                {album.couple}
              </h3>
              {album.location && (
                <p className="text-[var(--ink-secondary)] mt-2">{album.location} {album.date && `• ${album.date}`}</p>
              )}
            </Reveal>

            {/* Masonry Grid — progressive load */}
            <ProgressiveGalleryGrid
              images={album.images}
              title={album.couple}
              onOpen={(index) => openLightbox(albumIndex, index)}
              theme="dark"
            />

            <div className="mt-12 text-center">
              <a
                href="#main-content"
                className="inline-block py-2 text-[var(--ink-secondary)] hover:text-[#c9a962] text-sm tracking-wider uppercase transition-colors"
              >
                Back to Top
              </a>
            </div>
          </div>
        </section>
      ))}

      {/* Lightbox */}
      <GalleryLightbox
        albums={lightboxAlbums}
        position={lightboxState}
        onChange={setLightboxState}
      />

      {/* Testimonials */}
      <div className="border-t border-white/10">
        <Testimonials
          testimonials={testimonials}
          title="Kind words from couples"
        />
      </div>

      {/* CTA */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 border-t border-white/10">
        <div className="max-w-4xl mx-auto text-center">
          <Reveal>
            <h2 className="font-wedding-display text-4xl md:text-6xl text-[var(--ink)] mb-6">
              {weddingsPage.cta.title}
            </h2>
            <p className="text-[var(--ink-secondary)] mb-10 max-w-xl mx-auto">
              {weddingsPage.cta.description}
            </p>
            <Link
              href={contactHref(weddingsPage.cta.type)}
              className="inline-flex items-center space-x-3 bg-[#c9a962] text-[#0a0a0a] px-10 py-5 rounded-none font-medium tracking-[0.14em] uppercase text-xs sm:text-sm hover:bg-[#f4f1ea] transition-colors duration-300"
            >
              <span>{getInquiryType(weddingsPage.cta.type).cta}</span>
              <ArrowRight size={16} />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Floating CTA, desktop only (mobile uses the WeddingPricingBuilder sticky bar) */}
      <div
        data-fixed-chrome=""
        aria-hidden={!(showFloatingCta && !lightboxState)}
        className={`hidden lg:block hide-short-viewport fixed bottom-6 right-6 z-40 transition-all duration-300 ${
          showFloatingCta && !lightboxState
            ? 'opacity-100 translate-y-0'
            : 'opacity-0 translate-y-4 pointer-events-none'
        }`}
      >
        <Link
          href={contactHref('wedding')}
          tabIndex={showFloatingCta && !lightboxState ? undefined : -1}
          className="flex items-center space-x-2 bg-[#c9a962] text-[#0a0a0a] px-6 py-3 shadow-lg shadow-black/30 hover:bg-[#f4f1ea] transition-colors duration-300 font-medium tracking-[0.14em] uppercase text-xs sm:text-sm"
        >
          <span>{getInquiryType('wedding').verb}</span>
          <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  );
}
