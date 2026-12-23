import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Sparkles } from 'lucide-react';
import { proposalConfig } from '../config/proposalConfig';
import { HeartAnimation } from './HeartAnimation';
import { CelebrationSection } from './CelebrationSection';
import { GlossyHeartBalloon, NeonOutlineHeart } from './BokehHeartsLayer';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

interface ProposalSectionProps {
  onAccepted: () => void;
  onBurst: (origin: { x: number; y: number }) => void;
  onRevisitMemories: () => void;
}

interface GatherParticle {
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  size: number;
  color: string;
  phase: number;
}

const BALLOONS = [
  { left: '8%', delay: 0.2, duration: 15, size: 32 },
  { left: '19%', delay: 3.1, duration: 18, size: 24 },
  { left: '82%', delay: 1.4, duration: 16, size: 34 },
  { left: '91%', delay: 4.6, duration: 19, size: 22 },
  { left: '72%', delay: 7.2, duration: 17, size: 26 },
  { left: '29%', delay: 6.0, duration: 20, size: 22 },
];

export const ProposalSection: React.FC<ProposalSectionProps> = ({
  onAccepted,
  onBurst,
  onRevisitMemories,
}) => {
  const { proposal } = proposalConfig;
  const reducedMotion = usePrefersReducedMotion();
  const [answer, setAnswer] = useState<'pending' | 'thinking' | 'yes'>('pending');
  const [step, setStep] = useState<number>(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Staged cinematic reveal sequence
  useEffect(() => {
    if (reducedMotion) {
      setStep(3);
      return;
    }
    const t1 = window.setTimeout(() => setStep(1), 650);
    const t2 = window.setTimeout(() => setStep(2), 2100);
    const t3 = window.setTimeout(() => setStep(3), 3750);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [reducedMotion]);

  // Thousands of tiny pink particles gathering inward to outline a glowing heart!
  useEffect(() => {
    if (answer === 'yes' || reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = window.innerWidth;
    let h = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, w < 768 ? 1.5 : 2);
    let particles: GatherParticle[] = [];

    const seed = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, w < 768 ? 1.5 : 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cx = w * 0.5;
      const cy = h * 0.36;
      const heartScale = Math.min(w, h) * (w < 768 ? 0.017 : 0.016);
      const count = w < 768 ? 220 : 380;
      const colors = ['#FF3D82', '#FF8DB4', '#FFC2D9', '#FFF5F8', '#F5D09B'];

      particles = Array.from({ length: count }, (_, i) => {
        const a = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.08;
        const shell = 0.85 + Math.random() * 0.25;
        const hx = 16 * Math.pow(Math.sin(a), 3) * heartScale * shell;
        const hy =
          -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) *
          heartScale *
          shell;
        const outerAngle = Math.random() * Math.PI * 2;
        const outerRadius = Math.max(w, h) * (0.45 + Math.random() * 0.35);

        return {
          startX: cx + Math.cos(outerAngle) * outerRadius,
          startY: cy + Math.sin(outerAngle) * outerRadius,
          targetX: cx + hx,
          targetY: cy + hy,
          size: 1.5 + Math.random() * 2.4,
          color: colors[Math.floor(Math.random() * colors.length)],
          phase: Math.random() * Math.PI * 2,
        };
      });
    };

    seed();
    window.addEventListener('resize', seed);

    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      if (!document.hidden) {
        const elapsed = (now - start) / 1000;
        const gather = Math.min(1, elapsed / 2.6);
        const eased = 1 - Math.pow(1 - gather, 3);
        const pulse = 1 + Math.sin(elapsed * 2.2) * 0.03;

        const cx = w * 0.5;
        const cy = h * 0.36;

        ctx.clearRect(0, 0, w, h);

        for (const p of particles) {
          const tx = cx + (p.targetX - cx) * pulse;
          const ty = cy + (p.targetY - cy) * pulse;
          const x = p.startX + (tx - p.startX) * eased + Math.sin(elapsed * 1.4 + p.phase) * 3;
          const y = p.startY + (ty - p.startY) * eased + Math.cos(elapsed * 1.3 + p.phase) * 3;
          const alpha = 0.28 + 0.65 * eased * (0.75 + 0.25 * Math.sin(elapsed * 3.1 + p.phase));

          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 9;
          ctx.fillRect(x - p.size / 2, y - p.size / 2, p.size, p.size);
          ctx.restore();
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', seed);
    };
  }, [answer, reducedMotion]);

  const handleYes = () => {
    setAnswer('yes');
    onAccepted();
    onBurst({ x: 0.5, y: 0.45 });
  };

  if (answer === 'yes') {
    return (
      <CelebrationSection
        onReplayFireworks={() => onBurst({ x: 0.5, y: 0.42 })}
        onRevisitMemories={onRevisitMemories}
      />
    );
  }

  return (
    <section
      aria-label="The Proposal"
      className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-x-clip px-4 pb-20 pt-16 text-center sm:px-8 sm:pb-24 sm:pt-20"
    >
      {/* Gathering heart particle formation */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[1]"
      />

      {/* Soft cinematic backdrop bloom */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 38%, rgba(255,61,130,0.24) 0%, rgba(122,22,65,0.16) 36%, rgba(8,3,8,0.88) 76%)',
        }}
      />

      {/* Glossy 3D crimson heart balloon clusters framing left & right edges (Panel 6 reference) */}
      <motion.div
        aria-hidden="true"
        animate={reducedMotion ? undefined : { y: [0, -12, 0] }}
        transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none fixed left-1 top-[14%] z-[2] flex flex-col items-start gap-2 opacity-80 sm:left-2 sm:top-[22%] sm:opacity-100 md:left-6"
      >
        <GlossyHeartBalloon size={48} className="sm:hidden" />
        <GlossyHeartBalloon size={72} className="hidden sm:flex" />
        <GlossyHeartBalloon size={50} className="ml-8 -mt-10 hidden opacity-85 sm:flex" />
      </motion.div>

      <motion.div
        aria-hidden="true"
        animate={reducedMotion ? undefined : { y: [0, -15, 0] }}
        transition={{ duration: 7.4, repeat: Infinity, ease: 'easeInOut', delay: 1.2 }}
        className="pointer-events-none fixed right-1 top-[12%] z-[2] flex flex-col items-end gap-2 opacity-80 sm:right-2 sm:top-[18%] sm:opacity-100 md:right-6"
      >
        <GlossyHeartBalloon size={52} className="sm:hidden" />
        <GlossyHeartBalloon size={78} className="hidden sm:flex" />
        <GlossyHeartBalloon size={54} className="mr-10 -mt-12 hidden opacity-90 sm:flex" />
        <GlossyHeartBalloon size={40} className="mr-2 -mt-6 hidden opacity-75 sm:flex" />
      </motion.div>

      {/* Gently rising heart-shaped balloons */}
      {!reducedMotion &&
        BALLOONS.map((b, i) => (
          <motion.div
            key={i}
            aria-hidden="true"
            initial={{ y: '110vh', opacity: 0 }}
            animate={{ y: '-22vh', opacity: [0, 0.55, 0.55, 0], x: [0, 14, -12, 6] }}
            transition={{
              duration: b.duration,
              delay: b.delay,
              repeat: Infinity,
              ease: 'linear',
            }}
            style={{ left: b.left }}
            className="pointer-events-none fixed bottom-0 z-[2] flex flex-col items-center"
          >
            <Heart
              style={{ width: b.size, height: b.size }}
              className="fill-romantic-pink/65 text-romantic-blush/60 drop-shadow-[0_0_16px_rgba(255,61,130,0.55)]"
            />
            <span className="h-14 w-px bg-gradient-to-b from-romantic-rose/45 to-transparent" />
          </motion.div>
        ))}

      <div className="relative z-10 flex w-full max-w-3xl flex-col items-center">
        <motion.span
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-romantic-rose/25 bg-burgundy-deep/75 px-4 py-1 text-[11px] uppercase tracking-[0.22em] text-romantic-champagne/90 backdrop-blur-md"
        >
          <Sparkles className="h-3 w-3" />
          <span>{proposal.eyebrow}</span>
        </motion.span>

        {/* Central Glowing Heart (Relationship Proposal — no ring!) */}
        <motion.div
          initial={{ scale: 0.72, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          className="my-0 sm:my-2"
        >
          <HeartAnimation size="sm" intensity="radiant" withOrbit className="sm:hidden" />
          <HeartAnimation size="md" intensity="radiant" withOrbit className="hidden sm:flex" />
        </motion.div>

        <AnimatePresence mode="wait">
          {answer === 'thinking' ? (
            <motion.div
              key="thinking-panel"
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.6 }}
              className="glass-card-strong mt-4 flex w-full max-w-lg flex-col items-center rounded-[2rem] px-7 py-9 text-center sm:px-10"
            >
              <Heart className="h-7 w-7 fill-romantic-rose/70 text-romantic-blush" />
              <h3 className="mt-4 font-serif text-3xl font-light text-gradient-romantic">
                {proposal.thinkResponseTitle}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-romantic-cream/85 sm:text-base">
                {proposal.thinkResponseBody}
              </p>
              <button
                type="button"
                onClick={() => setAnswer('pending')}
                className="btn-romantic-ghost mt-7 px-7 py-3 text-sm"
              >
                <span>{proposal.returnToQuestionLabel}</span>
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="question-panel"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center"
            >
              {/* Prelude Line 1 */}
              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: step >= 1 ? 1 : 0, y: step >= 1 ? 0 : 14 }}
                transition={{ duration: 0.85 }}
                className="max-w-2xl text-balance font-serif text-xl font-light tracking-wide text-romantic-cream/90 min-[390px]:text-2xl sm:text-3xl"
              >
                {proposal.preludeLines[0]}
              </motion.p>

              {/* Prelude Line 2 */}
              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: step >= 2 ? 1 : 0, y: step >= 2 ? 0 : 14 }}
                transition={{ duration: 0.85 }}
                className="mt-2 max-w-2xl text-balance font-serif text-xl font-medium italic text-gradient-champagne min-[390px]:text-2xl sm:text-3xl"
              >
                {proposal.preludeLines[1]}
              </motion.p>

              {/* Main Relationship Proposal Question */}
              <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.94 }}
                animate={{
                  opacity: step >= 3 ? 1 : 0,
                  y: step >= 3 ? 0 : 20,
                  scale: step >= 3 ? 1 : 0.94,
                }}
                transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
                className="mt-4 flex w-full flex-col items-center sm:mt-7"
              >
                <h2 className="flex flex-wrap items-center justify-center gap-2.5 text-balance px-2 font-script text-[2.85rem] leading-[1.2] text-neon-pink min-[390px]:text-5xl sm:gap-3.5 sm:text-7xl md:text-[5rem]">
                  <span>{proposal.question.replace('♥', '').trim()}</span>
                  <NeonOutlineHeart size={42} className="shrink-0 translate-y-0.5 sm:scale-125" />
                </h2>

                <div className="mt-6 flex w-full max-w-md flex-col items-center justify-center gap-3 sm:mt-8 sm:flex-row sm:gap-4">
                  <button
                    type="button"
                    onClick={handleYes}
                    className="btn-romantic w-full px-10 py-4 text-base sm:w-auto sm:text-lg"
                  >
                    <span>{proposal.yesLabel}</span>
                  </button>

                  {/* Dignified, affectionate second option — never moves away or pressures */}
                  <button
                    type="button"
                    onClick={() => setAnswer('thinking')}
                    className="btn-romantic-ghost w-full px-8 py-4 text-sm sm:w-auto sm:text-base"
                  >
                    <span>{proposal.thinkLabel}</span>
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};
