'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Music, ChevronDown } from 'lucide-react';
import {
  getGalleryImages,
  getFirstGalleryImage,
  getFirstLandscapeGalleryImage,
  type GalleryImage,
} from '@/lib/gallery-config';
import { eventAlbums as eventAlbumContent, eventsPage, contactHref, getInquiryType } from '@/lib/content';
import ProgressiveGalleryGrid from '@/components/ProgressiveGalleryGrid';
import GalleryLightbox, { type LightboxPosition } from '@/components/GalleryLightbox';
import Photo from '@/components/Photo';
import Reveal from '@/components/Reveal';

const heroPhoto =
  getFirstLandscapeGalleryImage('events/beach-house-concert') ??
  getFirstGalleryImage('events/beach-house-concert');

interface SubAlbum {
  id: string;
  title: string;
  description: string;
  images: readonly GalleryImage[];
  coverImage: GalleryImage | undefined;
  location?: string;
  date?: string;
}

// Events albums data - metadata from content layer, images from gallery config
const subAlbums: SubAlbum[] = eventAlbumContent.map((content) => ({
  id: content.id,
  title: content.title,
  description: content.description,
  images: getGalleryImages(content.galleryId),
  coverImage: getFirstGalleryImage(content.galleryId),
  location: content.location,
  date: content.date,
}));

export default function EventsPage() {
  const [lightboxState, setLightboxState] = useState<LightboxPosition | null>(null);

  const openLightbox = (albumIndex: number, imageIndex: number) => {
    setLightboxState({ albumIndex, imageIndex });
  };

  return (
    <div className="bg-[#0a0a0a] min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-[82svh] flex items-center justify-center overflow-hidden py-12 sm:py-16">
        <div className="absolute inset-0">
          <Photo
            photo={heroPhoto}
            sizes="100vw"
            priority
            alt="Events photography"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a0a]/75 via-[#0a0a0a]/60 to-[#0f0f0f]" />
          <div className="absolute inset-0 bg-[#0a0a0a]/25" />
          <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#0f0f0f] via-[#0f0f0f]/80 to-transparent" />
        </div>

        <div className="relative z-10 text-center px-4">
          <h1
            className="font-wedding-display text-5xl md:text-7xl lg:text-8xl text-white mb-6 drop-shadow-2xl"
            style={{ textShadow: '0 4px 30px rgba(0,0,0,0.5), 0 2px 10px rgba(0,0,0,0.8)' }}
          >
            {eventsPage.hero.title} <span className="text-[#c9a962]">{eventsPage.hero.titleAccent}</span>
          </h1>

          <p
            className="text-white/95 text-lg md:text-xl max-w-2xl mx-auto mb-8 sm:mb-10 drop-shadow-lg"
            style={{ textShadow: '0 2px 20px rgba(0,0,0,0.8)' }}
          >
            {eventsPage.hero.description}
          </p>

          <a
            href="#galleries-start"
            className="inline-flex items-center space-x-2 bg-[#c9a962] text-[#0a0a0a] px-8 py-4 rounded-none font-medium tracking-wider uppercase text-sm hover:bg-white transition-colors duration-300"
          >
            <span>Explore Galleries</span>
            <ChevronDown size={16} />
          </a>
        </div>
      </section>

      {/* Album Cover Cards - Masonry Grid */}
      <section id="galleries-start" className="py-20 px-4 sm:px-6 lg:px-8 bg-[#0f0f0f]">
        <div className="max-w-[1920px] mx-auto">
          <Reveal className="text-center mb-16">
            <h2 className="font-wedding-display text-4xl md:text-5xl text-white mb-6">
              Event Galleries
            </h2>
            <p className="text-[var(--ink-secondary)] max-w-2xl mx-auto">
              Select a gallery to explore, or scroll to view all collections
            </p>
          </Reveal>

          {/* Masonry Grid */}
          <div className="columns-1 sm:columns-2 gap-4">
            {subAlbums.map((album, index) => (
              <Reveal key={album.id} delay={index * 0.05} className="break-inside-avoid mb-4">
                <a
                  href={`#gallery-${album.id}`}
                  aria-label={`View ${album.title} gallery`}
                  className="group block w-full text-left"
                >
                  <div className="relative overflow-hidden border-2 border-[#2a2a2a] hover:border-[#c9a962] transition-all duration-300 bg-[#141414]">
                    <Photo
                      photo={album.coverImage}
                      sizes="(max-width: 639px) 100vw, 50vw"
                      alt={album.title}
                      className="w-full h-auto object-contain"
                      style={
                        album.coverImage?.width && album.coverImage?.height
                          ? { aspectRatio: `${album.coverImage.width} / ${album.coverImage.height}` }
                          : undefined
                      }
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/50 to-transparent opacity-75 group-hover:opacity-90 transition-opacity" />

                    {/* Overlay Info */}
                    <div className="absolute bottom-0 left-0 right-0 p-4">
                      <p className="text-[#c9a962] text-xs tracking-wider uppercase mb-1">
                        {album.images.length} Photos
                      </p>
                      <h3 className="font-wedding-display text-2xl text-white group-hover:text-[#c9a962] transition-colors">
                        {album.title}
                      </h3>
                      {album.location && (
                        <p className="text-[#d4d4d4] text-sm mt-1">
                          {album.location} {album.date && `• ${album.date}`}
                        </p>
                      )}
                    </div>
                  </div>
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Full Galleries */}
      {subAlbums.map((album, albumIndex) => (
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
                {album.title}
              </h3>
              {album.location && (
                <p className="text-[var(--ink-secondary)] mt-2">{album.location} {album.date && `• ${album.date}`}</p>
              )}
            </Reveal>

            {/* Masonry Grid */}
            <ProgressiveGalleryGrid
              images={album.images}
              title={album.title}
              onOpen={(index) => openLightbox(albumIndex, index)}
              theme="dark"
            />

            {/* Back to Top Link */}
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
        albums={subAlbums}
        position={lightboxState}
        onChange={setLightboxState}
      />

      {/* CTA */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 border-t border-[#2a2a2a]">
        <div className="max-w-4xl mx-auto text-center">
          <Reveal>
            <Music size={32} className="text-[#c9a962] mx-auto mb-6" aria-hidden="true" />
            <h2 className="font-wedding-display text-4xl md:text-6xl text-white mb-6">
              {eventsPage.cta.title} <span className="text-[#c9a962]">{eventsPage.cta.titleAccent}</span>
            </h2>
            <p className="text-[var(--ink-secondary)] mb-10 max-w-xl mx-auto">
              {eventsPage.cta.description}
            </p>
            <Link
              href={contactHref(eventsPage.cta.type)}
              className="inline-flex items-center space-x-3 bg-[#c9a962] text-[#0a0a0a] px-10 py-5 rounded-none font-medium tracking-wider uppercase text-sm hover:bg-white transition-colors duration-300"
            >
              <span>{getInquiryType(eventsPage.cta.type).cta}</span>
              <ArrowRight size={16} />
            </Link>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
