import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Music, Pause, Play, Volume2, VolumeX, Disc3 } from 'lucide-react';
import { proposalConfig } from '../config/proposalConfig';

interface MusicControllerProps {
  externalPauseRequest?: boolean;
}

type TrackMode = 'ambient' | 'story';

/**
 * Ambient romantic music controller.
 * - Never autoplays without explicit user interaction.
 * - Supports smooth gain fade in/out.
 * - Uses either a configured MP3 track or a lush offline Web Audio piano/pad progression.
 */
export const MusicController: React.FC<MusicControllerProps> = ({
  externalPauseRequest = false,
}) => {
  const { music } = proposalConfig;
  const hasStoryAudio = Boolean(music.customTrackUrl || music.storyTrackUrl);
  const resolvedAudioUrl = music.customTrackUrl || music.storyTrackUrl;

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [trackMode, setTrackMode] = useState<TrackMode>(
    music.customTrackUrl ? 'story' : 'ambient'
  );

  // HTMLAudio ref for MP3 playback
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeIntervalRef = useRef<number | null>(null);

  // Web Audio ambient synth refs
  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const chordTimerRef = useRef<number | null>(null);
  const chordIndexRef = useRef(0);

  const stopAmbientSynth = useCallback((immediate = false) => {
    if (chordTimerRef.current) {
      window.clearInterval(chordTimerRef.current);
      chordTimerRef.current = null;
    }
    const ctx = audioCtxRef.current;
    const gain = masterGainRef.current;
    if (!ctx || !gain) return;
    const now = ctx.currentTime;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(gain.gain.value, now);
    gain.gain.linearRampToValueAtTime(0.0001, now + (immediate ? 0.05 : 0.8));
  }, []);

  const playAmbientChord = useCallback((ctx: AudioContext, dest: AudioNode) => {
    // Romantic warm progression: Fmaj7 -> Dm7 -> Bbmaj7 -> Csus4/C
    const chords = [
      [174.61, 220.0, 261.63, 329.63, 440.0],
      [146.83, 220.0, 261.63, 329.63, 392.0],
      [116.54, 174.61, 233.08, 293.66, 349.23],
      [130.81, 196.0, 261.63, 293.66, 329.63],
    ];
    const notes = chords[chordIndexRef.current % chords.length];
    chordIndexRef.current += 1;

    const now = ctx.currentTime;
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const noteGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = idx === 0 ? 'sine' : idx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(idx === 0 ? 480 : 960, now);

      const delay = idx * 0.16;
      const peak = idx === 0 ? 0.16 : 0.075;

      noteGain.gain.setValueAtTime(0.0001, now + delay);
      noteGain.gain.exponentialRampToValueAtTime(peak, now + delay + 0.42);
      noteGain.gain.exponentialRampToValueAtTime(peak * 0.55, now + delay + 2.2);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + delay + 4.8);

      osc.connect(filter);
      filter.connect(noteGain);
      noteGain.connect(dest);

      osc.start(now + delay);
      osc.stop(now + delay + 5.1);
    });
  }, []);

  const startAmbientSynth = useCallback(() => {
    let ctx = audioCtxRef.current;
    if (!ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.value = 0.0001;
      master.connect(ctx.destination);
      audioCtxRef.current = ctx;
      masterGainRef.current = master;
    }

    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    const master = masterGainRef.current!;
    const targetVol = isMuted ? 0.0001 : music.defaultVolume;
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now);
    master.gain.linearRampToValueAtTime(targetVol, now + 0.9);

    playAmbientChord(ctx, master);
    if (chordTimerRef.current) window.clearInterval(chordTimerRef.current);
    chordTimerRef.current = window.setInterval(() => {
      if (audioCtxRef.current && masterGainRef.current) {
        playAmbientChord(audioCtxRef.current, masterGainRef.current);
      }
    }, 4200);
  }, [isMuted, music.defaultVolume, playAmbientChord]);

  const fadeHtmlAudio = useCallback((el: HTMLAudioElement, toVolume: number, pauseAfter = false) => {
    if (fadeIntervalRef.current) {
      window.clearInterval(fadeIntervalRef.current);
      fadeIntervalRef.current = null;
    }
    const steps = 18;
    const stepMs = 40;
    const startVol = el.volume;
    let current = 0;
    fadeIntervalRef.current = window.setInterval(() => {
      current += 1;
      const p = current / steps;
      el.volume = Math.max(0, Math.min(1, startVol + (toVolume - startVol) * p));
      if (current >= steps) {
        if (fadeIntervalRef.current) {
          window.clearInterval(fadeIntervalRef.current);
          fadeIntervalRef.current = null;
        }
        if (pauseAfter) {
          el.pause();
        }
      }
    }, stepMs);
  }, []);

  const stopAll = useCallback(() => {
    stopAmbientSynth(false);
    const el = audioRef.current;
    if (el && !el.paused) {
      fadeHtmlAudio(el, 0, true);
    }
    setIsPlaying(false);
  }, [fadeHtmlAudio, stopAmbientSynth]);

  const startCurrentTrack = useCallback(
    (mode: TrackMode) => {
      if (mode === 'story' && resolvedAudioUrl && audioRef.current) {
        stopAmbientSynth(true);
        const el = audioRef.current;
        el.volume = 0;
        el.play()
          .then(() => {
            fadeHtmlAudio(el, isMuted ? 0 : music.defaultVolume, false);
            setIsPlaying(true);
          })
          .catch(() => {
            // Fall back to ambient synth if file playback is blocked
            setTrackMode('ambient');
            startAmbientSynth();
            setIsPlaying(true);
          });
      } else {
        const el = audioRef.current;
        if (el && !el.paused) {
          fadeHtmlAudio(el, 0, true);
        }
        startAmbientSynth();
        setIsPlaying(true);
      }
    },
    [fadeHtmlAudio, isMuted, music.defaultVolume, resolvedAudioUrl, startAmbientSynth, stopAmbientSynth]
  );

  // Sync mute state smoothly
  useEffect(() => {
    if (masterGainRef.current && audioCtxRef.current && isPlaying && trackMode === 'ambient') {
      const now = audioCtxRef.current.currentTime;
      masterGainRef.current.gain.cancelScheduledValues(now);
      masterGainRef.current.gain.linearRampToValueAtTime(
        isMuted ? 0.0001 : music.defaultVolume,
        now + 0.35
      );
    }
    if (audioRef.current && isPlaying && trackMode === 'story') {
      fadeHtmlAudio(audioRef.current, isMuted ? 0 : music.defaultVolume, false);
    }
  }, [fadeHtmlAudio, isMuted, isPlaying, music.defaultVolume, trackMode]);

  // Pause gently when cinematic story audio takes over
  useEffect(() => {
    if (externalPauseRequest && isPlaying) {
      stopAll();
    }
  }, [externalPauseRequest, isPlaying, stopAll]);

  useEffect(() => {
    return () => {
      if (chordTimerRef.current) window.clearInterval(chordTimerRef.current);
      if (fadeIntervalRef.current) window.clearInterval(fadeIntervalRef.current);
      audioCtxRef.current?.close().catch(() => {});
    };
  }, []);

  const handleTogglePlay = () => {
    if (isPlaying) {
      stopAll();
    } else {
      startCurrentTrack(trackMode);
    }
  };

  const handleSwitchMode = (mode: TrackMode) => {
    setTrackMode(mode);
    if (isPlaying) {
      startCurrentTrack(mode);
    }
  };

  return (
    <div className="fixed right-[max(0.75rem,env(safe-area-inset-right))] top-[max(0.75rem,env(safe-area-inset-top))] z-40 flex flex-col items-end gap-2 sm:right-6 sm:top-6">
      {resolvedAudioUrl && (
        <audio ref={audioRef} src={resolvedAudioUrl} loop preload="none" />
      )}

      <div className="flex items-center gap-2 rounded-full border border-romantic-rose/25 bg-burgundy-deep/80 px-2 py-1.5 backdrop-blur-xl shadow-glow-soft">
        <button
          type="button"
          onClick={handleTogglePlay}
          aria-label={isPlaying ? 'Pause background music' : 'Play background music'}
          className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-romantic-pink to-[#b91656] text-white shadow-[0_0_16px_rgba(255,61,130,0.45)] transition hover:scale-105"
        >
          {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="ml-0.5 h-3.5 w-3.5" />}
        </button>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-label="Toggle music options"
          className="flex items-center gap-2 pr-1 text-left"
        >
          <span className="hidden text-xs font-medium text-romantic-blush/95 sm:inline">
            {trackMode === 'story' ? music.trackLabel : music.ambientLabel}
          </span>
          <Disc3
            className={`h-4 w-4 text-romantic-rose/90 ${
              isPlaying ? 'animate-[spin_6s_linear_infinite]' : ''
            }`}
          />
        </button>

        <button
          type="button"
          onClick={() => setIsMuted((prev) => !prev)}
          aria-label={isMuted ? 'Unmute music' : 'Mute music'}
          className="flex h-7 w-7 items-center justify-center rounded-full text-romantic-blush/80 transition hover:bg-white/10 hover:text-white"
        >
          {isMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
        </button>
      </div>

      <AnimatePresence>
        {expanded && hasStoryAudio && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            className="glass-card flex flex-col gap-1.5 rounded-2xl p-2 text-xs"
          >
            <div className="flex items-center gap-1.5 px-2 py-0.5 text-[11px] uppercase tracking-[0.14em] text-romantic-rose/75">
              <Music className="h-3 w-3" />
              <span>Soundtrack</span>
            </div>
            <button
              type="button"
              onClick={() => handleSwitchMode('ambient')}
              className={`rounded-xl px-3 py-1.5 text-left transition ${
                trackMode === 'ambient'
                  ? 'bg-romantic-pink/25 text-white border border-romantic-rose/40'
                  : 'text-romantic-blush/80 hover:bg-white/5 border border-transparent'
              }`}
            >
              {music.ambientLabel}
            </button>
            <button
              type="button"
              onClick={() => handleSwitchMode('story')}
              className={`rounded-xl px-3 py-1.5 text-left transition ${
                trackMode === 'story'
                  ? 'bg-romantic-pink/25 text-white border border-romantic-rose/40'
                  : 'text-romantic-blush/80 hover:bg-white/5 border border-transparent'
              }`}
            >
              {music.trackLabel}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
