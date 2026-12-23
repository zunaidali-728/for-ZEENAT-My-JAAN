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
      className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-x-clip px-4 pb-20 pt-16 sm:px-8 sm:pb-24 sm:pt-20"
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
          className="mb-5 max-w-2xl text-center sm:mb-9"
        >
          <span className="mb-2 inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.22em] text-romantic-champagne/80 sm:mb-3 sm:text-[11px]">
            <Sparkles className="h-3 w-3" />
            <span>{memories.eyebrow}</span>
          </span>
          <h2 className="flex flex-wrap items-center justify-center gap-2 text-balance font-serif text-[1.6rem] font-normal leading-tight tracking-wide text-glow-white min-[390px]:text-[1.85rem] sm:gap-3 sm:text-5xl">
            <Heart className="h-3 w-3 shrink-0 fill-romantic-pink text-romantic-pink drop-shadow-[0_0_10px_#FF3D82] sm:h-4 sm:w-4" />
            <span>{memories.heading}</span>
            <Heart className="h-3 w-3 shrink-0 fill-romantic-pink text-romantic-pink drop-shadow-[0_0_10px_#FF3D82] sm:h-4 sm:w-4" />
          </h2>
          <p className="mt-1.5 text-balance text-xs text-romantic-blush/80 sm:mt-2.5 sm:text-base">
            {memories.subtitle}
          </p>
        </motion.div>

        {/* Compact 2x2 Polaroid Gallery on mobile -> 4-up row on desktop */}
        <div className="grid w-full grid-cols-2 gap-3.5 sm:gap-6 lg:grid-cols-4 lg:gap-7">
          {memories.items.map((item, idx) => (
            <motion.button
              key={item.id}
              type="button"
              onClick={() => openPhoto(idx)}
              initial={{ opacity: 0, y: 20, rotate: item.rotation * 1.15 }}
              animate={{ opacity: 1, y: 0, rotate: item.rotation * 0.75 }}
              whileHover={{
                scale: 1.05,
                rotate: 0,
                y: -8,
                zIndex: 20,
                transition: { type: 'spring', stiffness: 260, damping: 20 },
              }}
              whileTap={{ scale: 0.97 }}
              transition={{ duration: 0.65, delay: 0.08 * idx, ease: [0.22, 1, 0.36, 1] }}
              className="group relative mx-auto flex w-full max-w-[14rem] flex-col focus:outline-none sm:max-w-none"
              aria-label={`Open photo: ${item.caption}`}
            >
              {/* Decorative heart sticker alternating top corners like Panel 3 */}
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute -top-2 z-20 flex h-6 w-6 items-center justify-center rounded-full border border-romantic-blush/55 bg-gradient-to-br from-[#ff7eb3] to-romantic-pink shadow-[0_0_14px_rgba(255,61,130,0.7)] transition-transform duration-300 group-hover:scale-110 sm:-top-3 sm:h-8 sm:w-8 ${
                  idx % 2 === 0 ? '-left-1.5 -rotate-12 sm:-left-2' : '-right-1.5 rotate-12 sm:-right-2'
                }`}
              >
                <Heart className="h-3 w-3 fill-white text-white sm:h-4 sm:w-4" />
              </div>

              <div className="polaroid-frame relative flex w-full flex-col rounded-[3px] p-1.5 pb-3 transition-shadow duration-300 group-hover:shadow-[0_22px_54px_rgba(0,0,0,0.62),0_0_38px_rgba(255,61,130,0.38)] sm:p-3 sm:pb-6">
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

                <div className="mt-2 flex flex-col items-center px-0.5 text-center sm:mt-4 sm:px-1">
                  <span className="truncate max-w-full font-script text-lg leading-tight text-[#3b1227] transition-colors group-hover:text-[#a91650] sm:text-2xl">
                    {item.caption}
                  </span>
                  <div className="mt-0.5 hidden items-center gap-1 opacity-70 sm:mt-1 sm:flex">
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

        <p className="mt-4 max-w-md text-center text-[10.5px] leading-relaxed text-romantic-blush/55 sm:mt-6 sm:text-[11px]">
          {memories.disclaimerNote}
        </p>

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.45 }}
          className="mt-4 flex w-full max-w-md flex-col items-center justify-center gap-2.5 sm:mt-6 sm:max-w-none sm:flex-row sm:gap-4"
        >
          <button
            type="button"
            onClick={openSlideshow}
            className="btn-romantic w-full px-6 py-2.5 text-xs sm:w-auto sm:px-7 sm:py-3.5 sm:text-base"
          >
            <Play className="h-3.5 w-3.5 fill-white sm:h-4 sm:w-4" />
            <span>{memories.slideshowButtonLabel}</span>
          </button>

          <button
            type="button"
            onClick={onContinue}
            className="btn-romantic-ghost w-full px-6 py-2.5 text-xs sm:w-auto sm:px-7 sm:py-3.5 sm:text-base"
          >
            <span>Watch Our Story</span>
            <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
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
