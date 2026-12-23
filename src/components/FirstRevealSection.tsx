import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { proposalConfig } from '../config/proposalConfig';
import { NeonOutlineHeart } from './BokehHeartsLayer';

interface FirstRevealSectionProps {
  onContinue: (origin: { x: number; y: number }) => void;
}

export const FirstRevealSection: React.FC<FirstRevealSectionProps> = ({ onContinue }) => {
  const { reveal, herName } = proposalConfig;
  const [morphing, setMorphing] = useState(false);

  const handleContinue = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (morphing) return;
    setMorphing(true);
    const rect = e.currentTarget.getBoundingClientRect();
    const ox = (rect.left + rect.width / 2) / window.innerWidth;
    const oy = (rect.top + rect.height / 2) / window.innerHeight;
    window.setTimeout(() => {
      onContinue({ x: ox, y: oy });
    }, 340);
  };

  return (
    <section
      aria-label="The First Revelation"
      className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-x-clip px-5 pb-20 pt-16 text-center sm:px-8 sm:pb-24 sm:pt-20"
    >
      {/* Subtle deep velvet radiance matching Panel 2 */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(circle at 50% 44%, rgba(168, 22, 78, 0.24) 0%, rgba(20, 5, 13, 0.65) 48%, #080308 86%)',
        }}
      />

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.9 }}
        className="relative z-10 flex w-full max-w-3xl flex-col items-center"
      >
        <motion.span
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="mb-5 text-[11px] uppercase tracking-[0.26em] text-romantic-champagne/80"
        >
          {reveal.eyebrow}
        </motion.span>

        {/* Three-tier stacked neon typography matching UI Reference Panel 2 */}
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.95, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col items-center text-balance leading-tight"
        >
          <span className="font-serif text-3xl font-light italic tracking-wide text-glow-white min-[390px]:text-4xl sm:text-6xl">
            I Have Something
          </span>
          <span className="px-2 font-script text-[3.15rem] leading-[1.16] text-neon-pink min-[390px]:text-6xl sm:text-8xl md:text-[6.2rem]">
            to Tell You...
          </span>
          <span className="mt-1 flex flex-wrap items-center justify-center gap-2.5 font-serif text-3xl font-normal italic tracking-wide text-glow-white min-[390px]:text-4xl sm:gap-3 sm:text-6xl">
            <span>{herName}</span>
            <NeonOutlineHeart size={42} className="shrink-0 translate-y-0.5 sm:scale-125" />
          </span>
        </motion.h2>

        {/* Balanced romantic line with tiny flanking hearts */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.55 }}
          className="my-4 flex max-w-lg items-center justify-center gap-3 text-center sm:my-6"
        >
          <Heart className="h-2.5 w-2.5 shrink-0 fill-romantic-pink text-romantic-pink" />
          <span className="text-balance font-serif text-base italic tracking-wide text-romantic-blush/90 sm:text-lg">
            {reveal.scriptLine}
          </span>
          <Heart className="h-2.5 w-2.5 shrink-0 fill-romantic-pink text-romantic-pink" />
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.7 }}
          className="max-w-xl text-balance text-sm leading-relaxed text-romantic-cream/82 sm:text-base sm:leading-8"
        >
          {reveal.bodyParagraph}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.9 }}
          className="mt-7 flex h-14 items-center justify-center sm:mt-10 sm:h-16"
        >
          <motion.button
            type="button"
            onClick={handleContinue}
            animate={
              morphing
                ? { scale: [1, 0.88, 1.35], borderRadius: '9999px', paddingLeft: '1rem', paddingRight: '1rem' }
                : { scale: 1 }
            }
            transition={{ duration: 0.34, ease: 'easeInOut' }}
            className="btn-romantic px-9 py-3.5 text-sm sm:text-base"
          >
            {morphing ? (
              <Heart className="h-6 w-6 fill-white text-white drop-shadow-[0_0_20px_rgba(255,255,255,0.95)]" />
            ) : (
              <span>{reveal.buttonLabel}</span>
            )}
          </motion.button>
        </motion.div>
      </motion.div>
    </section>
  );
};
