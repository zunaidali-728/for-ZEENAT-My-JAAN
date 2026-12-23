import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Heart, MailOpen, Sparkles } from 'lucide-react';
import { proposalConfig } from '../config/proposalConfig';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { BokehHeartsLayer, NeonOutlineHeart } from './BokehHeartsLayer';

interface LetterSectionProps {
  onContinue: () => void;
  onBurst?: (origin: { x: number; y: number }) => void;
}

/** Delicate luminous rose feather quill matching UI Reference Panel 5 */
const GlowingFeather: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 120 120"
    aria-hidden="true"
    className={`pointer-events-none select-none overflow-visible ${className}`}
    style={{ filter: 'drop-shadow(0 0 14px rgba(255,95,160,0.58))' }}
  >
    <defs>
      <linearGradient id="featherGlow" x1="0%" y1="100%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#FF3D82" stopOpacity="0.9" />
        <stop offset="55%" stopColor="#FF9AC2" stopOpacity="0.85" />
        <stop offset="100%" stopColor="#FFF0F6" stopOpacity="0.95" />
      </linearGradient>
    </defs>
    <path
      d="M18 106 C38 78 62 42 104 16 C96 42 78 68 50 82 C38 88 28 96 18 106 Z"
      fill="rgba(255,61,130,0.16)"
      stroke="url(#featherGlow)"
      strokeWidth="1.8"
    />
    <path
      d="M12 110 C42 76 74 44 104 16"
      fill="none"
      stroke="url(#featherGlow)"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
    <path d="M46 72 L38 56 M58 60 L50 44 M72 48 L64 34 M84 36 L78 25" stroke="rgba(255,194,217,0.55)" strokeWidth="1.2" strokeLinecap="round" />
    <path d="M56 78 L72 74 M68 64 L84 60 M80 50 L93 48" stroke="rgba(255,194,217,0.42)" strokeWidth="1.2" strokeLinecap="round" />
  </svg>
);

export const LetterSection: React.FC<LetterSectionProps> = ({ onContinue, onBurst }) => {
  const { letter } = proposalConfig;
  const reducedMotion = usePrefersReducedMotion();

  const [stage, setStage] = useState<'closed' | 'opening' | 'open'>('closed');
  const [charCount, setCharCount] = useState(0);

  const fullText = useMemo(() => letter.paragraphs.join('\n\n'), [letter.paragraphs]);

  const handleOpenEnvelope = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (stage !== 'closed') return;
    const rect = e.currentTarget.getBoundingClientRect();
    onBurst?.({
      x: (rect.left + rect.width / 2) / window.innerWidth,
      y: (rect.top + rect.height / 2) / window.innerHeight,
    });
    setStage('opening');
    window.setTimeout(() => {
      setStage('open');
      if (reducedMotion) {
        setCharCount(fullText.length);
      }
    }, 820);
  };

  useEffect(() => {
    if (stage !== 'open' || reducedMotion) return;
    if (charCount >= fullText.length) return;

    const timer = window.setTimeout(() => {
      setCharCount((prev) => Math.min(fullText.length, prev + 2));
    }, 24);
    return () => window.clearTimeout(timer);
  }, [stage, charCount, fullText.length, reducedMotion]);

  const visibleText = fullText.slice(0, charCount);
  const visibleParagraphs = visibleText.split('\n\n');
  const typingDone = charCount >= fullText.length;

  return (
    <section
      aria-label="A Letter From My Heart"
      className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-x-clip px-4 pb-20 pt-16 sm:px-8 sm:pb-24 sm:pt-20"
    >
      <BokehHeartsLayer variant="subtle" />

      <div className="relative z-10 flex w-full max-w-2xl flex-col items-center">
        {/* Heading flanked by tiny hearts matching Panel 5 */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85 }}
          className="mb-5 text-center sm:mb-8"
        >
          <span className="mb-3 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.22em] text-romantic-champagne/80">
            <Sparkles className="h-3 w-3" />
            <span>{letter.eyebrow}</span>
          </span>
          <h2 className="flex flex-wrap items-center justify-center gap-2.5 text-balance font-serif text-[1.9rem] font-normal leading-tight tracking-wide text-glow-white min-[390px]:text-3xl sm:gap-3 sm:text-5xl">
            <Heart className="h-3.5 w-3.5 shrink-0 fill-romantic-pink text-romantic-pink drop-shadow-[0_0_10px_#FF3D82] sm:h-4 sm:w-4" />
            <span>{letter.heading}</span>
            <Heart className="h-3.5 w-3.5 shrink-0 fill-romantic-pink text-romantic-pink drop-shadow-[0_0_10px_#FF3D82] sm:h-4 sm:w-4" />
          </h2>
          <p className="mt-2 text-balance font-serif text-base italic text-romantic-blush/80 sm:text-lg">
            {letter.subtitle}
          </p>
        </motion.div>

        <AnimatePresence mode="wait">
          {stage !== 'open' ? (
            <motion.div
              key="envelope-stage"
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92, y: -24 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center"
            >
              <button
                type="button"
                onClick={handleOpenEnvelope}
                aria-label="Open sealed romantic letter"
                className="border-neon-pink group relative flex h-56 w-[min(90vw,23rem)] cursor-pointer items-center justify-center rounded-2xl bg-gradient-to-br from-[#350d24]/90 via-[#1f0615]/92 to-[#12030b]/95 shadow-glow-lg transition duration-500 hover:-translate-y-1.5 sm:h-64 sm:w-[27rem]"
                style={{ perspective: '1000px' }}
              >
                {/* Emerging inner parchment peek */}
                <motion.div
                  animate={stage === 'opening' ? { y: -74, opacity: 1 } : { y: 0, opacity: 0.86 }}
                  transition={{ duration: 0.72, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-x-5 bottom-4 top-6 flex flex-col items-center justify-center rounded-xl border border-romantic-champagne/30 bg-gradient-to-b from-[#fff5f8] to-[#f8dde7] p-4 shadow-md"
                >
                  <span className="font-script text-2xl text-[#5a1636]">{letter.salutation}</span>
                </motion.div>

                {/* Envelope front pocket */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl"
                >
                  <svg viewBox="0 0 400 240" className="h-full w-full" preserveAspectRatio="none">
                    <polygon
                      points="0,0 200,132 0,240"
                      fill="rgba(48,11,33,0.94)"
                      stroke="rgba(255,141,180,0.22)"
                      strokeWidth="1"
                    />
                    <polygon
                      points="400,0 200,132 400,240"
                      fill="rgba(42,9,29,0.94)"
                      stroke="rgba(255,141,180,0.22)"
                      strokeWidth="1"
                    />
                    <polygon
                      points="0,240 200,116 400,240"
                      fill="rgba(30,6,21,0.98)"
                      stroke="rgba(255,141,180,0.32)"
                      strokeWidth="1.2"
                    />
                  </svg>
                </div>

                {/* Animated top flap */}
                <motion.div
                  aria-hidden="true"
                  animate={stage === 'opening' ? { rotateX: -165 } : { rotateX: 0 }}
                  transition={{ duration: 0.65, ease: [0.34, 1.32, 0.64, 1] }}
                  style={{ transformOrigin: 'top center', transformStyle: 'preserve-3d' }}
                  className="pointer-events-none absolute inset-x-0 top-0 h-[58%] origin-top"
                >
                  <svg viewBox="0 0 400 140" className="h-full w-full" preserveAspectRatio="none">
                    <polygon
                      points="0,0 400,0 200,132"
                      fill="#42102c"
                      stroke="rgba(255,141,180,0.48)"
                      strokeWidth="1.4"
                    />
                  </svg>
                </motion.div>

                {/* Glowing wax heart seal */}
                <motion.div
                  animate={
                    stage === 'opening'
                      ? { scale: 0, opacity: 0 }
                      : { scale: [1, 1.07, 1], opacity: 1 }
                  }
                  transition={
                    stage === 'opening'
                      ? { duration: 0.28 }
                      : { duration: 2.8, repeat: Infinity, ease: 'easeInOut' }
                  }
                  className="relative z-20 flex h-14 w-14 items-center justify-center rounded-full border border-romantic-champagne/65 bg-gradient-to-br from-romantic-pink via-[#c9195f] to-[#7a0e3d] shadow-[0_0_28px_rgba(255,61,130,0.78)] transition-transform duration-300 group-hover:scale-110"
                >
                  <Heart className="h-6 w-6 fill-romantic-cream text-romantic-cream" />
                </motion.div>
              </button>

              <p className="mt-6 flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-romantic-blush/78">
                <MailOpen className="h-3.5 w-3.5 text-romantic-rose" />
                <span>{letter.envelopeLabel}</span>
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="letter-open-wrap"
              initial={{ opacity: 0, y: 36, scaleY: 0.88 }}
              animate={{ opacity: 1, y: 0, scaleY: 1 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full"
            >
              {/* Main neon-bordered letter card matching Panel 5 */}
              <article className="border-neon-pink relative w-full rounded-[1.8rem] bg-[#14050e]/82 px-5 py-6 backdrop-blur-xl sm:px-11 sm:py-9">
                {/* Decorative corner neon-outline hearts */}
                <NeonOutlineHeart
                  size={24}
                  strokeWidth={3.6}
                  className="pointer-events-none absolute left-3.5 top-3.5 opacity-55 sm:left-7 sm:top-7 sm:scale-125"
                />
                <NeonOutlineHeart
                  size={22}
                  strokeWidth={3.6}
                  className="pointer-events-none absolute right-3.5 top-4 opacity-50 sm:right-7 sm:top-8 sm:scale-125"
                />

                <div className="px-6 text-center sm:px-8">
                  <h3 className="text-balance font-script text-[2.3rem] leading-[1.2] text-neon-pink sm:text-5xl">
                    {letter.salutation}
                  </h3>
                </div>

                <div className="mt-4 min-h-[7rem] space-y-3.5 text-center font-serif text-[0.98rem] italic leading-[1.68] text-romantic-cream/92 sm:mt-6 sm:space-y-4 sm:text-[1.16rem] sm:leading-[1.8]">
                  {visibleParagraphs.map((para, idx) => (
                    <p key={idx} className="whitespace-pre-wrap">
                      {para}
                      {!typingDone && idx === visibleParagraphs.length - 1 && (
                        <span
                          aria-hidden="true"
                          className="ml-0.5 inline-block h-5 w-[2px] animate-pulse bg-romantic-pink align-middle"
                        />
                      )}
                    </p>
                  ))}
                </div>

                <AnimatePresence>
                  {typingDone ? (
                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.7 }}
                      className="mt-8 flex flex-col items-center text-center"
                    >
                      <p className="font-serif text-base italic text-romantic-blush/85">
                        {letter.closing}
                      </p>
                      <p className="mt-1 font-script text-3xl text-neon-pink sm:text-4xl">
                        {letter.signature}
                      </p>
                    </motion.div>
                  ) : (
                    <div className="mt-7 flex justify-center">
                      <button
                        type="button"
                        onClick={() => setCharCount(fullText.length)}
                        className="text-xs text-romantic-rose/80 underline decoration-romantic-rose/35 underline-offset-4 transition hover:text-romantic-cream"
                      >
                        Show full letter
                      </button>
                    </div>
                  )}
                </AnimatePresence>

                <div className="mt-5 flex justify-center sm:mt-7">
                  <button
                    type="button"
                    onClick={onContinue}
                    className="btn-romantic px-8 py-3.5 text-sm sm:text-base"
                  >
                    <span>One Last Question</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </article>

              {/* Decorative translucent glowing envelope overlapping bottom-left (Panel 5) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-8 -left-4 hidden -rotate-6 sm:block sm:w-36"
                style={{ filter: 'drop-shadow(0 12px 24px rgba(0,0,0,0.6)) drop-shadow(0 0 18px rgba(255,61,130,0.45))' }}
              >
                <svg viewBox="0 0 160 105" className="h-auto w-full">
                  <rect
                    x="3"
                    y="3"
                    width="154"
                    height="99"
                    rx="10"
                    fill="rgba(56,12,36,0.88)"
                    stroke="rgba(255,130,180,0.65)"
                    strokeWidth="2"
                  />
                  <path
                    d="M6 8 L80 60 L154 8"
                    fill="none"
                    stroke="rgba(255,160,200,0.62)"
                    strokeWidth="1.8"
                  />
                  <path
                    d="M6 98 L62 52 M154 98 L98 52"
                    fill="none"
                    stroke="rgba(255,120,175,0.34)"
                    strokeWidth="1.4"
                  />
                </svg>
              </div>

              {/* Luminous glowing feather resting across bottom-right (Panel 5) */}
              <GlowingFeather className="absolute -bottom-8 -right-4 hidden h-28 w-28 sm:block" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};
