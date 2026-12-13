'use client';

import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import PressLogos from '@/components/PressLogos';
import ProgressiveGalleryGrid from '@/components/ProgressiveGalleryGrid';
import GalleryLightbox, { type LightboxPosition } from '@/components/GalleryLightbox';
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
const aerospaceAlbums: AerospaceAlbum[] = aerospaceAlbumContent.map(content => ({
  id: content.id,
  title: content.title,
  description: content.description,
  images: getGalleryImages(content.galleryId),
  coverImage: getFirstGalleryImage(content.galleryId) || emptyImage,
  specs: content.specs,
}));

export default function AerospacePage() {
  const galleryRefs = useRef<Record<string, HTMLElement | null>>({});
  const [lightboxState, setLightboxState] = useState<LightboxPosition | null>(null);
  const aerospaceInquiry = getInquiryType('aerospace');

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

  const equipment = aerospacePage.equipment;

  return (
    <div className="bg-[#e8e6e1] min-h-screen tech-grid">
      {/* Hero: a real launch frame first */}
      <section className="pt-20 md:pt-28 pb-12 md:pb-16 border-b-2 border-[#1a1a1a]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          <div className="relative border-2 border-[#1a1a1a] bg-[#1a1a1a] aspect-[4/5] max-h-[78vh] w-full overflow-hidden">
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
              <button
                onClick={() => document.getElementById('albums')?.scrollIntoView({ behavior: 'smooth' })}
                className="group flex items-center justify-center space-x-2 bg-[#1a1a1a] text-[#e8e6e1] px-8 py-4 font-aerospace-display text-sm tracking-wider hover:bg-[#c41e3a] transition-colors duration-300"
              >
                <span>VIEW GALLERIES</span>
                <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </button>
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
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mb-16"
          >
            <h2 className="font-aerospace-display text-4xl md:text-5xl text-[#1a1a1a]">
              MISSION GALLERIES
            </h2>
          </motion.div>

          {/* Project Cards */}
          <div className="space-y-6">
            {aerospaceAlbums.map((album, index) => (
              <motion.div
                key={album.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="border-2 border-[#1a1a1a] bg-[#d4d0c8] cursor-pointer"
                onClick={() => scrollToGallery(album.id)}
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
                    <p className="font-aerospace-body text-sm text-[#4a4a4a] mb-4 leading-relaxed">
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

                    <div className="flex items-center space-x-2 text-[#c41e3a] font-aerospace-display text-sm tracking-wider">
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
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Full Galleries */}
      {aerospaceAlbums.map((album, albumIndex) => (
        <section
          key={album.id}
          ref={(el) => { galleryRefs.current[album.id] = el; }}
          className={`py-12 md:py-20 border-y-2 border-[#1a1a1a] ${albumIndex % 2 === 0 ? 'bg-[#e8e6e1]' : 'bg-[#d4d0c8]'}`}
        >
          <div className="max-w-[1920px] mx-auto px-2 sm:px-4">
            {/* Section Header */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.3 }}
              className="mb-8 px-2"
            >
              <h2 className="font-aerospace-display text-3xl md:text-5xl text-[#1a1a1a]">
                {album.title}
              </h2>
            </motion.div>

            {/* Masonry grid, progressive load (covers first, expand on demand) */}
            <ProgressiveGalleryGrid
              images={album.images}
              title={album.title}
              onOpen={(index) => openLightbox(albumIndex, index)}
              theme="aerospace"
            />

            <div className="mt-12 text-center">
              <button
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="text-[#4a4a4a] hover:text-[#c41e3a] font-aerospace-display text-sm tracking-wider uppercase transition-colors"
              >
                Return to Top
              </button>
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
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mb-16"
          >
            <h2 className="font-aerospace-display text-4xl md:text-5xl text-[#1a1a1a]">
              EQUIPMENT MANIFEST
            </h2>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="border-2 border-[#1a1a1a]"
          >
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
                    item.status === 'DESTROYED' ? 'text-[#c41e3a] font-bold' : 'text-[#1a3a5c]'
                  }`}
                >
                  {item.status}
                </span>
              </div>
            ))}
          </motion.div>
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
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="font-aerospace-display text-4xl md:text-6xl text-[#1a1a1a] mb-6">
              {aerospacePage.cta.title}<br />
              <span className="text-[#c41e3a]">{aerospacePage.cta.titleAccent}</span>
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
          </motion.div>
        </div>
      </section>
    </div>
  );
}
