import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, Heart, Lock, User } from 'lucide-react';
import { proposalConfig } from '../config/proposalConfig';
import { verifyPassphrase } from '../utils/security';
import { BokehHeartsLayer } from './BokehHeartsLayer';

interface SecretEntranceProps {
  onUnlocked: (origin: { x: number; y: number }) => void;
}

export const SecretEntrance: React.FC<SecretEntranceProps> = ({ onUnlocked }) => {
  const { entrance, security, herName, yourName } = proposalConfig;
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isChecking, setIsChecking] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isChecking || isUnlocked) return;

    setError('');
    setIsChecking(true);
    try {
      const ok = await verifyPassphrase(password, security.salt, security.passwordHash);
      if (ok) {
        setIsUnlocked(true);
        window.setTimeout(() => {
          onUnlocked({ x: 0.5, y: 0.44 });
        }, 950);
      } else {
        setError(security.errorMessage);
        setShakeKey((k) => k + 1);
      }
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <section
      aria-label="A Secret World"
      className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-x-clip px-4 pb-8 pt-16 sm:px-6 sm:py-16"
    >
      {/* Floating blurred 3D crimson bokeh hearts matching UI reference Panel 1 */}
      <BokehHeartsLayer variant="entrance" />

      {/* Deep central burgundy radiance */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(145, 18, 68, 0.34) 0%, rgba(25, 7, 17, 0.65) 45%, #080308 88%)',
        }}
      />

      {/* Soft brightening aura when unlocked */}
      <AnimatePresence>
        {isUnlocked && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 2.3 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.95, ease: 'easeOut' }}
            className="pointer-events-none fixed inset-0 z-10 m-auto h-96 w-96 rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(255,141,180,0.68) 0%, rgba(255,61,130,0.34) 36%, rgba(8,3,8,0) 74%)',
            }}
          />
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-20 flex w-full max-w-[26rem] flex-col items-center text-center"
      >
        {/* Glowing Heart-Lock Illustration floating above the heading */}
        <motion.div
          animate={isUnlocked ? { scale: [1, 1.18, 1.08], y: [0, -8, -4] } : { y: [0, -5, 0] }}
          transition={
            isUnlocked
              ? { duration: 0.8, ease: 'easeOut' }
              : { duration: 4.2, repeat: Infinity, ease: 'easeInOut' }
          }
          className="relative mb-3 flex h-24 w-24 items-center justify-center"
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-full blur-2xl"
            style={{
              background: isUnlocked
                ? 'radial-gradient(circle, rgba(255,61,130,0.85) 0%, rgba(245,208,155,0.35) 55%, transparent 78%)'
                : 'radial-gradient(circle, rgba(255,100,160,0.6) 0%, rgba(255,61,130,0.2) 58%, transparent 80%)',
            }}
          />

          <svg viewBox="0 0 120 120" className="relative h-20 w-20 overflow-visible">
            <defs>
              <linearGradient id="refLockBody" x1="15%" y1="0%" x2="85%" y2="100%">
                <stop offset="0%" stopColor="#FFE1EE" />
                <stop offset="40%" stopColor="#FF7BB2" />
                <stop offset="100%" stopColor="#FF2E78" />
              </linearGradient>
            </defs>

            {/* Animated shackle swinging open on unlock */}
            <motion.g
              style={{ transformOrigin: '78px 50px' }}
              animate={isUnlocked ? { rotate: -38, y: -8 } : { rotate: 0, y: 0 }}
              transition={{ duration: 0.65, ease: [0.34, 1.56, 0.64, 1] }}
            >
              <path
                d="M42 52 V35 C42 19 78 19 78 35 V52"
                fill="none"
                stroke="#FFD9E8"
                strokeWidth="7.5"
                strokeLinecap="round"
                style={{ filter: 'drop-shadow(0 0 10px rgba(255,141,180,0.75))' }}
              />
            </motion.g>

            {/* Heart padlock body */}
            <path
              d="M60 104 C56 100 18 76 16 50 C14 34 27 24 42 28 C51 30 56 36 60 43 C64 36 69 30 78 28 C93 24 106 34 104 50 C102 76 64 100 60 104 Z"
              fill="url(#refLockBody)"
              stroke="rgba(255,240,246,0.75)"
              strokeWidth="1.4"
              style={{ filter: 'drop-shadow(0 0 22px rgba(255,61,130,0.72))' }}
            />

            {/* Tiny glowing heart keyhole */}
            <motion.path
              animate={isUnlocked ? { scale: 1.3, opacity: 0 } : { scale: 1, opacity: 1 }}
              transition={{ duration: 0.35 }}
              d="M60 72 C58 70 49 64 49 58 C49 54 52 51 56 52 C58 53 59 54 60 56 C61 54 62 53 64 52 C68 51 71 54 71 58 C71 64 62 70 60 72 Z"
              fill="#6E0A33"
            />
          </svg>
        </motion.div>

        {/* Heading & subtitle positioned cleanly above the glass card */}
        <h1 className="text-balance font-serif text-[2rem] font-normal leading-tight tracking-wide text-glow-white min-[390px]:text-4xl sm:text-[2.8rem]">
          {entrance.heading}
        </h1>

        <p className="mt-2 max-w-[20rem] text-balance text-xs leading-relaxed tracking-wide text-romantic-blush/85 sm:max-w-none sm:text-sm">
          {entrance.subtitle}
        </p>

        {/* Dark Rounded Glassmorphism Login Card matching Panel 1 */}
        <motion.div
          key={shakeKey}
          animate={error ? { x: [0, -8, 8, -5, 5, 0] } : { x: 0 }}
          transition={{ duration: 0.4 }}
          className="mt-5 w-full rounded-[1.5rem] border border-romantic-rose/28 bg-[#12040c]/72 p-4 backdrop-blur-xl shadow-[0_24px_60px_rgba(0,0,0,0.65),0_0_40px_rgba(255,61,130,0.14)] sm:mt-7 sm:p-6"
        >
          <AnimatePresence mode="wait">
            {isUnlocked ? (
              <motion.div
                key="unlocked-msg"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center gap-2.5 py-6"
              >
                <Heart className="h-8 w-8 fill-romantic-pink text-romantic-blush drop-shadow-[0_0_18px_rgba(255,61,130,0.85)]" />
                <p className="font-serif text-2xl italic text-romantic-cream">
                  {security.unlockSuccessMessage}
                </p>
              </motion.div>
            ) : (
              <motion.form
                key="lock-form"
                onSubmit={handleSubmit}
                className="flex flex-col gap-3.5"
                noValidate
              >
                {/* Name greeting row matching reference */}
                <div className="flex items-center gap-3 rounded-xl border border-romantic-rose/18 bg-[#1e0814]/80 px-4 py-3 text-left">
                  <User className="h-4 w-4 shrink-0 text-romantic-rose/75" />
                  <span className="truncate text-sm text-romantic-cream/90">{herName}</span>
                </div>

                {/* Password input row */}
                <div className="relative flex items-center rounded-xl border border-romantic-rose/22 bg-[#1e0814]/80 transition focus-within:border-romantic-pink/75 focus-within:shadow-[0_0_20px_rgba(255,61,130,0.24)]">
                  <Lock className="ml-4 h-4 w-4 shrink-0 text-romantic-rose/75" />
                  <label htmlFor="universe-passphrase" className="sr-only">
                    Secret passphrase
                  </label>
                  <input
                    id="universe-passphrase"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder={entrance.inputPlaceholder}
                    autoComplete="off"
                    className="w-full bg-transparent px-3 py-3 pr-11 text-sm text-romantic-cream placeholder:text-romantic-blush/40 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 flex h-8 w-8 items-center justify-center rounded-full text-romantic-blush/70 transition hover:bg-white/10 hover:text-white"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>

                <AnimatePresence>
                  {error && (
                    <motion.p
                      role="alert"
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      className="rounded-xl border border-romantic-pink/35 bg-romantic-pink/12 px-3.5 py-2 text-xs text-romantic-blush"
                    >
                      {error}
                    </motion.p>
                  )}
                </AnimatePresence>

                <button
                  type="submit"
                  disabled={isChecking || !password.trim()}
                  className="btn-romantic mt-1 w-full rounded-full px-7 py-3.5 text-sm font-medium sm:text-[15px] disabled:cursor-not-allowed disabled:opacity-55"
                >
                  <span>{isChecking ? 'Unlocking...' : entrance.buttonLabel}</span>
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </motion.div>

        <p className="mt-3 text-[11px] italic text-romantic-champagne/65 sm:mt-4">
          {security.hint}
        </p>

        <p className="mt-4 flex items-center gap-2 text-[11px] tracking-wide text-romantic-blush/55 sm:mt-6">
          <Heart className="h-2.5 w-2.5 fill-romantic-pink text-romantic-pink" />
          <span>Made with Love by {yourName}</span>
          <Heart className="h-2.5 w-2.5 fill-romantic-pink text-romantic-pink" />
        </p>
      </motion.div>
    </section>
  );
};
