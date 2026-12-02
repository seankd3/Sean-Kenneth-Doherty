'use client';

import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight, Heart, ChevronDown } from 'lucide-react';
import WeddingPricingBuilder from '@/components/WeddingPricingBuilder';
import ProgressiveGalleryGrid from '@/components/ProgressiveGalleryGrid';
import GalleryLightbox, { type LightboxPosition } from '@/components/GalleryLightbox';
import { categories, type GalleryImage } from '@/lib/gallery-config-auto';
import { weddingHeroImage as configuredWeddingHero } from '@/lib/gallery-config';
import { weddingAlbums as weddingAlbumContent, weddingsPage } from '@/lib/content';
import { testimonials } from '@/lib/testimonials';
import Testimonials from '@/components/Testimonials';
import { safeImageSrc } from '@/lib/utils';

interface WeddingAlbum {
  id: string;
  couple: string;
  description: string;
  images: GalleryImage[];
  coverImage: GalleryImage;
  date?: string;
  location?: string;
}

const emptyImage: GalleryImage = { filename: '', src: '', width: 0, height: 0 };

// Build wedding albums dynamically from the auto-generated config
const buildWeddingAlbums = (): WeddingAlbum[] => {
  const weddingCategory = categories.weddings;
  if (!weddingCategory || !weddingCategory.albums) return [];

  return weddingCategory.albums.map(album => {
    // Look up metadata from centralized content layer
    const contentAlbum = weddingAlbumContent.find(a => a.galleryId === album.id);
    const images = album.images.map((img) => ({ ...img, src: safeImageSrc(img.src) }));

    return {
      id: album.id.replace('weddings/', ''),
      couple: contentAlbum?.title || album.title,
      description: contentAlbum?.description || 'A beautiful celebration of love and commitment',
      images,
      coverImage: images[0] || emptyImage,
      date: contentAlbum?.date,
      location: contentAlbum?.location,
    };
  });
};

// Wedding albums data (defined outside for use in lightbox navigation)
const weddingAlbums = buildWeddingAlbums();
const lightboxAlbums = weddingAlbums.map((album) => ({
  title: album.couple,
  images: album.images,
}));

// Prefer curated top-Elo hero; fall back to first album cover
const weddingHeroImage = configuredWeddingHero || weddingAlbums[0]?.coverImage.src || '';

export default function WeddingsPage() {
  const [lightboxState, setLightboxState] = useState<LightboxPosition | null>(null);
  const [showFloatingCta, setShowFloatingCta] = useState(false);
  const galleryRefs = useRef<Record<string, HTMLElement | null>>({});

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

  const scrollToGallery = (albumId: string) => {
    const element = galleryRefs.current[albumId];
    if (element) {
      const offset = 100;
      const top = element.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  };

  const scrollToGalleries = () => {
    const element = document.getElementById('galleries-start');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="bg-[#0a0a0a] min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[85vh] min-h-[600px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={weddingHeroImage}
            alt="Wedding photography"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a0a]/70 via-[#0a0a0a]/50 to-[#0f0f0f]" />
          <div className="absolute inset-0 bg-[#0a0a0a]/30" />
          <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#0f0f0f] via-[#0f0f0f]/80 to-transparent" />
        </div>

        <div className="relative z-10 text-center px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex items-center justify-center space-x-2 mb-6"
          >
            <Heart size={16} className="text-[#c9a962] drop-shadow-lg" />
            <span className="text-[#c9a962] text-sm tracking-[0.3em] uppercase drop-shadow-lg">{weddingsPage.hero.subtitle}</span>
            <Heart size={16} className="text-[#c9a962] drop-shadow-lg" />
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="font-wedding-display text-5xl md:text-7xl lg:text-8xl text-white mb-6 drop-shadow-2xl"
            style={{ textShadow: '0 4px 30px rgba(0,0,0,0.5), 0 2px 10px rgba(0,0,0,0.8)' }}
          >
            {weddingsPage.hero.title.split(', ')[0]},<br />
            <span className="text-[#c9a962]">{weddingsPage.hero.title.split(', ')[1]}</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="text-white/80 text-lg md:text-xl max-w-2xl mx-auto mb-10"
          >
            {weddingsPage.hero.description}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.8 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <a
              href="#pricing"
              className="inline-flex items-center space-x-2 bg-[#c9a962] text-[#0a0a0a] px-8 py-4 rounded-none font-medium tracking-wider uppercase text-sm hover:bg-white transition-colors duration-300"
            >
              <span>View Pricing</span>
              <ArrowRight size={16} />
            </a>
            <button
              onClick={scrollToGalleries}
              type="button"
              className="inline-flex items-center space-x-2 border border-white/30 text-white px-8 py-4 rounded-none font-medium tracking-wider uppercase text-sm hover:border-[#c9a962] hover:text-[#c9a962] transition-colors duration-300"
            >
              <span>View Galleries</span>
              <ChevronDown size={16} />
            </button>
          </motion.div>
        </div>
      </section>

      {/* Album Cover Cards - Masonry Grid */}
      <section id="galleries-start" className="py-20 px-4 sm:px-6 lg:px-8 bg-[#0f0f0f]">
        <div className="max-w-[1920px] mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <p className="text-[#c9a962] text-sm tracking-[0.3em] uppercase mb-4">Collections</p>
            <h2 className="font-wedding-display text-4xl md:text-5xl text-white mb-6">
              Wedding Stories
            </h2>
            <p className="text-[#a0a0a0] max-w-2xl mx-auto">
              Each love story is unique. Explore galleries from beautiful couples I&apos;ve had the honor to photograph.
            </p>
          </motion.div>

          {/* Masonry Grid */}
          <div className="columns-2 md:columns-3 lg:columns-4 gap-4">
            {weddingAlbums.map((album, index) => (
              <motion.button
                key={album.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                onClick={() => scrollToGallery(album.id)}
                type="button"
                aria-label={`View ${album.couple} gallery`}
                className="group cursor-pointer break-inside-avoid mb-4 w-full text-left"
              >
                <div className="relative overflow-hidden border-2 border-[#2a2a2a] hover:border-[#c9a962] transition-all duration-300 bg-[#141414]">
                  <img
                    src={album.coverImage.src}
                    alt={album.couple}
                    width={album.coverImage.width}
                    height={album.coverImage.height}
                    className="w-full h-auto object-contain"
                    style={{ aspectRatio: `${album.coverImage.width} / ${album.coverImage.height}` }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/40 to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />

                  {/* Overlay Info */}
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <p className="text-[#c9a962] text-xs tracking-wider uppercase mb-1">
                      {album.images.length} Photos
                    </p>
                    <h3 className="font-wedding-display text-xl text-white group-hover:text-[#c9a962] transition-colors">
                      {album.couple}
                    </h3>
                    {album.location && (
                      <p className="text-[#a0a0a0] text-sm mt-1">
                        {album.location} {album.date && `• ${album.date}`}
                      </p>
                    )}
                  </div>
                </div>
              </motion.button>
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
          ref={(el) => { galleryRefs.current[album.id] = el; }}
          className={`py-20 px-2 sm:px-4 ${albumIndex % 2 === 0 ? 'bg-[#0a0a0a]' : 'bg-[#0f0f0f]'}`}
        >
          <div className="max-w-[1920px] mx-auto">
            {/* Section Header */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="px-2 mb-8 text-center"
            >
              <div className="flex items-center justify-center space-x-3 mb-2">
                <span className="text-[#c9a962] text-sm tracking-[0.2em] uppercase">
                  {String(albumIndex + 1).padStart(2, '0')}
                </span>
                <div className="h-px w-12 bg-[#c9a962]/30" />
                <span className="text-[#a0a0a0] text-sm">{album.images.length} Photos</span>
              </div>
              <h3 className="font-wedding-display text-3xl md:text-4xl text-white">
                {album.couple}
              </h3>
              {album.location && (
                <p className="text-[#a0a0a0] mt-2">{album.location} {album.date && `• ${album.date}`}</p>
              )}
            </motion.div>

            {/* Masonry Grid — progressive load */}
            <ProgressiveGalleryGrid
              images={album.images}
              title={album.couple}
              onOpen={(index) => openLightbox(albumIndex, index)}
              theme="dark"
            />

            <div className="mt-12 text-center">
              <button
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="text-[#a0a0a0] hover:text-[#c9a962] text-sm tracking-wider uppercase transition-colors"
              >
                Back to Top
              </button>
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
      <div className="border-t border-[#2a2a2a]">
        <Testimonials
          testimonials={testimonials}
          title="Love Letters"
          subtitle="From Our Couples"
        />
      </div>

      {/* CTA */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 border-t border-[#2a2a2a]">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <Heart size={32} className="text-[#c9a962] mx-auto mb-6" />
            <h2 className="font-wedding-display text-4xl md:text-6xl text-white mb-6">
              {weddingsPage.cta.title}
            </h2>
            <p className="text-[#a0a0a0] mb-10 max-w-xl mx-auto">
              {weddingsPage.cta.description}
            </p>
            <Link
              href="/contact"
              className="inline-flex items-center space-x-3 bg-[#c9a962] text-[#0a0a0a] px-10 py-5 rounded-none font-medium tracking-wider uppercase text-sm hover:bg-white transition-colors duration-300"
            >
              <span>{weddingsPage.cta.buttonText}</span>
              <ArrowRight size={16} />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Floating Book Now CTA — desktop only (mobile uses WeddingPricingBuilder sticky bar) */}
      <AnimatePresence>
        {showFloatingCta && !lightboxState && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.3 }}
            className="hidden lg:block fixed bottom-6 right-6 z-40"
          >
            <Link
              href="/contact"
              className="flex items-center space-x-2 bg-[#c9a962] text-[#0a0a0a] px-6 py-3 shadow-lg shadow-black/30 hover:bg-white transition-colors duration-300 font-medium tracking-wider uppercase text-sm"
            >
              <span>Book Now</span>
              <ArrowRight size={16} />
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
