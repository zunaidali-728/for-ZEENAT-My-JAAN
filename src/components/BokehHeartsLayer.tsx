import React from 'react';
import { motion } from 'framer-motion';

interface FloatingHeartSpec {
  left?: string;
  right?: string;
  top?: string;
  bottom?: string;
  size: number;
  rotate: number;
  blur: number;
  opacity: number;
  delay: number;
  duration: number;
}

const PRESET_ENTRANCE: FloatingHeartSpec[] = [
  { left: '4%', top: '8%', size: 54, rotate: -18, blur: 4, opacity: 0.72, delay: 0, duration: 7.5 },
  { left: '16%', top: '34%', size: 34, rotate: 14, blur: 1, opacity: 0.8, delay: 0.8, duration: 6.8 },
  { left: '2%', bottom: '18%', size: 88, rotate: -14, blur: 6, opacity: 0.56, delay: 1.5, duration: 9 },
  { left: '24%', bottom: '10%', size: 28, rotate: 22, blur: 0.5, opacity: 0.78, delay: 0.3, duration: 6.2 },
  { right: '6%', top: '12%', size: 78, rotate: 16, blur: 3, opacity: 0.76, delay: 0.6, duration: 8.2 },
  { right: '18%', top: '42%', size: 38, rotate: -12, blur: 0.8, opacity: 0.82, delay: 1.2, duration: 6.6 },
  { right: '3%', bottom: '20%', size: 72, rotate: -20, blur: 4, opacity: 0.68, delay: 1.8, duration: 8.6 },
  { right: '26%', bottom: '14%', size: 26, rotate: 12, blur: 0.5, opacity: 0.74, delay: 2.1, duration: 7.1 },
];

const PRESET_SUBTLE: FloatingHeartSpec[] = [
  { left: '5%', top: '18%', size: 48, rotate: -16, blur: 4, opacity: 0.55, delay: 0.2, duration: 8.2 },
  { left: '8%', bottom: '16%', size: 62, rotate: 14, blur: 5, opacity: 0.45, delay: 1.4, duration: 9.4 },
  { right: '5%', top: '14%', size: 54, rotate: 18, blur: 4, opacity: 0.52, delay: 0.9, duration: 8.5 },
  { right: '3%', bottom: '14%', size: 82, rotate: -12, blur: 6, opacity: 0.52, delay: 1.8, duration: 9.6 },
];

export const BokehHeartsLayer: React.FC<{ variant?: 'entrance' | 'subtle' }> = ({
  variant = 'subtle',
}) => {
  const list = variant === 'entrance' ? PRESET_ENTRANCE : PRESET_SUBTLE;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[1] overflow-hidden">
      {list.map((h, i) => (
        <motion.div
          key={i}
          initial={{ y: 0 }}
          animate={{ y: [0, -14, 0, 8, 0], rotate: [h.rotate, h.rotate + 5, h.rotate - 4, h.rotate] }}
          transition={{
            duration: h.duration,
            delay: h.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          style={{
            position: 'absolute',
            left: h.left,
            right: h.right,
            top: h.top,
            bottom: h.bottom,
            width: h.size,
            height: h.size,
            opacity: h.opacity,
            filter: h.blur > 0 ? `blur(${h.blur}px)` : undefined,
          }}
        >
          <svg viewBox="0 0 100 94" className="h-full w-full overflow-visible">
            <defs>
              <radialGradient id={`bokehHeart-${variant}-${i}`} cx="32%" cy="28%" r="72%">
                <stop offset="0%" stopColor="#FF9EC6" />
                <stop offset="32%" stopColor="#E62467" />
                <stop offset="76%" stopColor="#7C0B35" />
                <stop offset="100%" stopColor="#350316" />
              </radialGradient>
            </defs>
            <path
              d="M50 86 C46 82 10 56 8 30 C6 14 20 5 34 8 C42 10 47 16 50 22 C53 16 58 10 66 8 C80 5 94 14 92 30 C90 56 54 82 50 86 Z"
              fill={`url(#bokehHeart-${variant}-${i})`}
              style={{ filter: 'drop-shadow(0 0 16px rgba(255,61,130,0.45))' }}
            />
            <ellipse
              cx="31"
              cy="26"
              rx="8"
              ry="4.5"
              transform="rotate(-26 31 26)"
              fill="rgba(255,228,239,0.52)"
            />
          </svg>
        </motion.div>
      ))}
    </div>
  );
};

/** Hollow glowing neon-pink outline heart matching reference panels 2, 5, and 6 */
export const NeonOutlineHeart: React.FC<{
  size?: number;
  className?: string;
  strokeWidth?: number;
}> = ({ size = 56, className = '', strokeWidth = 4.2 }) => (
  <motion.svg
    width={size}
    height={size}
    viewBox="0 0 100 94"
    aria-hidden="true"
    animate={{ scale: [1, 1.07, 1], opacity: [0.88, 1, 0.88] }}
    transition={{ duration: 3.1, repeat: Infinity, ease: 'easeInOut' }}
    className={`inline-block overflow-visible ${className}`}
    style={{
      filter:
        'drop-shadow(0 0 8px rgba(255,61,130,0.92)) drop-shadow(0 0 22px rgba(255,61,130,0.62))',
    }}
  >
    <path
      d="M50 84 C46 80 12 55 10 30 C8 14 21 5 34 8 C42 10 47 16 50 22 C53 16 58 10 66 8 C79 5 92 14 90 30 C88 55 54 80 50 84 Z"
      fill="rgba(255,61,130,0.08)"
      stroke="#FF5DA0"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M50 84 C46 80 12 55 10 30 C8 14 21 5 34 8 C42 10 47 16 50 22 C53 16 58 10 66 8 C79 5 92 14 90 30 C88 55 54 80 50 84 Z"
      fill="none"
      stroke="#FFD4E6"
      strokeWidth={strokeWidth * 0.35}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </motion.svg>
);

/** Metallic 3D crimson-pink heart balloon matching Panel 6 reference clusters */
export const GlossyHeartBalloon: React.FC<{
  size?: number;
  withString?: boolean;
  className?: string;
}> = ({ size = 64, withString = true, className = '' }) => (
  <div className={`flex flex-col items-center ${className}`} aria-hidden="true">
    <svg width={size} height={size * 0.94} viewBox="0 0 100 94" className="overflow-visible">
      <defs>
        <radialGradient id={`glossBalloon-${size}`} cx="32%" cy="26%" r="74%">
          <stop offset="0%" stopColor="#FFB8D4" />
          <stop offset="22%" stopColor="#F52C76" />
          <stop offset="62%" stopColor="#9E0B42" />
          <stop offset="100%" stopColor="#3B0419" />
        </radialGradient>
      </defs>
      <path
        d="M50 86 C46 82 9 56 7 30 C5 14 19 5 33 8 C42 10 47 16 50 22 C53 16 58 10 67 8 C81 5 95 14 93 30 C91 56 54 82 50 86 Z"
        fill={`url(#glossBalloon-${size})`}
        stroke="rgba(255,190,218,0.28)"
        strokeWidth="1"
        style={{ filter: 'drop-shadow(0 12px 24px rgba(0,0,0,0.55)) drop-shadow(0 0 16px rgba(255,61,130,0.38))' }}
      />
      {/* Crisp metallic specular highlight */}
      <ellipse
        cx="29"
        cy="26"
        rx="10"
        ry="5.2"
        transform="rotate(-28 29 26)"
        fill="rgba(255,235,244,0.68)"
      />
      <ellipse
        cx="72"
        cy="34"
        rx="4"
        ry="9"
        transform="rotate(24 72 34)"
        fill="rgba(255,155,196,0.28)"
      />
      {/* Balloon tie knot */}
      <polygon points="46,85 54,85 52,90 48,90" fill="#8C0B3B" />
    </svg>
    {withString && (
      <span className="h-20 w-[1px] bg-gradient-to-b from-romantic-rose/45 via-romantic-rose/18 to-transparent" />
    )}
  </div>
);
