# Our Little Universe ♥

An interactive six-chapter romantic digital proposal experience crafted with React, TypeScript, Tailwind CSS, Framer Motion, and custom HTML5 Canvas particle/pixel animation engines.

## Quick Start

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Personalizing Your Universe

All names, captions, letter text, proposal question, photos, video, and soundtrack settings live in a single file:

- `src/config/proposalConfig.ts`

### Changing the Secret Passphrase

No plaintext password is stored in frontend source code — the entrance verifies a salted **SHA-256 hash** via Web Crypto API.

To set your own passphrase:

```bash
node scripts/hash-password.mjs "your-secret-phrase"
```

Then copy the printed `salt` and `passwordHash` into `proposalConfig.security`.

*(Initial demo passphrase hash corresponds to `myheart` — be sure to change it before sharing!)*

### Adding Your Own Photographs

Drop your photos into `public/media/` and update `proposalConfig.memories.items` with each image path and caption.

### Cinematic Story Video (`VID-20261102-WA0029.mp4`)

The uploaded source video has been inspected scene-by-scene and transformed into a **code-driven Particle Cinema** inside `src/components/CinematicVideoSection.tsx`:

- **Scene 1 (`0:00 – 0:06`)**: Warm golden shimmer, swirling curved light arcs, heart-halo crown particles, and pixel reconstruction.
- **Scene 2 (`0:06 – 0:09`)**: Upright staircase descent with diagonal champagne light streaks.
- **Flash Cut (`0:09.56`)**: Golden-white bloom flash washing into warm rose-coral dusk.
- **Scene 3 (`0:09 – 0:14.8`)**: Rose-lit smile, floating heart-halo glow, and slow midnight fade.

An upright-corrected fallback video (`public/media/our-story-upright.mp4`) and extracted audio track (`public/media/our-story-audio.mp3`) are included right alongside the Particle Cinema switcher.
