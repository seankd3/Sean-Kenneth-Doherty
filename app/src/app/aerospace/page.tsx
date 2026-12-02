'use client';

import { useEffect, useState, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight, ExternalLink, Target } from 'lucide-react';
import ProgressiveGalleryGrid from '@/components/ProgressiveGalleryGrid';
import GalleryLightbox, { type LightboxPosition } from '@/components/GalleryLightbox';
import {
  getGalleryImages,
  getFirstGalleryImage,
  type GalleryImage,
} from '@/lib/gallery-config';
import { aerospaceAlbums as aerospaceAlbumContent, aerospacePage } from '@/lib/content';

interface AerospaceAlbum {
  id: string;
  designation: string;
  title: string;
  description: string;
  images: GalleryImage[];
  coverImage: GalleryImage;
  status: string;
  statusColor: string;
  specs: string[];
}

const emptyImage: GalleryImage = { filename: '', src: '', width: 0, height: 0 };

// Aerospace albums - metadata from content layer, images from gallery config
const aerospaceAlbums: AerospaceAlbum[] = aerospaceAlbumContent.map(content => ({
  id: content.id,
  designation: content.designation,
  title: content.title,
  description: content.description,
  images: getGalleryImages(content.galleryId),
  coverImage: getFirstGalleryImage(content.galleryId) || emptyImage,
  status: content.status,
  statusColor: content.statusColor,
  specs: content.specs,
}));

export default function AerospacePage() {
  const statsRef = useRef(null);
  const statsInView = useInView(statsRef, { once: true, margin: "-100px" });
  const galleryRefs = useRef<Record<string, HTMLElement | null>>({});
  const [lightboxState, setLightboxState] = useState<LightboxPosition | null>(null);

  const [showMissionControl, setShowMissionControl] = useState(true);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      if (currentScrollY < 100) {
        setShowMissionControl(true);
      } else if (currentScrollY > lastScrollY.current) {
        setShowMissionControl(false);
      } else {
        setShowMissionControl(true);
      }
      lastScrollY.current = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const [counts, setCounts] = useState({
    launches: 0,
    photos: 0,
    cameras: 0,
    years: 0,
  });

  useEffect(() => {
    if (statsInView) {
      const duration = 2000;
      const steps = 60;
      const interval = duration / steps;

      const targets = {
        launches: aerospacePage.stats[0].target,
        photos: aerospacePage.stats[1].target,
        cameras: aerospacePage.stats[2].target,
        years: aerospacePage.stats[3].target,
      };

      let step = 0;
      const timer = setInterval(() => {
        step++;
        const progress = step / steps;
        const easeOut = 1 - Math.pow(1 - progress, 3);

        setCounts({
          launches: Math.round(targets.launches * easeOut),
          photos: Math.round(targets.photos * easeOut),
          cameras: Math.round(targets.cameras * easeOut),
          years: Math.round(targets.years * easeOut),
        });

        if (step >= steps) {
          clearInterval(timer);
        }
      }, interval);

      return () => clearInterval(timer);
    }
  }, [statsInView]);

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
      {/* Mission Control Header */}
      <motion.div
        initial={{ y: 0, opacity: 1 }}
        animate={{
          y: showMissionControl ? 0 : -100,
          opacity: showMissionControl ? 1 : 0
        }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="fixed top-16 md:top-20 left-0 right-0 z-40 bg-[#e8e6e1] border-b-2 border-[#1a1a1a]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-2 text-xs font-aerospace-display tracking-wider">
            <div className="flex items-center space-x-6">
              <span className="text-[#1a1a1a]">LOC: <span className="text-[#c41e3a]">{aerospacePage.missionControl.location}</span></span>
              <span className="text-[#1a1a1a]">STATUS: <span className="text-[#1a3a5c]">{aerospacePage.missionControl.status}</span></span>
            </div>
            <div className="hidden sm:flex items-center space-x-6">
              <span className="text-[#1a1a1a]">EXP: <span className="text-[#c41e3a]">{aerospacePage.missionControl.experience}</span></span>
              <span className="text-[#1a1a1a]">CLS: <span className="bg-[#f4d03f] px-1">{aerospacePage.missionControl.classification}</span></span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center pt-40 md:pt-48 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <div className="inline-flex items-center space-x-2 mb-8 border-2 border-[#1a1a1a] px-4 py-2">
              <div className="w-2 h-2 bg-[#c41e3a] animate-pulse" />
              <span className="font-aerospace-display text-xs tracking-[0.3em] text-[#1a1a1a]">
                {aerospacePage.hero.badge}
              </span>
            </div>

            <h1 className="font-aerospace-display text-4xl sm:text-6xl md:text-7xl lg:text-8xl text-[#1a1a1a] mb-6 tracking-tight">
              {aerospacePage.hero.title}
            </h1>
            <p className="font-aerospace-display text-lg sm:text-xl text-[#4a4a4a] tracking-wider mb-4">
              {aerospacePage.hero.subtitle}
            </p>

            <div className="flex items-center justify-center space-x-4 mb-12">
              <div className="h-px w-16 bg-[#1a1a1a]" />
              <span className="font-aerospace-body text-[#4a4a4a] text-sm tracking-wider">
                {aerospacePage.hero.tagline}
              </span>
              <div className="h-px w-16 bg-[#1a1a1a]" />
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={() => document.getElementById('albums')?.scrollIntoView({ behavior: 'smooth' })}
                className="group flex items-center space-x-2 bg-[#1a1a1a] text-[#e8e6e1] px-8 py-4 font-aerospace-display text-sm tracking-wider hover:bg-[#c41e3a] transition-colors duration-300 cursor-pointer"
              >
                <span>VIEW GALLERIES</span>
                <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </button>
              <Link
                href="/contact?type=Aerospace%2FCommercial"
                className="group flex items-center space-x-2 border-2 border-[#1a1a1a] text-[#1a1a1a] px-8 py-4 font-aerospace-display text-sm tracking-wider hover:bg-[#1a1a1a] hover:text-[#e8e6e1] transition-colors duration-300"
              >
                <span>CONTACT</span>
                <ExternalLink size={16} />
              </Link>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
        >
          <div className="flex flex-col items-center space-y-2">
            <span className="font-aerospace-display text-xs text-[#4a4a4a] tracking-wider">SCROLL</span>
            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="w-px h-8 bg-[#1a1a1a]"
            />
          </div>
        </motion.div>
      </section>

      {/* Stats Section */}
      <section ref={statsRef} className="py-16 border-y-2 border-[#1a1a1a]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { label: aerospacePage.stats[0].label, value: counts.launches, suffix: '+' },
              { label: aerospacePage.stats[1].label, value: counts.photos, suffix: '+' },
              { label: aerospacePage.stats[2].label, value: counts.cameras, suffix: '+' },
              { label: aerospacePage.stats[3].label, value: counts.years, suffix: '+' },
            ].map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="text-center"
              >
                <p className="font-aerospace-display text-4xl md:text-5xl text-[#1a1a1a] mb-2">
                  {stat.value.toLocaleString()}{stat.suffix}
                </p>
                <p className="font-aerospace-display text-xs text-[#4a4a4a] tracking-wider">
                  {stat.label}
                </p>
              </motion.div>
            ))}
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
            <div className="flex items-center space-x-4 mb-4">
              <div className="w-8 h-px bg-[#1a1a1a]" />
              <span className="font-aerospace-display text-xs tracking-[0.3em] text-[#4a4a4a]">
                ARCHIVE
              </span>
            </div>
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
                <div className="flex flex-wrap items-center justify-between px-4 py-2 border-b-2 border-[#1a1a1a]">
                  <div className="flex items-center space-x-4">
                    <span className="font-aerospace-display text-xs text-[#4a4a4a] tracking-wider">
                      {album.designation}
                    </span>
                    <span className={`${album.statusColor} text-white text-xs px-2 py-0.5 font-aerospace-display tracking-wider`}>
                      {album.status}
                    </span>
                  </div>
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
              <div className="flex items-center space-x-4 mb-4">
                <div className="w-8 h-px bg-[#1a1a1a]" />
                <span className="font-aerospace-display text-xs tracking-[0.3em] text-[#4a4a4a]">
                  {album.designation}
                </span>
                <span className={`${album.statusColor} text-white text-xs px-2 py-1 font-aerospace-display tracking-wider`}>
                  {album.status}
                </span>
              </div>
              <h2 className="font-aerospace-display text-3xl md:text-5xl text-[#1a1a1a]">
                {album.title}
              </h2>
            </motion.div>

            {/* Masonry Grid — progressive load (covers-first, expand on demand) */}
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
            <div className="flex items-center space-x-4 mb-4">
              <div className="w-8 h-px bg-[#1a1a1a]" />
              <span className="font-aerospace-display text-xs tracking-[0.3em] text-[#4a4a4a]">
                SPECIFICATIONS
              </span>
            </div>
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

      {/* Experience Logo Strip */}
      <section className="py-16 md:py-24 border-t-2 border-[#1a1a1a]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mb-12"
          >
            <div className="flex items-center space-x-4 mb-4">
              <div className="w-8 h-px bg-[#1a1a1a]" />
              <span className="font-aerospace-display text-xs tracking-[0.3em] text-[#4a4a4a]">
                {aerospacePage.experience.sectionLabel}
              </span>
            </div>
            <h2 className="font-aerospace-display text-4xl md:text-5xl text-[#1a1a1a]">
              {aerospacePage.experience.sectionTitle}
            </h2>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="border-2 border-[#1a1a1a] bg-[#d4d0c8]"
          >
            <div className="p-4 border-b-2 border-[#1a1a1a] bg-[#1a1a1a]">
              <span className="font-aerospace-display text-xs tracking-wider text-[#e8e6e1]">
                WORKED WITH
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 divide-x divide-y divide-[#1a1a1a]/15 lg:divide-y-0">
              {aerospacePage.experience.companies.map((company) => (
                <div
                  key={company.name}
                  className="flex flex-col items-center justify-center p-6 md:p-10"
                >
                  <div className="h-14 md:h-16 flex items-center justify-center mb-4">
                    <img
                      src={company.logo}
                      alt={company.name}
                      className={`max-h-full w-auto max-w-[120px] md:max-w-[140px] object-contain opacity-80 hover:opacity-100 transition-opacity ${company.invert ? 'invert' : ''}`}
                    />
                  </div>
                  <span className="font-aerospace-display text-[10px] md:text-xs text-[#4a4a4a] tracking-wider text-center leading-tight">
                    {company.role.toUpperCase()}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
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
            <div className="inline-flex items-center space-x-2 mb-8 border-2 border-[#1a1a1a] px-4 py-2">
              <Target size={16} className="text-[#c41e3a]" />
              <span className="font-aerospace-display text-xs tracking-[0.3em] text-[#1a1a1a]">
                {aerospacePage.cta.badge}
              </span>
            </div>

            <h2 className="font-aerospace-display text-4xl md:text-6xl text-[#1a1a1a] mb-6">
              {aerospacePage.cta.title}<br />
              <span className="text-[#c41e3a]">{aerospacePage.cta.titleAccent}</span>
            </h2>

            <p className="font-aerospace-body text-[#4a4a4a] mb-10 max-w-xl mx-auto">
              {aerospacePage.cta.description}
            </p>

            <Link
              href="/contact?type=Aerospace%2FCommercial"
              className="inline-flex items-center space-x-3 bg-[#1a1a1a] text-[#e8e6e1] px-10 py-5 font-aerospace-display text-sm tracking-wider hover:bg-[#c41e3a] transition-colors duration-300"
            >
              <span>{aerospacePage.cta.buttonText}</span>
              <ArrowRight size={16} />
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
