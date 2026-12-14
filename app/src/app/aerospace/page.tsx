'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import PressLogos from '@/components/PressLogos';
import ProgressiveGalleryGrid from '@/components/ProgressiveGalleryGrid';
import GalleryLightbox, { type LightboxPosition } from '@/components/GalleryLightbox';
import Reveal from '@/components/Reveal';
import {
  aerospaceHeroImage,
  getGalleryImages,
  getFirstGalleryImage,
  type GalleryImage,
} from '@/lib/gallery-config';
import {
  aerospaceAlbums as aerospaceAlbumContent,
  aerospacePage,
  career,
  contactHref,
  getInquiryType,
} from '@/lib/content';

interface AerospaceAlbum {
  id: string;
  title: string;
  description: string;
  images: GalleryImage[];
  coverImage: GalleryImage;
  specs: string[];
}

const emptyImage: GalleryImage = { filename: '', src: '', width: 0, height: 0 };

// Aerospace albums - metadata from content layer, images from gallery config
const aerospaceAlbums: AerospaceAlbum[] = aerospaceAlbumContent.map((content) => ({
  id: content.id,
  title: content.title,
  description: content.description,
  images: getGalleryImages(content.galleryId),
  coverImage: getFirstGalleryImage(content.galleryId) || emptyImage,
  specs: content.specs,
}));

export default function AerospacePage() {
  const [lightboxState, setLightboxState] = useState<LightboxPosition | null>(null);
  const aerospaceInquiry = getInquiryType('aerospace');

  const openLightbox = (albumIndex: number, imageIndex: number) => {
    setLightboxState({ albumIndex, imageIndex });
  };

  const equipment = aerospacePage.equipment;

  return (
    <div className="bg-[#e8e6e1] min-h-screen tech-grid">
      {/* Hero: a real launch frame first */}
      <section className="pt-12 md:pt-20 pb-12 md:pb-16 border-b-2 border-[#1a1a1a]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          <div className="relative border-2 border-[#1a1a1a] bg-[#1a1a1a] aspect-[4/5] max-h-[78svh] w-full overflow-hidden">
            <img
              src={aerospaceHeroImage}
              alt={aerospacePage.hero.imageAlt}
              width={1280}
              height={1920}
              className="absolute inset-0 h-full w-full object-cover object-[50%_30%]"
              fetchPriority="high"
            />
          </div>
          <div>
            <h1 className="font-aerospace-display text-4xl sm:text-6xl md:text-7xl text-[#1a1a1a] mb-6 tracking-tight">
              {aerospacePage.hero.title}
            </h1>
            <p className="font-aerospace-body text-lg sm:text-xl text-[#2a2a2a] mb-4 leading-relaxed">
              {aerospacePage.hero.subtitle}
            </p>
            <p className="font-aerospace-body text-base text-[#4a4a4a] mb-10 leading-relaxed">
              {career.avionicsForPhotoClients}
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <a
                href="#albums"
                className="group flex items-center justify-center space-x-2 bg-[#1a1a1a] text-[#e8e6e1] px-8 py-4 font-aerospace-display text-sm tracking-wider hover:bg-[#c41e3a] transition-colors duration-300"
              >
                <span>VIEW GALLERIES</span>
                <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </a>
              <Link
                href={contactHref('aerospace')}
                className="group flex items-center justify-center space-x-2 border-2 border-[#1a1a1a] text-[#1a1a1a] px-8 py-4 font-aerospace-display text-sm tracking-wider uppercase hover:bg-[#1a1a1a] hover:text-[#e8e6e1] transition-colors duration-300"
              >
                <span>{aerospaceInquiry.verb}</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Album Cards Section */}
      <section id="albums" className="py-20 md:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="mb-16">
            <h2 className="font-aerospace-display text-4xl md:text-5xl text-[#1a1a1a]">
              MISSION GALLERIES
            </h2>
          </Reveal>

          {/* Project Cards */}
          <div className="space-y-6">
            {aerospaceAlbums.map((album, index) => (
              <Reveal key={album.id} delay={index * 0.05}>
                <a
                  href={`#gallery-${album.id}`}
                  className="block border-2 border-[#1a1a1a] bg-[#d4d0c8] hover:border-[#a51830] transition-colors"
                >
                  {/* Card Header */}
                  <div className="flex flex-wrap items-center justify-end px-4 py-2 border-b-2 border-[#1a1a1a]">
                    <span className="font-aerospace-display text-xs text-[#4a4a4a] tracking-wider">
                      {String(album.images.length).padStart(3, '0')} PHOTOS
                    </span>
                  </div>

                  {/* Card Content */}
                  <div className="grid grid-cols-1 lg:grid-cols-2">
                    <div className="p-4 lg:p-6">
                      <h3 className="font-aerospace-display text-xl md:text-2xl text-[#1a1a1a] mb-2">
                        {album.title}
                      </h3>
                      <p className="font-aerospace-body text-sm text-[#3f3f3f] mb-4 leading-relaxed">
                        {album.description}
                      </p>

                      <div className="flex flex-wrap gap-1.5 mb-4">
                        {album.specs.map((spec) => (
                          <span
                            key={spec}
                            className="tech-badge bg-[#1a1a1a] text-[#e8e6e1]"
                          >
                            {spec}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center space-x-2 text-[#a51830] font-aerospace-display text-sm tracking-wider font-bold">
                        <span>VIEW GALLERY</span>
                        <ArrowRight size={14} />
                      </div>
                    </div>

                    {/* Show full uncropped frame for portrait/ultrawide covers (e.g. Fred Haise, Rallycross) */}
                    {(() => {
                      const ratio =
                        album.coverImage.width && album.coverImage.height
                          ? album.coverImage.width / album.coverImage.height
                          : 1.5;
                      const useContain = Math.abs(ratio - 1.5) > 0.35;
                      return (
                        <div className="relative overflow-hidden bg-[#1a1a1a] aspect-[3/2]">
                          <img
                            src={album.coverImage.src}
                            alt={album.title}
                            width={album.coverImage.width}
                            height={album.coverImage.height}
                            className={`absolute inset-0 h-full w-full ${
                              useContain ? 'object-contain p-2' : 'object-cover object-center'
                            }`}
                            fetchPriority={index < 2 ? 'high' : 'auto'}
                            loading={index < 2 ? 'eager' : 'lazy'}
                          />
                        </div>
                      );
                    })()}
                  </div>
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Full Galleries */}
      {aerospaceAlbums.map((album, albumIndex) => (
        <section
          key={album.id}
          id={`gallery-${album.id}`}
          className={`py-12 md:py-20 border-y-2 border-[#1a1a1a] ${albumIndex % 2 === 0 ? 'bg-[#e8e6e1]' : 'bg-[#d4d0c8]'}`}
        >
          <div className="max-w-[1920px] mx-auto px-2 sm:px-4">
            {/* Section Header */}
            <Reveal className="mb-8 px-2">
              <h2 className="font-aerospace-display text-3xl md:text-5xl text-[#1a1a1a]">
                {album.title}
              </h2>
            </Reveal>

            {/* Masonry grid, progressive load (covers first, expand on demand) */}
            <ProgressiveGalleryGrid
              images={album.images}
              title={album.title}
              onOpen={(index) => openLightbox(albumIndex, index)}
              theme="aerospace"
            />

            <div className="mt-12 text-center">
              <a
                href="#main-content"
                className="inline-block py-2 text-[#4a4a4a] hover:text-[#a51830] font-aerospace-display text-sm tracking-wider uppercase transition-colors"
              >
                Return to Top
              </a>
            </div>
          </div>
        </section>
      ))}

      {/* Lightbox */}
      <GalleryLightbox
        albums={aerospaceAlbums}
        position={lightboxState}
        onChange={setLightboxState}
      />

      {/* Equipment Section */}
      <section className="py-20 md:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="mb-16">
            <h2 className="font-aerospace-display text-4xl md:text-5xl text-[#1a1a1a]">
              EQUIPMENT MANIFEST
            </h2>
          </Reveal>

          <Reveal className="border-2 border-[#1a1a1a]">
            <div className="hidden sm:grid sm:grid-cols-4 gap-4 p-4 border-b-2 border-[#1a1a1a] bg-[#1a1a1a] text-[#e8e6e1]">
              <span className="font-aerospace-display text-xs tracking-wider">ID</span>
              <span className="font-aerospace-display text-xs tracking-wider">EQUIPMENT</span>
              <span className="font-aerospace-display text-xs tracking-wider">TYPE</span>
              <span className="font-aerospace-display text-xs tracking-wider">STATUS</span>
            </div>

            {equipment.map((item, index) => (
              <div
                key={item.code}
                className={`grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-1 p-4 items-center ${index !== equipment.length - 1 ? 'border-b border-[#1a1a1a]/20' : ''}`}
              >
                <span className="font-aerospace-display text-xs sm:text-sm text-[#4a4a4a]">{item.code}</span>
                <span className="font-aerospace-body text-sm text-[#1a1a1a] font-medium col-span-2 sm:col-span-1 order-3 sm:order-none">{item.name}</span>
                <span className="font-aerospace-display text-[11px] sm:text-xs text-[#4a4a4a] tracking-wider col-span-2 sm:col-span-1 order-4 sm:order-none">{item.type}</span>
                <span
                  className={`font-aerospace-display text-xs tracking-wider text-right sm:text-left order-2 sm:order-none ${
                    item.status === 'DESTROYED' ? 'text-[#a51830] font-bold' : 'text-[#1a3a5c]'
                  }`}
                >
                  {item.status}
                </span>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* Press and media */}
      <section className="py-16 md:py-24 border-t-2 border-[#1a1a1a]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <PressLogos theme="light" />
          <p className="mt-12 text-center font-aerospace-body text-sm text-[#4a4a4a]">
            Former {career.avionics}.
          </p>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 md:py-32 border-t-2 border-[#1a1a1a]">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <Reveal>
            <h2 className="font-aerospace-display text-4xl md:text-6xl text-[#1a1a1a] mb-6">
              {aerospacePage.cta.title}<br />
              <span className="text-[#a51830]">{aerospacePage.cta.titleAccent}</span>
            </h2>

            <p className="font-aerospace-body text-[#4a4a4a] mb-10 max-w-xl mx-auto">
              {aerospacePage.cta.description}
            </p>

            <Link
              href={contactHref(aerospacePage.cta.type)}
              className="inline-flex items-center space-x-3 bg-[#1a1a1a] text-[#e8e6e1] px-10 py-5 font-aerospace-display text-sm tracking-wider uppercase hover:bg-[#c41e3a] transition-colors duration-300"
            >
              <span>{getInquiryType(aerospacePage.cta.type).cta}</span>
              <ArrowRight size={16} />
            </Link>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
