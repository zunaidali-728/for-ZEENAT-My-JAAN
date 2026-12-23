import React, { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

interface PixelTransitionProps {
  active: boolean;
  onMidpoint: () => void;
  onComplete: () => void;
}

interface Shard {
  originX: number;
  originY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  delay: number;
  rotation: number;
  vr: number;
  isHeart: boolean;
}

const COLORS = ['#FF3D82', '#FF8DB4', '#FFC2D9', '#FFF5F8', '#F5D09B', '#E82671'];

function drawHeart(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath();
  ctx.moveTo(0, r * 0.35);
  ctx.bezierCurveTo(r * 0.9, -r * 0.45, r * 1.4, r * 0.55, 0, r * 1.3);
  ctx.bezierCurveTo(-r * 1.4, r * 0.55, -r * 0.9, -r * 0.45, 0, r * 0.35);
  ctx.closePath();
}

/**
 * Full-screen pixel scatter & reconstruction transition:
 * 1) Glowing pixels dissolve and scatter across the screen.
 * 2) Screen briefly deepens to midnight burgundy with a soft luminous heart pulse.
 * 3) Pixels swirl outward and dissolve to reveal the newly reconstructed chapter.
 */
export const PixelTransition: React.FC<PixelTransitionProps> = ({
  active,
  onMidpoint,
  onComplete,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const callbacksRef = useRef({ onMidpoint, onComplete });
  callbacksRef.current = { onMidpoint, onComplete };

  useEffect(() => {
    if (!active) return;

    if (reducedMotion) {
      callbacksRef.current.onMidpoint();
      const t = window.setTimeout(() => callbacksRef.current.onComplete(), 160);
      return () => window.clearTimeout(t);
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = window.innerWidth;
    const height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, width < 768 ? 1.5 : 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = width * 0.5;
    const cy = height * 0.5;
    const shardCount = width < 768 ? 220 : 420;
    const shards: Shard[] = [];

    for (let i = 0; i < shardCount; i += 1) {
      const originX = Math.random() * width;
      const originY = Math.random() * height;
      const dx = originX - cx;
      const dy = originY - cy;
      const dist = Math.hypot(dx, dy) || 1;
      const angle = Math.atan2(dy, dx) + (Math.random() - 0.5) * 0.65;
      const speed = 140 + Math.random() * 440 + dist * 0.25;
      shards.push({
        originX,
        originY,
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 3 + Math.random() * (width < 768 ? 5.5 : 7.5),
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        delay: Math.random() * 0.2,
        rotation: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 6,
        isHeart: Math.random() < 0.12,
      });
    }

    const totalMs = 1220;
    const midpointMs = 580;
    let midpointFired = false;
    let rafId = 0;
    const start = performance.now();

    const frame = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / totalMs);

      if (!midpointFired && elapsed >= midpointMs) {
        midpointFired = true;
        callbacksRef.current.onMidpoint();
      }

      ctx.clearRect(0, 0, width, height);

      // Momentary dark burgundy curtain peaking at the midpoint
      let darkness = 0;
      if (t < 0.44) {
        darkness = Math.pow(t / 0.44, 1.4) * 0.96;
      } else if (t < 0.58) {
        darkness = 0.96;
      } else {
        darkness = Math.max(0, (1 - (t - 0.58) / 0.42) * 0.96);
      }

      ctx.fillStyle = `rgba(8, 3, 8, ${darkness})`;
      ctx.fillRect(0, 0, width, height);

      // Soft central luminous glow + heart pulse around the midpoint
      const heartEnv = Math.max(0, 1 - Math.abs(t - 0.5) / 0.28);
      if (heartEnv > 0.01) {
        const grad = ctx.createRadialGradient(cx, cy, 8, cx, cy, Math.min(width, height) * 0.36);
        grad.addColorStop(0, `rgba(255, 61, 130, ${0.38 * heartEnv})`);
        grad.addColorStop(0.5, `rgba(255, 141, 180, ${0.14 * heartEnv})`);
        grad.addColorStop(1, 'rgba(8, 3, 8, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);

        ctx.save();
        ctx.translate(cx, cy - 10);
        ctx.globalAlpha = heartEnv * 0.85;
        ctx.fillStyle = '#FF6FA3';
        ctx.shadowColor = '#FF3D82';
        ctx.shadowBlur = 32;
        const hr = 18 + heartEnv * 14;
        drawHeart(ctx, hr);
        ctx.fill();
        ctx.restore();
      }

      // Draw pixel scatter -> gather swirl -> reconstruct release
      for (const s of shards) {
        const localT = Math.max(0, Math.min(1, (t - s.delay * 0.35) / (1 - s.delay * 0.35)));
        let x = s.originX;
        let y = s.originY;
        let alpha = 0;

        if (localT < 0.5) {
          const p = localT / 0.5;
          const ease = 1 - Math.pow(1 - p, 2.2);
          x = s.originX + s.vx * ease * 0.28;
          y = s.originY + s.vy * ease * 0.28;
          alpha = Math.sin(p * Math.PI * 0.65);
        } else {
          const p = (localT - 0.5) / 0.5;
          const ease = Math.pow(p, 1.5);
          x = s.originX + s.vx * (0.28 + ease * 0.55);
          y = s.originY + s.vy * (0.28 + ease * 0.55) - ease * 36;
          alpha = Math.max(0, (1 - ease) * 0.95);
        }

        if (alpha <= 0.01) continue;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(x, y);
        ctx.rotate(s.rotation + localT * s.vr);
        ctx.fillStyle = s.color;
        ctx.shadowColor = s.color;
        ctx.shadowBlur = 8;

        if (s.isHeart) {
          drawHeart(ctx, s.size * 0.85);
          ctx.fill();
        } else {
          const sz = s.size * (0.65 + Math.sin(localT * Math.PI) * 0.45);
          ctx.fillRect(-sz / 2, -sz / 2, sz, sz);
        }
        ctx.restore();
      }

      if (t < 1) {
        rafId = requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, width, height);
        callbacksRef.current.onComplete();
      }
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [active, reducedMotion]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-auto fixed inset-0 z-50 h-full w-full"
    />
  );
};
