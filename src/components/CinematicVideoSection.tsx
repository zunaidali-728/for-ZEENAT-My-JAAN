import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Film,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { proposalConfig } from '../config/proposalConfig';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { BokehHeartsLayer } from './BokehHeartsLayer';

interface CinematicVideoSectionProps {
  onContinue: () => void;
  onAudioActiveChange?: (active: boolean) => void;
}

interface SampledPixel {
  x: number;
  y: number;
  r: number;
  g: number;
  b: number;
  scatterX: number;
  scatterY: number;
  phase: number;
  size: number;
  isHeart: boolean;
}

interface FrameData {
  img: HTMLImageElement;
  backdropCanvas: HTMLCanvasElement;
  pixels: SampledPixel[];
}

function drawTinyHeart(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath();
  ctx.moveTo(0, r * 0.35);
  ctx.bezierCurveTo(r * 0.9, -r * 0.45, r * 1.4, r * 0.55, 0, r * 1.25);
  ctx.bezierCurveTo(-r * 1.4, r * 0.55, -r * 0.9, -r * 0.45, 0, r * 0.35);
  ctx.closePath();
}

/**
 * Pre-renders a tiny soft atmospheric backdrop once per keyframe.
 * Scaling it up via hardware bilinear filtering gives a lush blurred glow at
 * zero per-frame CPU cost (avoids mobile Safari/Chrome ctx.filter freezes!).
 */
function buildSoftBackdrop(img: HTMLImageElement, targetW: number, targetH: number): HTMLCanvasElement {
  const small = document.createElement('canvas');
  small.width = 48;
  small.height = 27;
  const sctx = small.getContext('2d');
  if (!sctx) return small;

  const scale = Math.max(small.width / (img.naturalWidth || 1), small.height / (img.naturalHeight || 1));
  const dw = img.naturalWidth * scale;
  const dh = img.naturalHeight * scale;
  sctx.drawImage(img, (small.width - dw) / 2, (small.height - dh) / 2, dw, dh);

  const out = document.createElement('canvas');
  out.width = targetW;
  out.height = targetH;
  const octx = out.getContext('2d');
  if (octx) {
    octx.imageSmoothingEnabled = true;
    octx.imageSmoothingQuality = 'high';
    // Two-pass upscale keeps the soft bokeh glow silky on every device
    const mid = document.createElement('canvas');
    mid.width = 160;
    mid.height = 90;
    const mctx = mid.getContext('2d');
    if (mctx) {
      mctx.imageSmoothingEnabled = true;
      mctx.drawImage(small, 0, 0, mid.width, mid.height);
      octx.drawImage(mid, 0, 0, targetW, targetH);
    } else {
      octx.drawImage(small, 0, 0, targetW, targetH);
    }
  }
  return out;
}

function sampleImageToPixels(
  img: HTMLImageElement,
  canvasW: number,
  canvasH: number,
  gridCols: number,
  orientation: 'landscape' | 'portrait'
): SampledPixel[] {
  const off = document.createElement('canvas');
  const maxDrawH = canvasH * 0.96;
  const maxDrawW = orientation === 'portrait' ? canvasW * 0.56 : canvasW * 0.96;
  const imgRatio = img.naturalWidth / (img.naturalHeight || 1);

  let drawW = maxDrawW;
  let drawH = drawW / imgRatio;
  if (drawH > maxDrawH) {
    drawH = maxDrawH;
    drawW = drawH * imgRatio;
  }

  const cols = orientation === 'portrait' ? Math.max(20, Math.floor(gridCols * 0.62)) : gridCols;
  const rows = Math.max(18, Math.round(cols / imgRatio));
  off.width = cols;
  off.height = rows;

  const octx = off.getContext('2d', { willReadFrequently: true });
  if (!octx) return [];
  octx.drawImage(img, 0, 0, cols, rows);
  const { data } = octx.getImageData(0, 0, cols, rows);

  const offsetX = (canvasW - drawW) / 2;
  const offsetY = (canvasH - drawH) / 2;
  const cellW = drawW / cols;
  const cellH = drawH / rows;

  const pixels: SampledPixel[] = [];
  for (let gy = 0; gy < rows; gy += 1) {
    for (let gx = 0; gx < cols; gx += 1) {
      const idx = (gy * cols + gx) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

      if (lum < 0.08 && Math.random() > 0.2) continue;

      const x = offsetX + (gx + 0.5) * cellW;
      const y = offsetY + (gy + 0.5) * cellH;
      const angle = Math.random() * Math.PI * 2;
      const radius = (canvasW * 0.06) + Math.random() * (canvasW * 0.26);

      const tr = Math.min(255, Math.round(r * 0.94 + 26));
      const tg = Math.min(255, Math.round(g * 0.88 + 14));
      const tb = Math.min(255, Math.round(b * 0.9 + 20));

      pixels.push({
        x,
        y,
        r: tr,
        g: tg,
        b: tb,
        scatterX: Math.cos(angle) * radius,
        scatterY: Math.sin(angle) * radius - 14,
        phase: Math.random() * Math.PI * 2,
        size: Math.max(1.8, Math.min(cellW, cellH) * (0.72 + lum * 0.42)),
        isHeart: lum > 0.78 && Math.random() < 0.012,
      });
    }
  }
  return pixels;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
}

/**
 * Code-driven Canvas Particle Cinema recreating VID-20261102-WA0029.mp4 (14.80s):
 * - Zero ctx.filter / shadowBlur in the hot loop so mobile Safari & Chrome stay silky smooth!
 * - Scene 1 (0.00–6.22s): Warm golden close-up, swirling shimmer arcs, red heart halo crown.
 * - Scene 2 (6.22–9.56s): Upright marble staircase descent, diagonal champagne streaks.
 * - Flash Cut (9.56s): Golden-white bloom flash into warm rose-coral sunset wash.
 * - Scene 3 (9.56–14.80s): Rose-lit close-up smile, heart halo crown, fade to midnight.
 */
export const CinematicVideoSection: React.FC<CinematicVideoSectionProps> = ({
  onContinue,
  onAudioActiveChange,
}) => {
  const { cinema } = proposalConfig;
  const reducedMotion = usePrefersReducedMotion();

  const [viewMode, setViewMode] = useState<'particles' | 'video'>('particles');
  const [isPlaying, setIsPlaying] = useState(true);
  const [isBuffering, setIsBuffering] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [audioMuted, setAudioMuted] = useState(true);
  const [framesReady, setFramesReady] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const framesRef = useRef<Map<string, FrameData>>(new Map());
  const playingRef = useRef(isPlaying);
  const timeRef = useRef(0);
  const viewModeRef = useRef(viewMode);
  const canvasDimsRef = useRef({ w: 864, h: 486 });

  playingRef.current = isPlaying;
  viewModeRef.current = viewMode;

  const duration = cinema.durationSeconds;

  const activeScene = useMemo(() => {
    return (
      cinema.scenes.find((s) => currentTime >= s.start && currentTime < s.end) ||
      cinema.scenes[cinema.scenes.length - 1]
    );
  }, [cinema.scenes, currentTime]);

  const activeSceneIdx = useMemo(
    () => cinema.scenes.findIndex((s) => s.id === activeScene.id),
    [cinema.scenes, activeScene.id]
  );

  // Sync ambient background music pause when story audio is unmuted & playing
  useEffect(() => {
    const activeStoryAudio = !audioMuted && isPlaying;
    onAudioActiveChange?.(activeStoryAudio);
    return () => {
      onAudioActiveChange?.(false);
    };
  }, [audioMuted, isPlaying, onAudioActiveChange]);

  // Preload all 6 upright keyframes + pre-bake soft backdrops once (mobile-fast!)
  useEffect(() => {
    const allUrls = cinema.scenes.flatMap((s) => s.frames);
    let cancelled = false;
    const loaded = new Map<string, HTMLImageElement>();

    Promise.all(
      allUrls.map(
        (url) =>
          new Promise<void>((resolve, reject) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onload = () => {
              loaded.set(url, img);
              resolve();
            };
            img.onerror = () => reject(new Error(`Failed to load ${url}`));
            img.src = url;
          })
      )
    )
      .then(() => {
        if (cancelled) return;
        const isMobile = window.innerWidth < 768;
        const canvasW = isMobile ? 640 : 864;
        const canvasH = isMobile ? 360 : 486;
        const gridCols = isMobile ? 42 : 76;
        canvasDimsRef.current = { w: canvasW, h: canvasH };

        cinema.scenes.forEach((scene) => {
          scene.frames.forEach((url) => {
            const img = loaded.get(url);
            if (!img) return;
            framesRef.current.set(url, {
              img,
              backdropCanvas: buildSoftBackdrop(img, canvasW, canvasH),
              pixels: sampleImageToPixels(img, canvasW, canvasH, gridCols, scene.orientation),
            });
          });
        });
        setFramesReady(true);
      })
      .catch(() => {
        if (!cancelled) setLoadFailed(true);
      });

    return () => {
      cancelled = true;
    };
  }, [cinema.scenes]);

  // Sync optional MP3 soundtrack for Particle Cinema mode
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.muted = audioMuted || viewMode !== 'particles';

    if (viewMode === 'particles' && isPlaying && !audioMuted) {
      if (Math.abs(el.currentTime - timeRef.current) > 0.6) {
        try {
          el.currentTime = timeRef.current;
        } catch {
          // Ignore seek errors before metadata finishes loading
        }
      }
      el.play().catch(() => {});
    } else {
      el.pause();
    }
  }, [audioMuted, isPlaying, viewMode]);

  // Main high-efficiency Canvas animation loop (zero ctx.filter / shadowBlur in hot path!)
  useEffect(() => {
    if (viewMode !== 'particles' || !framesReady) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const { w: W, h: H } = canvasDimsRef.current;
    const isMobile = W <= 640;
    canvas.width = W;
    canvas.height = H;

    const ambientStars = Array.from({ length: isMobile ? 34 : 58 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: 0.9 + Math.random() * 2.0,
      speed: 8 + Math.random() * 18,
      phase: Math.random() * Math.PI * 2,
      color: Math.random() < 0.45 ? '#FF8DB4' : Math.random() < 0.8 ? '#F5D09B' : '#FFF5F8',
    }));

    const diagonalStreaks = Array.from({ length: isMobile ? 9 : 14 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      len: (isMobile ? 32 : 42) + Math.random() * (isMobile ? 60 : 88),
      speed: 55 + Math.random() * 70,
      alpha: 0.14 + Math.random() * 0.26,
    }));

    // Pre-build reusable gradients once
    const bgGrad = ctx.createRadialGradient(W * 0.5, H * 0.42, 24, W * 0.5, H * 0.5, W * 0.65);
    bgGrad.addColorStop(0, '#2a0c1c');
    bgGrad.addColorStop(0.58, '#14050d');
    bgGrad.addColorStop(1, '#080308');

    const vigGrad = ctx.createRadialGradient(W * 0.5, H * 0.5, W * 0.28, W * 0.5, H * 0.5, W * 0.62);
    vigGrad.addColorStop(0, 'rgba(8,3,8,0)');
    vigGrad.addColorStop(1, 'rgba(8,3,8,0.62)');

    let rafId = 0;
    let lastNow = performance.now();
    let lastUiUpdate = 0;

    const renderScene = (t: number) => {
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      const scene =
        cinema.scenes.find((s) => t >= s.start && t < s.end) ||
        cinema.scenes[cinema.scenes.length - 1];
      const sceneDur = scene.end - scene.start;
      const localT = Math.max(0, t - scene.start);
      const localProgress = Math.min(1, localT / sceneDur);

      const frameA = framesRef.current.get(scene.frames[0]);
      const frameB = framesRef.current.get(scene.frames[1] || scene.frames[0]);
      const blendFrame = frameB && frameA && localProgress > 0.52 ? frameB : frameA;
      const morphT = Math.max(0, Math.min(1, (localProgress - 0.36) / 0.32));

      const enterScatter = 1 - easeOutCubic(Math.min(1, localT / 0.85));
      const exitStart = scene.id === 'scene-sunset' ? sceneDur - 1.05 : sceneDur - 0.5;
      const exitScatter =
        localT > exitStart
          ? Math.pow(Math.min(1, (localT - exitStart) / (sceneDur - exitStart)), 1.7)
          : 0;
      const scatterAmount = Math.max(enterScatter, exitScatter);

      // Draw pre-baked soft blurred backdrop + crystal-clear main frame (NO ctx.filter!)
      if (blendFrame) {
        const img = blendFrame.img;
        const maxDrawH = H * 0.96;
        const maxDrawW = scene.orientation === 'portrait' ? W * 0.56 : W * 0.96;
        const imgRatio = img.naturalWidth / (img.naturalHeight || 1);
        let drawW = maxDrawW;
        let drawH = drawW / imgRatio;
        if (drawH > maxDrawH) {
          drawH = maxDrawH;
          drawW = drawH * imgRatio;
        }
        const ox = (W - drawW) / 2;
        const oy = (H - drawH) / 2;
        const zoom = 1 + localProgress * 0.04;

        // Instant hardware-accelerated atmospheric backdrop
        ctx.save();
        ctx.globalAlpha = Math.max(0, (1 - scatterAmount * 0.78) * 0.32);
        ctx.drawImage(blendFrame.backdropCanvas, 0, 0, W, H);
        ctx.restore();

        // Crisp main image with gentle Ken Burns drift
        ctx.save();
        ctx.translate(W / 2, H / 2);
        ctx.scale(zoom, zoom);
        ctx.translate(-W / 2, -H / 2);
        const baseAlpha = Math.max(0, (1 - scatterAmount * 0.88) * 0.97);

        if (frameA && frameB && morphT > 0 && morphT < 1) {
          ctx.globalAlpha = baseAlpha;
          ctx.drawImage(frameA.img, ox, oy, drawW, drawH);
          ctx.globalAlpha = baseAlpha * morphT;
          ctx.drawImage(frameB.img, ox, oy, drawW, drawH);
        } else {
          ctx.globalAlpha = baseAlpha;
          ctx.drawImage(img, ox, oy, drawW, drawH);
        }
        ctx.restore();

        // Soft edge feather blending portrait sides into the midnight burgundy backdrop
        if (scene.orientation === 'portrait') {
          const fw = Math.round(W * 0.045);
          const leftFade = ctx.createLinearGradient(ox - 4, 0, ox + fw, 0);
          leftFade.addColorStop(0, 'rgba(18, 5, 13, 0.9)');
          leftFade.addColorStop(1, 'rgba(18, 5, 13, 0)');
          ctx.fillStyle = leftFade;
          ctx.fillRect(ox - 4, 0, fw + 4, H);

          const rightFade = ctx.createLinearGradient(ox + drawW + 4, 0, ox + drawW - fw, 0);
          rightFade.addColorStop(0, 'rgba(18, 5, 13, 0.9)');
          rightFade.addColorStop(1, 'rgba(18, 5, 13, 0)');
          ctx.fillStyle = rightFade;
          ctx.fillRect(ox + drawW - fw, 0, fw + 4, H);
        }
      }

      // Scene color wash matching original video palette
      if (scene.mode === 'shimmer') {
        const g = ctx.createRadialGradient(W * 0.52, H * 0.42, 20, W * 0.5, H * 0.5, W * 0.55);
        g.addColorStop(0, 'rgba(255, 198, 138, 0.08)');
        g.addColorStop(0.55, 'rgba(255, 92, 146, 0.08)');
        g.addColorStop(1, 'rgba(8, 3, 8, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      } else if (scene.mode === 'sunset') {
        const g = ctx.createLinearGradient(W * 0.15, 0, W, H);
        g.addColorStop(0, 'rgba(255, 61, 130, 0.08)');
        g.addColorStop(0.55, 'rgba(255, 108, 86, 0.14)');
        g.addColorStop(1, 'rgba(255, 180, 120, 0.12)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      }

      // Fine glowing shimmer pixels (sparse stardust during clear viewing, rich scatter on transitions)
      if (blendFrame) {
        const pxList = blendFrame.pixels;
        const zoom = 1 + localProgress * 0.04;
        const settleFactor = Math.min(1, scatterAmount * 1.45);
        const step = settleFactor < 0.08 ? (isMobile ? 6 : 5) : isMobile ? 2 : 1;

        ctx.save();
        ctx.translate(W / 2, H / 2);
        ctx.scale(zoom, zoom);
        ctx.translate(-W / 2, -H / 2);

        for (let i = 0; i < pxList.length; i += step) {
          const p = pxList[i];
          const breathe = reducedMotion ? 0 : Math.sin(t * 2.1 + p.phase) * (1.1 + settleFactor * 2.6);
          const x = p.x + p.scatterX * scatterAmount + breathe * 0.6;
          const y = p.y + p.scatterY * scatterAmount + breathe;
          const twinkle = reducedMotion ? 0.85 : 0.55 + 0.45 * Math.sin(t * 3.4 + p.phase);

          const baseParticleAlpha = 0.18 + settleFactor * 0.7;
          const alpha = Math.max(0, Math.min(1, baseParticleAlpha * twinkle));
          if (alpha < 0.05) continue;

          const sz = Math.max(1.4, p.size * (0.34 + settleFactor * 0.44));

          if (p.isHeart) {
            ctx.save();
            ctx.translate(x, y);
            ctx.fillStyle = `rgba(255, 102, 162, ${Math.min(1, alpha + 0.25)})`;
            drawTinyHeart(ctx, sz * 1.35);
            ctx.fill();
            ctx.restore();
          } else {
            ctx.fillStyle = `rgba(${p.r}, ${p.g}, ${p.b}, ${alpha.toFixed(2)})`;
            ctx.fillRect(x - sz / 2, y - sz / 2, sz, sz);
          }
        }
        ctx.restore();
      }

      // 1) Swirling golden shimmer arcs in Scene 1 (0.0s – 2.8s)
      if (scene.mode === 'shimmer' && localT < 2.8) {
        const arcEnv = Math.sin(Math.min(1, localT / 2.8) * Math.PI);
        ctx.save();
        ctx.lineCap = 'round';
        for (let i = 0; i < 4; i += 1) {
          const startAng = t * 1.15 + i * 1.45;
          const rx = (W * 0.22) + i * (W * 0.055);
          const ry = (H * 0.22) + i * (H * 0.065);
          // Soft outer glow pass (faster than shadowBlur!)
          ctx.strokeStyle = `rgba(245, 208, 155, ${0.16 * arcEnv})`;
          ctx.lineWidth = 6.5 - i;
          ctx.beginPath();
          ctx.ellipse(W * 0.5 + Math.sin(t + i) * 26, H * 0.48 + Math.cos(t * 0.9 + i) * 16, rx, ry, 0.2 * i, startAng, startAng + 1.15);
          ctx.stroke();

          ctx.strokeStyle = `rgba(255, 240, 210, ${0.42 * arcEnv})`;
          ctx.lineWidth = 2.1 - i * 0.35;
          ctx.stroke();
        }
        ctx.restore();
      }

      // 2) Diagonal champagne light streaks in Scene 2 (staircase)
      if (scene.mode === 'staircase') {
        ctx.save();
        ctx.strokeStyle = '#FFF3DC';
        ctx.lineCap = 'round';
        ctx.lineWidth = 1.4;
        for (const s of diagonalStreaks) {
          const sx = ((s.x + t * s.speed) % (W + 140)) - 70;
          const sy = ((s.y + t * s.speed * 0.58) % (H + 100)) - 50;
          ctx.globalAlpha = s.alpha * (1 - scatterAmount * 0.6);
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx + s.len * 0.72, sy - s.len * 0.34);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 3) Glowing heart-halo crown particles (Scene 1 & Scene 3)
      if ((scene.mode === 'shimmer' || scene.mode === 'sunset') && scatterAmount < 0.7) {
        const crownAlpha = (1 - scatterAmount / 0.7) * 0.85;
        const crownCount = 7;
        for (let i = 0; i < crownCount; i += 1) {
          const frac = i / (crownCount - 1) - 0.5;
          const cx = W * 0.49 + frac * (W * 0.195) + Math.sin(t * 1.4 + i) * 3.5;
          const cy = H * 0.23 + Math.abs(frac) * (H * 0.11) + Math.cos(t * 1.8 + i * 0.7) * 3.5;
          const hr = (isMobile ? 4.2 : 5.4) + (i === 3 ? 1.8 : 0);

          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(frac * 0.45 + Math.sin(t + i) * 0.12);
          // Fake glow ring (zero shadowBlur!)
          ctx.globalAlpha = crownAlpha * 0.3;
          ctx.fillStyle = '#FF3D82';
          drawTinyHeart(ctx, hr * 1.7);
          ctx.fill();

          ctx.globalAlpha = crownAlpha;
          ctx.fillStyle = i % 2 === 0 ? '#FF3D82' : '#FF5E7E';
          drawTinyHeart(ctx, hr);
          ctx.fill();
          ctx.restore();
        }
      }

      // Floating ambient stardust (layered glow circle, zero shadowBlur!)
      for (const st of ambientStars) {
        const sx = (st.x + Math.sin(t * 0.5 + st.phase) * 16 + W) % W;
        const sy = ((st.y - t * st.speed) % H + H) % H;
        const a = 0.28 + 0.32 * Math.sin(t * 2.2 + st.phase);
        ctx.fillStyle = st.color;
        ctx.globalAlpha = a * 0.28;
        ctx.beginPath();
        ctx.arc(sx, sy, st.r * 2.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = a;
        ctx.beginPath();
        ctx.arc(sx, sy, st.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Authentic golden-white bloom flash cut at 9.56s (Scene 2 -> Scene 3)
      const flashDist = Math.abs(t - 9.56);
      if (flashDist < 0.48) {
        const flashAlpha = Math.pow(1 - flashDist / 0.48, 2.2) * 0.9;
        const flashGrad = ctx.createRadialGradient(W * 0.5, H * 0.48, 10, W * 0.5, H * 0.48, W * 0.72);
        flashGrad.addColorStop(0, `rgba(255, 252, 224, ${flashAlpha})`);
        flashGrad.addColorStop(0.45, `rgba(255, 208, 120, ${flashAlpha * 0.85})`);
        flashGrad.addColorStop(1, `rgba(255, 118, 130, ${flashAlpha * 0.4})`);
        ctx.fillStyle = flashGrad;
        ctx.fillRect(0, 0, W, H);
      }

      // Soft cinema vignette
      ctx.fillStyle = vigGrad;
      ctx.fillRect(0, 0, W, H);

      // Final gentle fade to midnight (14.0s – 14.8s)
      if (t > duration - 0.85) {
        const fadeOut = Math.min(1, (t - (duration - 0.85)) / 0.85);
        ctx.fillStyle = `rgba(8, 3, 8, ${fadeOut * 0.88})`;
        ctx.fillRect(0, 0, W, H);
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastNow) / 1000));
      lastNow = now;

      if (playingRef.current && !document.hidden) {
        timeRef.current += dt;
        if (timeRef.current >= duration) {
          timeRef.current = 0;
          if (audioRef.current && !audioRef.current.paused) {
            try {
              audioRef.current.currentTime = 0;
            } catch {
              // ignore
            }
          }
        }
      }

      renderScene(timeRef.current);

      if (now - lastUiUpdate > 140) {
        lastUiUpdate = now;
        setCurrentTime(timeRef.current);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [cinema.scenes, duration, framesReady, reducedMotion, viewMode]);

  const handleTogglePlay = useCallback(() => {
    setIsPlaying((prev) => {
      const next = !prev;
      if (viewModeRef.current === 'video' && videoRef.current) {
        if (next) videoRef.current.play().catch(() => {});
        else videoRef.current.pause();
      }
      return next;
    });
  }, []);

  const handleReplay = useCallback(() => {
    timeRef.current = 0;
    setCurrentTime(0);
    if (audioRef.current) {
      try {
        audioRef.current.currentTime = 0;
      } catch {
        // ignore
      }
    }
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      if (viewModeRef.current === 'video') {
        videoRef.current.play().catch(() => {});
      }
    }
    setIsPlaying(true);
  }, []);

  const handleScrub = (val: number) => {
    timeRef.current = val;
    setCurrentTime(val);
    if (audioRef.current && !audioRef.current.paused) {
      try {
        audioRef.current.currentTime = val;
      } catch {
        // ignore
      }
    }
    if (videoRef.current && viewMode === 'video') {
      videoRef.current.currentTime = val;
    }
  };

  const handleSwitchMode = (mode: 'particles' | 'video') => {
    setViewMode(mode);
    setIsBuffering(false);
    if (mode === 'video') {
      audioRef.current?.pause();
      // Start synchronously within click handler on the next micro-frame via loadeddata fallback
      const tryStart = () => {
        const v = videoRef.current;
        if (!v) return;
        v.muted = audioMuted;
        if (Math.abs(v.currentTime - timeRef.current) > 0.35) {
          try {
            v.currentTime = timeRef.current;
          } catch {
            // ignore before metadata
          }
        }
        if (isPlaying) {
          v.play().catch(() => {});
        }
      };
      requestAnimationFrame(tryStart);
    } else if (videoRef.current) {
      timeRef.current = videoRef.current.currentTime || timeRef.current;
      setCurrentTime(timeRef.current);
      videoRef.current.pause();
    }
  };

  const handleToggleMute = () => {
    setAudioMuted((prev) => {
      const next = !prev;
      if (videoRef.current) videoRef.current.muted = next;
      if (audioRef.current) audioRef.current.muted = next;
      return next;
    });
  };

  const formatTime = (sec: number) => {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${m}:${rem.toString().padStart(2, '0')}`;
  };

  return (
    <section
      aria-label="Our Cinematic Story"
      className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-x-clip px-3.5 pb-20 pt-16 sm:px-6 sm:pb-24 sm:pt-20"
    >
      <audio ref={audioRef} src={cinema.audioUrl} loop preload="auto" playsInline />

      <div
        aria-hidden="true"
        className="bokeh-orb animate-bokeh left-[10%] top-[18%] h-72 w-72 bg-romantic-pink/22"
      />
      <div
        aria-hidden="true"
        className="bokeh-orb animate-bokeh right-[8%] bottom-[20%] h-64 w-64 bg-romantic-champagne/16"
        style={{ animationDelay: '-8s' }}
      />

      <BokehHeartsLayer variant="subtle" />

      <div className="relative z-10 flex w-full max-w-4xl flex-col items-center">
        {/* Compact Heading so frame + controls + CTA fit cleanly in one screen */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="mb-3 max-w-2xl text-center sm:mb-4"
        >
          <span className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-romantic-rose/25 bg-burgundy-deep/70 px-3 py-0.5 text-[10px] uppercase tracking-[0.22em] text-romantic-champagne/90 backdrop-blur-md sm:text-[11px]">
            <Sparkles className="h-3 w-3" />
            <span>{cinema.eyebrow}</span>
          </span>
          <h2 className="text-balance font-serif text-[1.65rem] font-light leading-tight tracking-wide text-gradient-romantic min-[390px]:text-3xl sm:text-4xl md:text-[2.75rem]">
            {cinema.heading}
          </h2>
          <p className="mt-1 hidden text-balance text-xs leading-relaxed text-romantic-blush/78 sm:block sm:text-sm">
            {cinema.subtitle}
          </p>
        </motion.div>

        {/* Mode Switcher */}
        <div className="mb-3 flex items-center gap-1 rounded-full border border-romantic-rose/25 bg-burgundy-deep/80 p-1 backdrop-blur-xl sm:mb-3.5">
          <button
            type="button"
            onClick={() => handleSwitchMode('particles')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[11px] font-medium transition sm:px-4 sm:py-1.5 sm:text-xs ${
              viewMode === 'particles'
                ? 'bg-gradient-to-r from-romantic-pink to-[#d81f6a] text-white shadow-[0_0_18px_rgba(255,61,130,0.45)]'
                : 'text-romantic-blush/80 hover:text-white'
            }`}
          >
            <Sparkles className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
            <span>Particle Cinema</span>
          </button>
          <button
            type="button"
            onClick={() => handleSwitchMode('video')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[11px] font-medium transition sm:px-4 sm:py-1.5 sm:text-xs ${
              viewMode === 'video'
                ? 'bg-gradient-to-r from-romantic-pink to-[#d81f6a] text-white shadow-[0_0_18px_rgba(255,61,130,0.45)]'
                : 'text-romantic-blush/80 hover:text-white'
            }`}
          >
            <Film className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
            <span>Original Video</span>
          </button>
        </div>

        {/* Glowing Cinematic Frame sized cleanly for one-screen viewing */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.75 }}
          className="relative w-full overflow-hidden rounded-2xl border border-romantic-rose/40 bg-midnight p-1.5 shadow-glow-lg sm:rounded-3xl sm:p-2"
        >
          <div className="relative aspect-video max-h-[50dvh] w-full overflow-hidden rounded-[0.95rem] bg-midnight sm:max-h-[54dvh] sm:rounded-[1.15rem]">
            {viewMode === 'particles' && !loadFailed ? (
              <>
                <canvas
                  ref={canvasRef}
                  aria-label={`Animated particle recreation of scene: ${activeScene.title}`}
                  className="h-full w-full object-contain"
                />
                {!framesReady && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-midnight/95 text-romantic-blush">
                    <div className="h-7 w-7 animate-spin rounded-full border-2 border-romantic-pink/30 border-t-romantic-pink" />
                    <span className="font-serif text-sm italic">
                      Gathering glowing memories...
                    </span>
                  </div>
                )}
              </>
            ) : (
              <>
                <video
                  ref={videoRef}
                  src={cinema.fallbackVideoUrl}
                  playsInline
                  webkit-playsinline="true"
                  preload="auto"
                  loop
                  autoPlay
                  muted={audioMuted}
                  onWaiting={() => setIsBuffering(true)}
                  onStalled={() => setIsBuffering(true)}
                  onPlaying={() => {
                    setIsBuffering(false);
                    setIsPlaying(true);
                  }}
                  onCanPlay={() => setIsBuffering(false)}
                  onTimeUpdate={(e) => {
                    if (viewMode === 'video') {
                      const t = e.currentTarget.currentTime;
                      timeRef.current = t;
                      setCurrentTime(t);
                    }
                  }}
                  onPause={() => setIsPlaying(false)}
                  className="h-full w-full bg-midnight object-contain"
                >
                  <source src={cinema.fallbackVideoUrl} type="video/mp4" />
                  <source src={cinema.originalVideoUrl} type="video/mp4" />
                </video>
                {isBuffering && isPlaying && (
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-midnight/25">
                    <div className="h-7 w-7 animate-spin rounded-full border-2 border-romantic-pink/35 border-t-romantic-pink" />
                  </div>
                )}
              </>
            )}

            {/* Centered glowing circular Play overlay when paused */}
            {!isPlaying && (
              <button
                type="button"
                onClick={handleTogglePlay}
                aria-label="Play story"
                className="group absolute inset-0 z-10 flex items-center justify-center bg-midnight/35 backdrop-blur-[2px] transition hover:bg-midnight/25"
              >
                <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/55 bg-gradient-to-br from-[#ff7eb3] via-romantic-pink to-[#c6185f] shadow-[0_0_40px_rgba(255,61,130,0.85)] transition duration-300 group-hover:scale-110 sm:h-20 sm:w-20">
                  <Play className="ml-1 h-7 w-7 fill-white text-white sm:h-8 sm:w-8" />
                </span>
              </button>
            )}

            {/* Floating scene caption badge */}
            <div className="pointer-events-none absolute left-2 top-2 flex max-w-[calc(100%-1rem)] items-center gap-1.5 rounded-full border border-romantic-rose/25 bg-midnight/65 px-2.5 py-0.5 backdrop-blur-md sm:left-3.5 sm:top-3.5 sm:px-3 sm:py-1">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-romantic-pink shadow-[0_0_8px_#FF3D82]" />
              <span className="truncate text-[9px] uppercase tracking-[0.14em] text-romantic-champagne sm:text-[11px] sm:tracking-[0.18em]">
                Scene {activeSceneIdx + 1} · {activeScene.title}
              </span>
            </div>

            {/* Subtle lyric line */}
            <div className="pointer-events-none absolute bottom-2 left-1/2 w-[92%] -translate-x-1/2 text-center sm:bottom-3.5">
              <p className="inline-block max-w-full text-balance rounded-full bg-midnight/60 px-3 py-0.5 font-serif text-[10.5px] italic text-romantic-cream/90 backdrop-blur-sm sm:px-4 sm:py-1 sm:text-sm">
                {cinema.lyricCaption}
              </p>
            </div>
          </div>

          {/* Sleek Compact Playback & Chapter Scrubber Bar */}
          <div className="mt-2 flex flex-col gap-2 px-1.5 pb-1 sm:px-3">
            <div className="flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={handleTogglePlay}
                aria-label={isPlaying ? 'Pause story' : 'Play story'}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-romantic-pink to-[#b81755] text-white shadow-[0_0_16px_rgba(255,61,130,0.45)] transition hover:scale-105"
              >
                {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="ml-0.5 h-3.5 w-3.5" />}
              </button>

              <button
                type="button"
                onClick={handleReplay}
                aria-label="Replay story from start"
                className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-full border border-romantic-rose/25 text-romantic-blush transition hover:border-romantic-pink hover:text-white min-[400px]:flex sm:h-8 sm:w-8"
              >
                <RotateCcw className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
              </button>

              <div className="flex min-w-0 flex-1 items-center gap-2">
                <span className="w-7 shrink-0 text-[10.5px] tabular-nums text-romantic-blush/80 sm:w-8 sm:text-[11px]">
                  {formatTime(currentTime)}
                </span>
                <input
                  type="range"
                  min={0}
                  max={duration}
                  step={0.05}
                  value={Math.min(duration, currentTime)}
                  onChange={(e) => handleScrub(parseFloat(e.target.value))}
                  aria-label="Seek cinematic story timeline"
                  className="cinema-range min-w-0 flex-1"
                />
                <span className="w-7 shrink-0 text-right text-[10.5px] tabular-nums text-romantic-blush/60 sm:w-8 sm:text-[11px]">
                  {formatTime(duration)}
                </span>
              </div>

              <button
                type="button"
                onClick={handleToggleMute}
                aria-label={audioMuted ? 'Unmute story audio' : 'Mute story audio'}
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition sm:h-8 sm:w-8 ${
                  !audioMuted
                    ? 'border-romantic-pink/70 bg-romantic-pink/25 text-white'
                    : 'border-romantic-rose/25 text-romantic-blush/80 hover:text-white'
                }`}
              >
                {audioMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
              </button>
            </div>

            {/* Compact 3-column scene jump pills that fit cleanly on ONE screen */}
            <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
              {cinema.scenes.map((sc, idx) => {
                const active = sc.id === activeScene.id;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => handleScrub(sc.start + 0.05)}
                    className={`rounded-xl border px-2 py-1 text-left transition sm:px-2.5 sm:py-1.5 ${
                      active
                        ? 'border-romantic-pink/60 bg-romantic-pink/15 text-romantic-cream'
                        : 'border-white/10 bg-white/[0.02] text-romantic-blush/60 hover:border-romantic-rose/35 hover:text-romantic-blush'
                    }`}
                  >
                    <div className="text-[9px] uppercase tracking-[0.12em] text-romantic-champagne/80 sm:text-[10px]">
                      0{idx + 1} · {formatTime(sc.start)}
                    </div>
                    <div className="hidden truncate text-[11px] font-medium sm:block">{sc.title}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </motion.div>

        <motion.button
          type="button"
          onClick={onContinue}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.35 }}
          className="btn-romantic mt-5 px-7 py-3 text-sm sm:mt-6 sm:px-8 sm:py-3.5 sm:text-base"
        >
          <span>Read My Letter</span>
          <ArrowRight className="h-4 w-4" />
        </motion.button>
      </div>
    </section>
  );
};
