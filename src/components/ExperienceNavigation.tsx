import React from 'react';
import { ChevronLeft, ChevronRight, Lock } from 'lucide-react';
import type { SectionId } from '../types/proposal';

export interface ChapterMeta {
  id: SectionId;
  label: string;
  shortLabel: string;
}

export const CHAPTERS: ChapterMeta[] = [
  { id: 'entrance', label: 'A Secret World', shortLabel: 'Lock' },
  { id: 'reveal', label: 'The Revelation', shortLabel: 'I' },
  { id: 'memories', label: 'Our Little Story', shortLabel: 'II' },
  { id: 'cinema', label: 'Cinematic Story', shortLabel: 'III' },
  { id: 'letter', label: 'A Letter', shortLabel: 'IV' },
  { id: 'proposal', label: 'The Proposal', shortLabel: '♥' },
];

interface ExperienceNavigationProps {
  currentSection: SectionId;
  unlocked: boolean;
  highestUnlockedIndex: number;
  onNavigate: (section: SectionId) => void;
}

export const ExperienceNavigation: React.FC<ExperienceNavigationProps> = ({
  currentSection,
  unlocked,
  highestUnlockedIndex,
  onNavigate,
}) => {
  if (!unlocked) return null;

  const currentIdx = CHAPTERS.findIndex((c) => c.id === currentSection);
  const canGoBack = currentIdx > 1;
  const canGoNext = currentIdx >= 1 && currentIdx < CHAPTERS.length - 1;

  return (
    <>
      {/* Subtle chapter progress pill at bottom center */}
      <nav
        aria-label="Story chapters"
        className="fixed bottom-[max(0.85rem,env(safe-area-inset-bottom))] left-1/2 z-30 flex max-w-[calc(100vw-1.5rem)] -translate-x-1/2 items-center gap-1 rounded-full border border-romantic-rose/25 bg-burgundy-deep/85 px-2 py-1.5 backdrop-blur-xl shadow-[0_12px_40px_rgba(0,0,0,0.55)] sm:bottom-6 sm:gap-2 sm:px-3.5 sm:py-2"
      >
        <button
          type="button"
          onClick={() => canGoBack && onNavigate(CHAPTERS[currentIdx - 1].id)}
          disabled={!canGoBack}
          aria-label="Previous chapter"
          className="flex h-7 w-7 items-center justify-center rounded-full text-romantic-blush/85 transition hover:bg-romantic-pink/20 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {CHAPTERS.slice(1).map((chapter, offsetIdx) => {
            const idx = offsetIdx + 1;
            const isActive = chapter.id === currentSection;
            const isAccessible = idx <= highestUnlockedIndex + 1 || idx <= currentIdx + 1;
            return (
              <button
                key={chapter.id}
                type="button"
                onClick={() => isAccessible && onNavigate(chapter.id)}
                disabled={!isAccessible}
                aria-label={`Go to ${chapter.label}`}
                title={chapter.label}
                className={`group relative flex items-center justify-center rounded-full transition-all duration-300 ${
                  isActive
                    ? 'h-7 min-w-[2.1rem] bg-gradient-to-r from-romantic-pink to-romantic-rose px-2.5 text-[11px] font-medium text-white shadow-[0_0_16px_rgba(255,61,130,0.55)]'
                    : isAccessible
                    ? 'h-7 w-7 text-[11px] text-romantic-blush/70 hover:bg-white/10 hover:text-white'
                    : 'h-7 w-7 cursor-not-allowed text-romantic-blush/25'
                }`}
              >
                {isAccessible ? (
                  <span>{chapter.shortLabel}</span>
                ) : (
                  <Lock className="h-2.5 w-2.5" />
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => canGoNext && onNavigate(CHAPTERS[currentIdx + 1].id)}
          disabled={!canGoNext}
          aria-label="Next chapter"
          className="flex h-7 w-7 items-center justify-center rounded-full text-romantic-blush/85 transition hover:bg-romantic-pink/20 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </nav>
    </>
  );
};
