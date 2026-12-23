import React from 'react';
import { motion } from 'framer-motion';

interface HeartAnimationProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  intensity?: 'soft' | 'radiant' | 'finale';
  withOrbit?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: 72,
  md: 118,
  lg: 176,
  xl: 230,
};

export const HeartAnimation: React.FC<HeartAnimationProps> = ({
  size = 'lg',
  intensity = 'radiant',
  withOrbit = true,
  className = '',
}) => {
  const px = SIZE_MAP[size];
  const glowOpacity = intensity === 'finale' ? 0.72 : intensity === 'radiant' ? 0.48 : 0.3;

  return (
    <div
      className={`relative flex items-center justify-center select-none ${className}`}
      style={{ width: px * 1.45, height: px * 1.45 }}
      aria-hidden="true"
    >
      {/* Outer diffused rose aura */}
      <motion.div
        animate={{ scale: [1, 1.14, 1], opacity: [glowOpacity * 0.75, glowOpacity, glowOpacity * 0.75] }}
        transition={{ duration: intensity === 'finale' ? 2.2 : 3.6, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute inset-0 rounded-full blur-3xl"
        style={{
          background:
            'radial-gradient(circle, rgba(255,61,130,0.68) 0%, rgba(255,141,180,0.28) 42%, rgba(245,208,155,0.08) 68%, transparent 80%)',
        }}
      />

      {/* Orbital stardust rings */}
      {withOrbit && (
        <>
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
            className="absolute rounded-full border border-romantic-rose/20"
            style={{ width: px * 1.24, height: px * 1.24 }}
          >
            <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-romantic-champagne shadow-[0_0_12px_#F5D09B]" />
            <span className="absolute bottom-2 left-3 h-1.5 w-1.5 rounded-full bg-romantic-pink shadow-[0_0_10px_#FF3D82]" />
          </motion.div>
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ duration: 34, repeat: Infinity, ease: 'linear' }}
            className="absolute rounded-full border border-romantic-champagne/15"
            style={{ width: px * 1.42, height: px * 1.42 }}
          >
            <span className="absolute top-1/4 -right-1 h-1.5 w-1.5 rounded-full bg-romantic-blush shadow-[0_0_12px_#FFC2D9]" />
          </motion.div>
        </>
      )}

      {/* Multi-layered luminous heart SVG */}
      <motion.svg
        width={px}
        height={px}
        viewBox="0 0 200 185"
        animate={{
          scale: intensity === 'finale' ? [1, 1.1, 1.02, 1.07, 1] : [1, 1.06, 1, 1.035, 1],
        }}
        transition={{
          duration: intensity === 'finale' ? 1.9 : 3.1,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="relative z-10 overflow-visible drop-shadow-[0_0_28px_rgba(255,61,130,0.68)]"
      >
        <defs>
          <linearGradient id={`heartGrad-${size}-${intensity}`} x1="15%" y1="10%" x2="85%" y2="95%">
            <stop offset="0%" stopColor="#FFE1EE" />
            <stop offset="28%" stopColor="#FF7EB3" />
            <stop offset="68%" stopColor="#FF3D82" />
            <stop offset="100%" stopColor="#A9124E" />
          </linearGradient>
          <radialGradient id={`heartHighlight-${size}-${intensity}`} cx="34%" cy="28%" r="48%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.72)" />
            <stop offset="45%" stopColor="rgba(255,194,217,0.18)" />
            <stop offset="100%" stopColor="rgba(255,61,130,0)" />
          </radialGradient>
        </defs>

        {/* Soft outer stroke halo */}
        <path
          d="M100 166 C94 161 24 114 20 62 C17 30 43 10 70 16 C85 19 95 29 100 41 C105 29 115 19 130 16 C157 10 183 30 180 62 C176 114 106 161 100 166 Z"
          fill="none"
          stroke="rgba(255, 194, 217, 0.35)"
          strokeWidth="6"
          style={{ filter: 'blur(3px)' }}
        />

        {/* Core heart body */}
        <path
          d="M100 162 C95 158 28 112 24 62 C21 33 45 15 70 20 C84 23 94 33 100 45 C106 33 116 23 130 20 C155 15 179 33 176 62 C172 112 105 158 100 162 Z"
          fill={`url(#heartGrad-${size}-${intensity})`}
          stroke="rgba(255, 224, 236, 0.58)"
          strokeWidth="1.4"
        />

        {/* Inner specular highlight */}
        <path
          d="M100 156 C96 152 34 109 31 63 C28 38 49 21 71 26 C84 29 93 38 100 50 C107 38 116 29 129 26 C151 21 172 38 169 63 C166 109 104 152 100 156 Z"
          fill={`url(#heartHighlight-${size}-${intensity})`}
        />

        {/* Delicate champagne gleam arc */}
        <path
          d="M47 58 C47 41 61 31 74 34"
          fill="none"
          stroke="rgba(255, 248, 235, 0.65)"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      </motion.svg>
    </div>
  );
};
