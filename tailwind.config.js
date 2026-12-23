/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        midnight: '#080308',
        burgundy: {
          DEFAULT: '#190711',
          soft: '#240b19',
          deep: '#12040c',
        },
        romantic: {
          pink: '#FF3D82',
          rose: '#FF8DB4',
          blush: '#FFC2D9',
          champagne: '#F5D09B',
          gold: '#E5B874',
          cream: '#FFF5F8',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', '"Playfair Display"', 'Georgia', 'serif'],
        display: ['"Playfair Display"', '"Cormorant Garamond"', 'Georgia', 'serif'],
        script: ['"Great Vibes"', '"Allura"', 'cursive'],
        allura: ['"Allura"', '"Great Vibes"', 'cursive'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 30px rgba(255, 61, 130, 0.35)',
        'glow-lg': '0 0 60px rgba(255, 61, 130, 0.45), 0 0 120px rgba(255, 141, 180, 0.18)',
        'glow-soft': '0 0 24px rgba(255, 141, 180, 0.25)',
        'glow-gold': '0 0 32px rgba(245, 208, 155, 0.28)',
      },
      animation: {
        'pulse-slow': 'pulseSlow 4.2s ease-in-out infinite',
        'float-soft': 'floatSoft 6.5s ease-in-out infinite',
        'shimmer': 'shimmer 3.2s linear infinite',
      },
      keyframes: {
        pulseSlow: {
          '0%, 100%': { opacity: '0.72', transform: 'scale(1)' },
          '50%': { opacity: '1', transform: 'scale(1.045)' },
        },
        floatSoft: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% center' },
          '100%': { backgroundPosition: '200% center' },
        },
      },
    },
  },
  plugins: [],
};
