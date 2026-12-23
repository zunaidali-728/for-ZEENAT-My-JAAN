import type { ProposalConfig } from '../types/proposal';

/**
 * Centralized configuration for Our Little Universe.
 * Edit personal names, captions, letter text, proposal wording, and media paths here.
 *
 * Security note:
 * Do NOT place a plaintext passphrase in this file.
 * To change the secret passphrase, run:
 *   node scripts/hash-password.mjs "your-new-passphrase"
 * and paste the generated `salt` and `passwordHash` below.
 */
export const proposalConfig: ProposalConfig = {
  herName: 'Zeenat',
  yourName: 'Zunaid',
  proposalType: 'relationship',

  security: {
    salt: 'olu-2026-v1',
    passwordHash: '113501844973d12b930f8a59ccfba04d57e0556316b4049a4561ee7bf3eb1aa8',
    greeting: 'A private corner of the night sky, made only for you',
    hint: 'Hint: The month of our first conversation ♥',
    errorMessage: 'Not quite, sweetheart — try again whenever you’re ready. ♥',
    unlockSuccessMessage: 'Welcome home, Zeenat. ♥',
  },

  entrance: {
    heading: 'Welcome to Our Little World',
    subtitle: 'A little universe created just for you ♥',
    buttonLabel: 'Unlock My Heart ♥',
    inputPlaceholder: 'Enter the month...',
  },

  reveal: {
    eyebrow: 'Chapter I · The First Revelation',
    heading: 'I Have Something to Tell You...',
    scriptLine:
      'Some people enter our lives and slowly become our favorite part of every day.',
    bodyParagraph:
      'Before the world gets loud again, I wanted to make a quiet little place just for you — to slow down time, hold onto the warmth you bring into a room, and share something my heart has been wanting to say.',
    buttonLabel: 'Take a Little Journey With Me ♥',
  },

  memories: {
    eyebrow: 'Chapter II · Moments Kept Close',
    heading: 'Every Moment, A Little Piece of Us',
    subtitle: 'Some memories are too beautiful to stay only in photographs.',
    slideshowButtonLabel: 'Relive Our Moments ♥',
    disclaimerNote: 'Every quiet frame, kept close to my heart. ♥',
    items: [
      {
        id: 'memory-portrait',
        src: '/media/her-portrait.jpg',
        alt: 'A backlit portrait in an ivory saree with a gentle golden halo and soft smile',
        caption: 'Golden Light',
        rotation: -3.4,
        aspect: 'portrait',
      },
      {
        id: 'memory-2',
        src: '/media/scene-1a.jpg',
        alt: 'A warm glowing smile turning toward the camera with floating heart halo',
        caption: 'That Soft Glow',
        rotation: 2.2,
        aspect: 'landscape',
      },
      {
        id: 'memory-3',
        src: '/media/scene-2a.jpg',
        alt: 'Walking gracefully down the stairs under warm golden light',
        caption: 'Grace in Every Step',
        rotation: -2.0,
        aspect: 'portrait',
      },
      {
        id: 'memory-4',
        src: '/media/scene-3a.jpg',
        alt: 'Warm rose-lit close-up smile with heart halo',
        caption: 'My Favorite Smile',
        rotation: 3.1,
        aspect: 'landscape',
      },
    ],
  },

  cinema: {
    eyebrow: 'Chapter III · Particle Cinema',
    heading: 'A Story Made of Little Moments',
    subtitle:
      'Your video reimagined in glowing pixels, drifting light, and rose-gold embers — switch to the original clip anytime.',
    durationSeconds: 14.8,
    lyricCaption: '“Unka unse zyada kasam se, koi khaas hi nahi hai...”',
    fallbackVideoUrl: '/media/our-story-upright.mp4',
    originalVideoUrl: '/media/our-story-original.mp4',
    audioUrl: '/media/our-story-audio.mp3',
    scenes: [
      {
        id: 'scene-shimmer',
        title: 'Warm Light & First Smile',
        subtitle: 'Swirling amber shimmer arcs dissolving into glowing rose pixels',
        start: 0.0,
        end: 6.22,
        frames: ['/media/scene-1a.jpg', '/media/scene-1b.jpg'],
        mode: 'shimmer',
        tint: 'rgba(255, 196, 138, 0.22)',
        accent: '#FF8DB4',
        orientation: 'landscape',
      },
      {
        id: 'scene-stairs',
        title: 'Stepping Into the Glow',
        subtitle: 'Graceful motion down the stairs under diagonal champagne light streaks',
        start: 6.22,
        end: 9.56,
        frames: ['/media/scene-2a.jpg', '/media/scene-2b.jpg'],
        mode: 'staircase',
        tint: 'rgba(245, 208, 155, 0.2)',
        accent: '#F5D09B',
        orientation: 'portrait',
      },
      {
        id: 'scene-sunset',
        title: 'Rose-Lit Silence',
        subtitle: 'Golden bloom flash softening into warm coral dusk and drifting heart lights',
        start: 9.56,
        end: 14.8,
        frames: ['/media/scene-3a.jpg', '/media/scene-3b.jpg'],
        mode: 'sunset',
        tint: 'rgba(255, 92, 118, 0.26)',
        accent: '#FF3D82',
        orientation: 'landscape',
      },
    ],
  },

  letter: {
    eyebrow: 'Chapter IV · From My Heart',
    heading: "Words I Couldn't Always Say",
    subtitle: "Something I've been wanting to tell you...",
    envelopeLabel: 'Tap the seal to open your letter',
    salutation: 'My Dearest Zeenat,',
    paragraphs: [
      'I have been holding onto these feelings quietly for a while, trying to find words gentle enough and honest enough to do you justice. Somehow, even without saying everything out loud, you have become someone truly special to me.',
      'There is a quiet grace in the way you carry yourself — a warmth in your smile, a softness in the way you light up ordinary moments. Without even trying, you make the day feel lighter and a little more worth slowing down for.',
      'I did not build this little universe just to impress you. I made it so you would have a quiet corner that belongs only to you — a place where I could finally tell you from the heart that I would love for us to begin something real, side by side.',
    ],
    closing: 'With all my heart,',
    signature: 'Zunaid ♥',
  },

  proposal: {
    eyebrow: 'Chapter V · The Heart of It All',
    preludeLines: [
      'Out of all the people in this world...',
      'My heart keeps choosing you.',
    ],
    question: 'Will You Be Mine? ♥',
    yesLabel: 'YES! ♥',
    thinkLabel: 'Let me think... ♥',
    thinkResponseTitle: 'No rush at all ♥',
    thinkResponseBody:
      "Take your time. My heart is here whenever you're ready. ♥",
    returnToQuestionLabel: 'Return to the question',
    celebrationTitle: 'You just made my world a little more beautiful. ♥',
    celebrationSubtitle:
      "I can't wait to create countless beautiful memories with you.",
    celebrationFooter: 'Forever grateful for you. ♥',
  },

  music: {
    customTrackUrl: '',
    trackLabel: 'Story Audio',
    ambientLabel: 'Soft Piano Glow',
    storyTrackUrl: '/media/our-story-audio.mp3',
    defaultVolume: 0.42,
  },
};
