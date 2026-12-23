import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Heart, Pause, Play, X } from 'lucide-react';
import type { MemoryItem } from '../types/proposal';

interface MemoryLightboxProps {
  items: MemoryItem[];
  activeIndex: number | null;
  slideshowMode: boolean;
  onClose: () => void;
  onSelectIndex: (idx: number) => void;
}

export const MemoryLightbox: React.FC<MemoryLightboxProps> = ({
  items,
  activeIndex,
  slideshowMode,
  onClose,
  onSelectIndex,
}) => {
  const [isAutoPlaying, setIsAutoPlaying] = useState(slideshowMode);

  useEffect(() => {
    setIsAutoPlaying(slideshowMode);
  }, [slideshowMode, activeIndex === null]);

  useEffect(() => {
    if (activeIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onSelectIndex((activeIndex + 1) % items.length);
      if (e.key === 'ArrowLeft') onSelectIndex((activeIndex - 1 + items.length) % items.length);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activeIndex, items.length, onClose, onSelectIndex]);

  useEffect(() => {
    if (activeIndex === null || !isAutoPlaying) return;
    const timer = window.setInterval(() => {
      onSelectIndex((activeIndex + 1) % items.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [activeIndex, isAutoPlaying, items.length, onSelectIndex]);

  const current = activeIndex !== null ? items[activeIndex] : null;

  return (
    <AnimatePresence>
      {current && activeIndex !== null && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={current.caption}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-midnight/92 px-4 py-8 backdrop-blur-xl"
        >
          {/* Ambient rose halo behind photo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            <div className="h-[26rem] w-[26rem] rounded-full bg-romantic-pink/22 blur-[110px]" />
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close memory viewer"
            className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-romantic-rose/30 bg-burgundy/80 text-romantic-cream transition hover:border-romantic-pink hover:bg-romantic-pink/25 sm:right-6 sm:top-6"
          >
            <X className="h-5 w-5" />
          </button>

          <div
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 flex w-full max-w-4xl flex-col items-center gap-5"
          >
            <div className="relative flex w-full items-center justify-center">
              <button
                type="button"
                onClick={() => onSelectIndex((activeIndex - 1 + items.length) % items.length)}
                aria-label="Previous memory"
                className="absolute left-0 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-romantic-rose/30 bg-burgundy/85 text-romantic-cream backdrop-blur-md transition hover:border-romantic-pink hover:bg-romantic-pink/25 sm:-left-4 sm:h-12 sm:w-12"
              >
                <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
              </button>

              <AnimatePresence mode="wait">
                <motion.figure
                  key={current.id}
                  initial={{ opacity: 0, scale: 0.94, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: -10 }}
                  transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className="polaroid-frame relative mx-11 flex max-w-2xl flex-col rounded-sm p-2.5 pb-6 shadow-glow-lg sm:mx-14 sm:p-4 sm:pb-9"
                >
                  <div className="relative overflow-hidden rounded-[2px] bg-midnight">
                    <motion.img
                      src={current.src}
                      alt={current.alt}
                      initial={isAutoPlaying ? { scale: 1.0 } : { scale: 1 }}
                      animate={isAutoPlaying ? { scale: 1.07 } : { scale: 1 }}
                      transition={{ duration: 4.2, ease: 'linear' }}
                      className={`max-h-[60vh] w-auto object-contain ${
                        current.aspect === 'portrait' ? 'mx-auto max-h-[62vh]' : 'w-full'
                      }`}
                    />
                  </div>
                  <figcaption className="mt-4 flex flex-col items-center text-center">
                    <div className="flex items-center gap-2">
                      <Heart className="h-3.5 w-3.5 fill-romantic-pink text-romantic-pink" />
                      <span className="font-script text-2xl text-[#3c1228] sm:text-3xl">
                        {current.caption}
                      </span>
                      <Heart className="h-3.5 w-3.5 fill-romantic-pink text-romantic-pink" />
                    </div>
                  </figcaption>
                </motion.figure>
              </AnimatePresence>

              <button
                type="button"
                onClick={() => onSelectIndex((activeIndex + 1) % items.length)}
                aria-label="Next memory"
                className="absolute right-0 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-romantic-rose/30 bg-burgundy/85 text-romantic-cream backdrop-blur-md transition hover:border-romantic-pink hover:bg-romantic-pink/25 sm:-right-4 sm:h-12 sm:w-12"
              >
                <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
              </button>
            </div>

            {/* Slideshow controls */}
            <div className="flex max-w-full flex-wrap items-center justify-center gap-2.5 rounded-full border border-romantic-rose/25 bg-burgundy-deep/80 px-3.5 py-2 backdrop-blur-xl sm:gap-3 sm:px-4">
              <button
                type="button"
                onClick={() => setIsAutoPlaying((prev) => !prev)}
                className="flex items-center gap-1.5 text-xs font-medium text-romantic-blush transition hover:text-white"
              >
                {isAutoPlaying ? (
                  <>
                    <Pause className="h-3.5 w-3.5 text-romantic-pink" />
                    <span>Pause Slideshow</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 text-romantic-pink" />
                    <span>Auto Play</span>
                  </>
                )}
              </button>
              <span className="h-3 w-px bg-romantic-rose/25" />
              <div className="flex items-center gap-1.5">
                {items.map((item, i) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-label={`View memory ${i + 1}`}
                    onClick={() => onSelectIndex(i)}
                    className={`h-2 rounded-full transition-all ${
                      i === activeIndex
                        ? 'w-6 bg-romantic-pink shadow-[0_0_10px_#FF3D82]'
                        : 'w-2 bg-romantic-rose/35 hover:bg-romantic-rose/70'
                    }`}
                  />
                ))}
              </div>
              <span className="text-[11px] text-romantic-champagne/80">
                {activeIndex + 1} / {items.length}
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
