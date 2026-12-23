import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import type { SectionId } from './types/proposal';
import { ParticleEngine, type ParticleMode } from './components/ParticleEngine';
import { PixelTransition } from './components/PixelTransition';
import { MusicController } from './components/MusicController';
import { CHAPTERS, ExperienceNavigation } from './components/ExperienceNavigation';
import { SecretEntrance } from './components/SecretEntrance';
import { FirstRevealSection } from './components/FirstRevealSection';
import { MemoryGallery } from './components/MemoryGallery';
import { CinematicVideoSection } from './components/CinematicVideoSection';
import { LetterSection } from './components/LetterSection';
import { ProposalSection } from './components/ProposalSection';

export function App() {
  const [currentSection, setCurrentSection] = useState<SectionId>('entrance');
  const [unlocked, setUnlocked] = useState(false);
  const [highestUnlockedIndex, setHighestUnlockedIndex] = useState(0);
  const [accepted, setAccepted] = useState(false);

  // Pixel scatter & reconstruction transition state
  const [transitionActive, setTransitionActive] = useState(false);
  const [pendingSection, setPendingSection] = useState<SectionId | null>(null);

  // Particle burst triggers
  const [burstKey, setBurstKey] = useState(0);
  const [burstOrigin, setBurstOrigin] = useState<{ x: number; y: number } | null>(null);

  // Pause global ambient music cleanly when cinematic video audio plays unmuted
  const [storyAudioActive, setStoryAudioActive] = useState(false);

  // Auto smooth-scroll to keep the active chapter centered when the screen rotates or shifts
  useEffect(() => {
    let lastW = window.innerWidth;
    let lastH = window.innerHeight;
    let timer = 0;

    const recenter = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        // Ignore tiny mobile browser address-bar height jitter
        if (Math.abs(w - lastW) > 40 || Math.abs(h - lastH) > 120) {
          lastW = w;
          lastH = h;
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }, 180);
    };

    const onOrient = () => {
      window.setTimeout(() => {
        lastW = window.innerWidth;
        lastH = window.innerHeight;
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 220);
    };

    window.addEventListener('resize', recenter);
    window.addEventListener('orientationchange', onOrient);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', recenter);
      window.removeEventListener('orientationchange', onOrient);
    };
  }, []);

  const triggerBurst = useCallback((origin?: { x: number; y: number }) => {
    setBurstOrigin(origin ?? { x: 0.5, y: 0.48 });
    setBurstKey((k) => k + 1);
  }, []);

  const navigateWithPixels = useCallback(
    (target: SectionId, origin?: { x: number; y: number }) => {
      if (target === currentSection || transitionActive) return;
      if (origin) triggerBurst(origin);
      setPendingSection(target);
      setTransitionActive(true);
    },
    [currentSection, transitionActive, triggerBurst]
  );

  const handleTransitionMidpoint = useCallback(() => {
    if (!pendingSection) return;
    setCurrentSection(pendingSection);
    const nextIdx = CHAPTERS.findIndex((c) => c.id === pendingSection);
    setHighestUnlockedIndex((prev) => Math.max(prev, nextIdx));
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pendingSection]);

  const handleTransitionComplete = useCallback(() => {
    setTransitionActive(false);
    setPendingSection(null);
  }, []);

  const handleUnlocked = useCallback(
    (origin: { x: number; y: number }) => {
      setUnlocked(true);
      setHighestUnlockedIndex(1);
      navigateWithPixels('reveal', origin);
    },
    [navigateWithPixels]
  );

  const particleMode: ParticleMode = accepted
    ? 'celebration'
    : currentSection === 'proposal'
    ? 'romantic'
    : currentSection === 'entrance'
    ? 'entrance'
    : 'ambient';

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-dvh w-full overflow-x-clip bg-midnight text-romantic-cream">
        {/* Global romantic vignette */}
        <div
          aria-hidden="true"
          className="romantic-vignette pointer-events-none fixed inset-0 z-[1]"
        />

        {/* Signature reusable particle engine */}
        <ParticleEngine
          mode={particleMode}
          burstKey={burstKey}
          burstOrigin={burstOrigin}
        />

        {/* Ambient music controller (never autoplays) */}
        <MusicController externalPauseRequest={storyAudioActive} />

        {/* Subtle chapter navigation after unlocking */}
        <ExperienceNavigation
          currentSection={currentSection}
          unlocked={unlocked}
          highestUnlockedIndex={highestUnlockedIndex}
          onNavigate={(section) => navigateWithPixels(section)}
        />

        {/* Main six-chapter continuous experience */}
        <main className="relative z-10 min-h-dvh w-full">
          <AnimatePresence mode="wait">
            {currentSection === 'entrance' && (
              <motion.div
                key="entrance"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
              >
                <SecretEntrance onUnlocked={handleUnlocked} />
              </motion.div>
            )}

            {currentSection === 'reveal' && (
              <motion.div
                key="reveal"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
              >
                <FirstRevealSection
                  onContinue={(origin) => navigateWithPixels('memories', origin)}
                />
              </motion.div>
            )}

            {currentSection === 'memories' && (
              <motion.div
                key="memories"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
              >
                <MemoryGallery
                  onContinue={() => navigateWithPixels('cinema', { x: 0.5, y: 0.5 })}
                />
              </motion.div>
            )}

            {currentSection === 'cinema' && (
              <motion.div
                key="cinema"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
              >
                <CinematicVideoSection
                  onContinue={() => navigateWithPixels('letter', { x: 0.5, y: 0.5 })}
                  onAudioActiveChange={setStoryAudioActive}
                />
              </motion.div>
            )}

            {currentSection === 'letter' && (
              <motion.div
                key="letter"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
              >
                <LetterSection
                  onBurst={(origin) => triggerBurst(origin)}
                  onContinue={() => navigateWithPixels('proposal', { x: 0.5, y: 0.5 })}
                />
              </motion.div>
            )}

            {currentSection === 'proposal' && (
              <motion.div
                key="proposal"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
              >
                <ProposalSection
                  onAccepted={() => setAccepted(true)}
                  onBurst={(origin) => triggerBurst(origin)}
                  onRevisitMemories={() => navigateWithPixels('memories')}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Full-screen pixel scatter & reconstruction transition overlay */}
        <PixelTransition
          active={transitionActive}
          onMidpoint={handleTransitionMidpoint}
          onComplete={handleTransitionComplete}
        />
      </div>
    </MotionConfig>
  );
}

export default App;
