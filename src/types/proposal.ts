export type SectionId =
  | 'entrance'
  | 'reveal'
  | 'memories'
  | 'cinema'
  | 'letter'
  | 'proposal';

export interface MemoryItem {
  id: string;
  src: string;
  alt: string;
  caption: string;
  note?: string;
  rotation: number;
  aspect?: 'landscape' | 'portrait';
}

export interface CinemaScene {
  id: string;
  title: string;
  subtitle: string;
  start: number;
  end: number;
  frames: string[];
  mode: 'shimmer' | 'staircase' | 'sunset';
  tint: string;
  accent: string;
  orientation: 'landscape' | 'portrait';
}

export interface ProposalConfig {
  herName: string;
  yourName: string;
  proposalType: 'relationship' | 'custom';
  security: {
    salt: string;
    passwordHash: string;
    greeting: string;
    hint: string;
    errorMessage: string;
    unlockSuccessMessage: string;
  };
  entrance: {
    heading: string;
    subtitle: string;
    buttonLabel: string;
    inputPlaceholder: string;
  };
  reveal: {
    eyebrow: string;
    heading: string;
    scriptLine: string;
    bodyParagraph: string;
    buttonLabel: string;
  };
  memories: {
    eyebrow: string;
    heading: string;
    subtitle: string;
    slideshowButtonLabel: string;
    disclaimerNote: string;
    items: MemoryItem[];
  };
  cinema: {
    eyebrow: string;
    heading: string;
    subtitle: string;
    durationSeconds: number;
    lyricCaption: string;
    fallbackVideoUrl: string;
    originalVideoUrl: string;
    audioUrl: string;
    scenes: CinemaScene[];
  };
  letter: {
    eyebrow: string;
    heading: string;
    subtitle: string;
    envelopeLabel: string;
    salutation: string;
    paragraphs: string[];
    closing: string;
    signature: string;
  };
  proposal: {
    eyebrow: string;
    preludeLines: string[];
    question: string;
    yesLabel: string;
    thinkLabel: string;
    thinkResponseTitle: string;
    thinkResponseBody: string;
    returnToQuestionLabel: string;
    celebrationTitle: string;
    celebrationSubtitle: string;
    celebrationFooter: string;
  };
  music: {
    /**
     * Leave empty to use the built-in soft romantic ambient piano synthesizer
     * (works offline with zero broken audio links), or point to an MP3 in /public/media/
     * such as '/media/our-story-audio.mp3'.
     */
    customTrackUrl: string;
    trackLabel: string;
    ambientLabel: string;
    storyTrackUrl: string;
    defaultVolume: number;
  };
}
