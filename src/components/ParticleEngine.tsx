import React, { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

export type ParticleMode = 'entrance' | 'ambient' | 'romantic' | 'celebration';

interface ParticleEngineProps {
  mode: ParticleMode;
  burstKey?: number;
  burstOrigin?: { x: number; y: number } | null;
  className?: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  baseAlpha: number;
  life: number;
  maxLife: number;
  rotation: number;
  vr: number;
  color: string;
  shape: 'pixel' | 'dot' | 'heart' | 'spark';
  swayPhase: number;
  swayAmp: number;
  twinkleSpeed: number;
  trail: Array<{ x: number; y: number }>;
  isBurst: boolean;
}

const PALETTE = [
  '#FF3D82', // romantic pink
  '#FF8DB4', // soft rose
  '#FFC2D9', // blush pink
  '#FFF5F8', // warm white
  '#F5D09B', // champagne gold
  '#FF5A96', // luminous magenta-rose
];

function pickColor(): string {
  const r = Math.random();
  if (r < 0.34) return PALETTE[0];
  if (r < 0.62) return PALETTE[1];
  if (r < 0.78) return PALETTE[2];
  if (r < 0.89) return PALETTE[3];
  if (r < 0.96) return PALETTE[4];
  return PALETTE[5];
}

function drawHeartPath(ctx: CanvasRenderingContext2D, size: number) {
  const s = size * 0.55;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.38);
  ctx.bezierCurveTo(s * 0.95, -s * 0.48, s * 1.45, s * 0.62, 0, s * 1.38);
  ctx.bezierCurveTo(-s * 1.45, s * 0.62, -s * 0.95, -s * 0.48, 0, s * 0.38);
  ctx.closePath();
}

export const ParticleEngine: React.FC<ParticleEngineProps> = ({
  mode,
  burstKey = 0,
  burstOrigin = null,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const modeRef = useRef<ParticleMode>(mode);
  const reducedMotion = usePrefersReducedMotion();
  const spawnBurstRef = useRef<((ox: number, oy: number, count: number) => void) | null>(null);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    if (burstKey <= 0 || reducedMotion) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const ox = burstOrigin ? burstOrigin.x * w : w * 0.5;
    const oy = burstOrigin ? burstOrigin.y * h : h * 0.48;
    spawnBurstRef.current?.(ox, oy, mode === 'celebration' ? 110 : 72);
  }, [burstKey, burstOrigin, mode, reducedMotion]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, width < 768 ? 1.5 : 2);
    let rafId = 0;
    let lastTime = performance.now();
    let hidden = document.hidden;
    let nextMicroBurst = performance.now() + 2600 + Math.random() * 2800;

    const particles: Particle[] = [];

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, width < 768 ? 1.5 : 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const getTargetCount = () => {
      const mobile = width < 768;
      switch (modeRef.current) {
        case 'celebration':
          return mobile ? 95 : 170;
        case 'romantic':
          return mobile ? 68 : 118;
        case 'entrance':
          return mobile ? 55 : 92;
        default:
          return mobile ? 48 : 84;
      }
    };

    const createAmbientParticle = (scatterY = true): Particle => {
      const shapeRoll = Math.random();
      const shape: Particle['shape'] =
        shapeRoll < 0.36
          ? 'pixel'
          : shapeRoll < 0.64
          ? 'dot'
          : shapeRoll < 0.85
          ? 'heart'
          : 'spark';
      const baseAlpha = 0.22 + Math.random() * 0.56;
      const size =
        shape === 'heart'
          ? 5 + Math.random() * 10
          : shape === 'pixel'
          ? 2 + Math.random() * 4.2
          : 1.4 + Math.random() * 3.4;

      return {
        x: Math.random() * width,
        y: scatterY ? Math.random() * height : height + 18 + Math.random() * 40,
        vx: (Math.random() - 0.5) * 14,
        vy: -(8 + Math.random() * (modeRef.current === 'celebration' ? 42 : 22)),
        size,
        alpha: baseAlpha * Math.random(),
        baseAlpha,
        life: 0,
        maxLife: 8 + Math.random() * 14,
        rotation: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 1.1,
        color: pickColor(),
        shape,
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: 6 + Math.random() * 18,
        twinkleSpeed: 0.9 + Math.random() * 2.4,
        trail: [],
        isBurst: false,
      };
    };

    const spawnBurst = (ox: number, oy: number, count: number) => {
      const cap = width < 768 ? 160 : 320;
      for (let i = 0; i < count; i += 1) {
        if (particles.length > cap) break;
        const angle = Math.random() * Math.PI * 2;
        const speed = 45 + Math.pow(Math.random(), 0.72) * 260;
        const shapeRoll = Math.random();
        const shape: Particle['shape'] =
          shapeRoll < 0.48
            ? 'pixel'
            : shapeRoll < 0.74
            ? 'heart'
            : shapeRoll < 0.9
            ? 'spark'
            : 'dot';
        particles.push({
          x: ox + (Math.random() - 0.5) * 14,
          y: oy + (Math.random() - 0.5) * 14,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 25,
          size: shape === 'heart' ? 5 + Math.random() * 9 : 2.2 + Math.random() * 4.4,
          alpha: 0.95,
          baseAlpha: 0.92,
          life: 0,
          maxLife: 1.4 + Math.random() * 2.1,
          rotation: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 4.2,
          color: pickColor(),
          shape,
          swayPhase: Math.random() * Math.PI * 2,
          swayAmp: 0,
          twinkleSpeed: 2.5 + Math.random() * 3,
          trail: [],
          isBurst: true,
        });
      }
    };

    spawnBurstRef.current = spawnBurst;
    resize();

    // Seed initial particles
    const initial = getTargetCount();
    for (let i = 0; i < initial; i += 1) {
      particles.push(createAmbientParticle(true));
    }

    const renderStaticFrame = () => {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        ctx.save();
        ctx.globalAlpha = p.baseAlpha * 0.45;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        if (p.shape === 'heart') {
          drawHeartPath(ctx, p.size);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        }
        ctx.restore();
      }
    };

    const drawParticle = (p: Particle) => {
      if (p.alpha <= 0.01) return;

      // Tiny luminous light trail for sparks and burst embers
      if ((p.shape === 'spark' || p.isBurst) && p.trail.length > 1) {
        ctx.save();
        ctx.strokeStyle = p.color;
        ctx.lineCap = 'round';
        for (let i = 1; i < p.trail.length; i += 1) {
          const prev = p.trail[i - 1];
          const curr = p.trail[i];
          const t = i / p.trail.length;
          ctx.globalAlpha = p.alpha * t * 0.34;
          ctx.lineWidth = Math.max(0.8, p.size * 0.45 * t);
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(curr.x, curr.y);
          ctx.stroke();
        }
        ctx.restore();
      }

      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;

      const useGlow = width >= 768;
      if (p.shape === 'heart') {
        if (useGlow) {
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 10;
        }
        drawHeartPath(ctx, p.size);
        ctx.fill();
      } else if (p.shape === 'pixel') {
        if (useGlow) {
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 8;
        }
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
      } else if (p.shape === 'spark') {
        if (useGlow) {
          ctx.shadowColor = '#FFF5F8';
          ctx.shadowBlur = 10;
        }
        const r = p.size * 0.9;
        ctx.beginPath();
        ctx.moveTo(0, -r * 1.4);
        ctx.lineTo(r * 0.35, -r * 0.35);
        ctx.lineTo(r * 1.4, 0);
        ctx.lineTo(r * 0.35, r * 0.35);
        ctx.lineTo(0, r * 1.4);
        ctx.lineTo(-r * 0.35, r * 0.35);
        ctx.lineTo(-r * 1.4, 0);
        ctx.lineTo(-r * 0.35, -r * 0.35);
        ctx.closePath();
        ctx.fill();
      } else {
        if (useGlow) {
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 9;
        }
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const tick = (now: number) => {
      if (hidden) {
        rafId = requestAnimationFrame(tick);
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      // Gentle occasional organic micro-bursts
      if (now >= nextMicroBurst) {
        const bx = width * (0.14 + Math.random() * 0.72);
        const by = height * (0.18 + Math.random() * 0.56);
        spawnBurst(bx, by, modeRef.current === 'celebration' ? 28 : 12);
        nextMicroBurst =
          now +
          (modeRef.current === 'celebration'
            ? 900 + Math.random() * 1400
            : 3200 + Math.random() * 3800);
      }

      // Top up ambient particles smoothly when mode intensifies
      const ambientCount = particles.reduce((acc, p) => acc + (p.isBurst ? 0 : 1), 0);
      const target = getTargetCount();
      if (ambientCount < target && Math.random() < 0.45) {
        particles.push(createAmbientParticle(false));
      }

      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.life += dt;

        if (p.isBurst) {
          p.trail.push({ x: p.x, y: p.y });
          if (p.trail.length > 6) p.trail.shift();
          p.vx *= Math.pow(0.28, dt);
          p.vy = p.vy * Math.pow(0.35, dt) + 52 * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.rotation += p.vr * dt;
          const progress = p.life / p.maxLife;
          p.alpha = p.baseAlpha * Math.max(0, 1 - Math.pow(progress, 1.35));
          if (progress >= 1) {
            particles.splice(i, 1);
            continue;
          }
        } else {
          if (p.shape === 'spark') {
            p.trail.push({ x: p.x, y: p.y });
            if (p.trail.length > 4) p.trail.shift();
          }
          const sway = Math.sin(p.life * 0.8 + p.swayPhase) * p.swayAmp;
          p.x += (p.vx + sway * 0.35) * dt;
          p.y += p.vy * dt;
          p.rotation += p.vr * dt;

          const twinkle = 0.72 + 0.28 * Math.sin(p.life * p.twinkleSpeed + p.swayPhase);
          const fadeIn = Math.min(1, p.life / 1.4);
          const fadeOut = p.y < 100 ? Math.max(0, p.y / 100) : 1;
          p.alpha = p.baseAlpha * twinkle * fadeIn * fadeOut;

          if (p.y < -30 || p.x < -40 || p.x > width + 40 || p.life > p.maxLife) {
            if (ambientCount > target + 8) {
              particles.splice(i, 1);
              continue;
            }
            particles[i] = createAmbientParticle(false);
          }
        }

        drawParticle(p);
      }

      rafId = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      hidden = document.hidden;
      if (!hidden) lastTime = performance.now();
    };

    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);

    if (reducedMotion) {
      renderStaticFrame();
    } else {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-0 ${className}`}
    />
  );
};
