import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Heart, RotateCcw, Sparkles } from 'lucide-react';
import { proposalConfig } from '../config/proposalConfig';
import { HeartAnimation } from './HeartAnimation';
import { GlossyHeartBalloon, NeonOutlineHeart } from './BokehHeartsLayer';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

interface CelebrationSectionProps {
  onReplayFireworks: () => void;
  onRevisitMemories: () => void;
}

interface FireworkSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  isHeart: boolean;
}

const FW_COLORS = ['#FF3D82', '#FF8DB4', '#FFC2D9', '#FFF5F8', '#F5D09B', '#FF5E9C'];

function drawHeart(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath();
  ctx.moveTo(0, r * 0.35);
  ctx.bezierCurveTo(r * 0.9, -r * 0.45, r * 1.4, r * 0.55, 0, r * 1.25);
  ctx.bezierCurveTo(-r * 1.4, r * 0.55, -r * 0.9, -r * 0.45, 0, r * 0.35);
  ctx.closePath();
}

export const CelebrationSection: React.FC<CelebrationSectionProps> = ({
  onReplayFireworks,
  onRevisitMemories,
}) => {
  const { proposal, herName } = proposalConfig;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = window.innerWidth;
    let h = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, w < 768 ? 1.5 : 2);
    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, w < 768 ? 1.5 : 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const sparks: FireworkSpark[] = [];

    const launchFirework = (cx?: number, cy?: number) => {
      const ox = cx ?? w * (0.14 + Math.random() * 0.72);
      const oy = cy ?? h * (0.14 + Math.random() * 0.42);
      const count = w < 768 ? 42 : 68;
      const baseColor = FW_COLORS[Math.floor(Math.random() * FW_COLORS.length)];
      const useHeartPattern = Math.random() < 0.45;

      for (let i = 0; i < count; i += 1) {
        let vx = 0;
        let vy = 0;
        if (useHeartPattern) {
          // Heart parametric burst!
          const a = (i / count) * Math.PI * 2;
          const hx = 16 * Math.pow(Math.sin(a), 3);
          const hy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
          const scale = 6.2 + Math.random() * 2.2;
          vx = hx * scale;
          vy = hy * scale;
        } else {
          const angle = Math.random() * Math.PI * 2;
          const speed = 60 + Math.random() * 220;
          vx = Math.cos(angle) * speed;
          vy = Math.sin(angle) * speed;
        }

        sparks.push({
          x: ox,
          y: oy,
          vx,
          vy,
          alpha: 1,
          life: 0,
          maxLife: 1.5 + Math.random() * 1.1,
          size: 2.2 + Math.random() * 3.4,
          color: Math.random() < 0.65 ? baseColor : FW_COLORS[Math.floor(Math.random() * FW_COLORS.length)],
          isHeart: Math.random() < 0.16,
        });
      }
    };

    // Grand opening salvo
    launchFirework(w * 0.5, h * 0.34);
    window.setTimeout(() => launchFirework(w * 0.28, h * 0.28), 320);
    window.setTimeout(() => launchFirework(w * 0.72, h * 0.26), 620);

    let rafId = 0;
    let lastNow = performance.now();
    let nextLaunch = performance.now() + 1450;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;

      if (!document.hidden) {
        ctx.clearRect(0, 0, w, h);

        if (now >= nextLaunch) {
          launchFirework();
          nextLaunch = now + 1150 + Math.random() * 1100;
        }

        for (let i = sparks.length - 1; i >= 0; i -= 1) {
          const s = sparks[i];
          s.life += dt;
          if (s.life >= s.maxLife) {
            sparks.splice(i, 1);
            continue;
          }
          s.vx *= Math.pow(0.32, dt);
          s.vy = s.vy * Math.pow(0.34, dt) + 58 * dt;
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          const p = s.life / s.maxLife;
          s.alpha = Math.max(0, 1 - Math.pow(p, 1.45));

          ctx.save();
          ctx.globalAlpha = s.alpha;
          ctx.translate(s.x, s.y);
          ctx.fillStyle = s.color;
          ctx.shadowColor = s.color;
          ctx.shadowBlur = 12;
          if (s.isHeart) {
            drawHeart(ctx, s.size * 1.45);
            ctx.fill();
          } else {
            ctx.fillRect(-s.size / 2, -s.size / 2, s.size, s.size);
          }
          ctx.restore();
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [reducedMotion]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.9 }}
      className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-x-clip px-4 pb-20 pt-16 text-center sm:px-8 sm:pb-24 sm:pt-20"
    >
      {/* Radiant pink screen glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(255,61,130,0.34) 0%, rgba(168,20,82,0.22) 38%, rgba(25,7,17,0.92) 78%, #080308 100%)',
        }}
      />

      {/* Glossy 3D crimson heart balloon clusters framing the celebration (Panel 6 reference) */}
      <motion.div
        aria-hidden="true"
        animate={reducedMotion ? undefined : { y: [0, -14, 0] }}
        transition={{ duration: 6.2, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none fixed left-1 top-[14%] z-[3] flex flex-col items-start opacity-85 sm:left-2 sm:top-[22%] sm:opacity-100 md:left-7"
      >
        <GlossyHeartBalloon size={54} className="sm:hidden" />
        <GlossyHeartBalloon size={82} className="hidden sm:flex" />
        <GlossyHeartBalloon size={56} className="ml-10 -mt-12 hidden opacity-90 sm:flex" />
      </motion.div>

      <motion.div
        aria-hidden="true"
        animate={reducedMotion ? undefined : { y: [0, -16, 0] }}
        transition={{ duration: 7.0, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
        className="pointer-events-none fixed right-1 top-[12%] z-[3] flex flex-col items-end opacity-85 sm:right-2 sm:top-[16%] sm:opacity-100 md:right-7"
      >
        <GlossyHeartBalloon size={58} className="sm:hidden" />
        <GlossyHeartBalloon size={88} className="hidden sm:flex" />
        <GlossyHeartBalloon size={60} className="mr-12 -mt-14 hidden opacity-90 sm:flex" />
        <GlossyHeartBalloon size={44} className="mr-3 -mt-6 hidden opacity-80 sm:flex" />
      </motion.div>

      {/* Fireworks Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[2]"
      />

      <div className="relative z-10 flex w-full max-w-3xl flex-col items-center">
        <motion.div
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.95, type: 'spring', stiffness: 120, damping: 14 }}
        >
          <HeartAnimation size="sm" intensity="finale" withOrbit className="sm:hidden" />
          <HeartAnimation size="md" intensity="finale" withOrbit className="hidden sm:flex" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.35 }}
          className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-romantic-champagne/40 bg-romantic-pink/20 px-4 py-1.5 text-[11px] uppercase tracking-[0.22em] text-romantic-champagne backdrop-blur-md"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>She Said Yes · For {herName}</span>
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.0, delay: 0.55 }}
          className="mt-6 flex max-w-[22rem] flex-wrap items-center justify-center gap-2.5 text-balance font-serif text-[1.95rem] font-light leading-tight tracking-wide text-glow-white min-[390px]:text-4xl sm:max-w-2xl sm:gap-3 sm:text-6xl md:max-w-3xl"
        >
          <span>{proposal.celebrationTitle.replace('♥', '').trim()}</span>
          <NeonOutlineHeart size={36} className="shrink-0 translate-y-0.5 sm:scale-125" />
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.95, delay: 0.85 }}
          className="mt-5 max-w-xl text-balance px-2 font-script text-[2rem] leading-[1.24] text-neon-pink min-[390px]:text-3xl sm:text-5xl"
        >
          {proposal.celebrationSubtitle}
        </motion.p>

        <motion.div
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 0.8, delay: 1.05 }}
          className="my-5 h-px w-32 bg-gradient-to-r from-transparent via-romantic-champagne/80 to-transparent sm:my-7"
        />

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, delay: 1.2 }}
          className="flex flex-wrap items-center justify-center gap-2 text-balance font-serif text-lg italic text-romantic-cream/90 sm:text-2xl"
        >
          <Heart className="h-4 w-4 shrink-0 fill-romantic-pink text-romantic-pink" />
          <span>{proposal.celebrationFooter}</span>
          <Heart className="h-4 w-4 shrink-0 fill-romantic-pink text-romantic-pink" />
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.45 }}
          className="mt-6 flex w-full max-w-md flex-col items-center justify-center gap-3 sm:mt-9 sm:flex-row sm:gap-4"
        >
          <button
            type="button"
            onClick={onReplayFireworks}
            className="btn-romantic w-full px-7 py-3 text-sm sm:w-auto"
          >
            <Sparkles className="h-4 w-4" />
            <span>Burst More Hearts ♥</span>
          </button>

          <button
            type="button"
            onClick={onRevisitMemories}
            className="btn-romantic-ghost w-full px-7 py-3 text-sm sm:w-auto"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Revisit Our Moments</span>
          </button>
        </motion.div>
      </div>
    </motion.div>
  );
};
