import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Heart, Play, Sparkles } from 'lucide-react';
import { proposalConfig } from '../config/proposalConfig';
import { MemoryLightbox } from './MemoryLightbox';
import { BokehHeartsLayer } from './BokehHeartsLayer';

interface MemoryGalleryProps {
  onContinue: () => void;
}

export const MemoryGallery: React.FC<MemoryGalleryProps> = ({ onContinue }) => {
  const { memories } = proposalConfig;
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [slideshowMode, setSlideshowMode] = useState(false);

  const openPhoto = (idx: number) => {
    setSlideshowMode(false);
    setActiveIndex(idx);
  };

  const openSlideshow = () => {
    setSlideshowMode(true);
    setActiveIndex(0);
  };

  return (
    <section
      aria-label="Our Little Story"
      className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-x-clip px-7 pb-28 pt-20 sm:px-8 sm:py-24 sm:pb-32"
    >
      <div
        aria-hidden="true"
        className="bokeh-orb animate-bokeh left-[5%] top-[20%] h-72 w-72 bg-romantic-pink/22"
      />
      <div
        aria-hidden="true"
        className="bokeh-orb animate-bokeh right-[8%] bottom-[16%] h-80 w-80 bg-romantic-champagne/14"
        style={{ animationDelay: '-5s' }}
      />

      <BokehHeartsLayer variant="subtle" />

      <div className="relative z-10 flex w-full max-w-6xl flex-col items-center">
        {/* Heading flanked by tiny heart accents matching UI Reference Panel 3 */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85 }}
          className="mb-12 max-w-2xl text-center"
        >
          <span className="mb-3 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.22em] text-romantic-champagne/80">
            <Sparkles className="h-3 w-3" />
            <span>{memories.eyebrow}</span>
          </span>
          <h2 className="flex flex-wrap items-center justify-center gap-2.5 text-balance font-serif text-[1.85rem] font-normal leading-tight tracking-wide text-glow-white min-[390px]:text-3xl sm:gap-3 sm:text-5xl">
            <Heart className="h-3.5 w-3.5 shrink-0 fill-romantic-pink text-romantic-pink drop-shadow-[0_0_10px_#FF3D82] sm:h-4 sm:w-4" />
            <span>{memories.heading}</span>
            <Heart className="h-3.5 w-3.5 shrink-0 fill-romantic-pink text-romantic-pink drop-shadow-[0_0_10px_#FF3D82] sm:h-4 sm:w-4" />
          </h2>
          <p className="mt-2.5 text-balance text-sm text-romantic-blush/80 sm:text-base">
            {memories.subtitle}
          </p>
        </motion.div>

        {/* Polaroid Gallery Grid */}
        <div className="grid w-full grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-7">
          {memories.items.map((item, idx) => (
            <motion.button
              key={item.id}
              type="button"
              onClick={() => openPhoto(idx)}
              initial={{ opacity: 0, y: 28, rotate: item.rotation * 1.4 }}
              animate={{ opacity: 1, y: 0, rotate: item.rotation }}
              whileHover={{
                scale: 1.05,
                rotate: 0,
                y: -10,
                zIndex: 20,
                transition: { type: 'spring', stiffness: 260, damping: 20 },
              }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.75, delay: 0.12 * idx, ease: [0.22, 1, 0.36, 1] }}
              className="group relative mx-auto flex w-full max-w-[18.5rem] flex-col focus:outline-none sm:max-w-none"
              aria-label={`Open photo: ${item.caption}`}
            >
              {/* Decorative heart sticker alternating top corners like Panel 3 */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute -top-3 z-20 flex h-8 w-8 items-center justify-center rounded-full border border-romantic-blush/55 bg-gradient-to-br from-[#ff7eb3] to-romantic-pink shadow-[0_0_18px_rgba(255,61,130,0.7)] transition-transform duration-300 group-hover:scale-110 ${
                  idx % 2 === 0 ? '-left-2 -rotate-12' : '-right-2 rotate-12'
                }`}
              >
                <Heart className="h-4 w-4 fill-white text-white" />
              </div>

              <div className="polaroid-frame relative flex w-full flex-col rounded-[3px] p-3 pb-6 transition-shadow duration-300 group-hover:shadow-[0_22px_54px_rgba(0,0,0,0.62),0_0_38px_rgba(255,61,130,0.38)]">
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[2px] bg-[#14050e]">
                  <img
                    src={item.src}
                    alt={item.alt}
                    loading="lazy"
                    className={`h-full w-full transition-transform duration-700 group-hover:scale-105 ${
                      item.aspect === 'portrait'
                        ? 'object-cover object-top'
                        : 'object-cover object-center'
                    }`}
                  />
                  {/* Subtle warm romantic tint overlay */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#2a0819]/40 via-transparent to-romantic-champagne/10 opacity-75 transition-opacity duration-300 group-hover:opacity-40"
                  />
                </div>

                <div className="mt-4 flex flex-col items-center px-1 text-center">
                  <span className="font-script text-2xl text-[#3b1227] transition-colors group-hover:text-[#a91650]">
                    {item.caption}
                  </span>
                  <div className="mt-1 flex items-center gap-1 opacity-70">
                    <Heart className="h-2.5 w-2.5 fill-romantic-pink text-romantic-pink" />
                    <span className="text-[10px] uppercase tracking-[0.18em] text-[#7a3656]">
                      Tap to view
                    </span>
                    <Heart className="h-2.5 w-2.5 fill-romantic-pink text-romantic-pink" />
                  </div>
                </div>
              </div>
            </motion.button>
          ))}
        </div>

        <p className="mt-8 max-w-md text-center text-[11px] leading-relaxed text-romantic-blush/55">
          {memories.disclaimerNote}
        </p>

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.55 }}
          className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:gap-4"
        >
          <button
            type="button"
            onClick={openSlideshow}
            className="btn-romantic w-full px-7 py-3.5 text-sm sm:w-auto sm:text-base"
          >
            <Play className="h-4 w-4 fill-white" />
            <span>{memories.slideshowButtonLabel}</span>
          </button>

          <button
            type="button"
            onClick={onContinue}
            className="btn-romantic-ghost w-full px-7 py-3.5 text-sm sm:w-auto sm:text-base"
          >
            <span>Watch Our Story</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </motion.div>
      </div>

      <MemoryLightbox
        items={memories.items}
        activeIndex={activeIndex}
        slideshowMode={slideshowMode}
        onClose={() => setActiveIndex(null)}
        onSelectIndex={(idx) => setActiveIndex(idx)}
      />
    </section>
  );
};
