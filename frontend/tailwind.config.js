/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        carbon: {
          950: '#060709',
          900: '#0d0f12',
          800: '#14181d',
          700: '#1e232b',
          600: '#2b323d'
        },
        tuner: {
          neon: '#00F0FF',
          crimson: '#FF2A54',
          amber: '#FFB800',
          lime: '#39FF14',
          purple: '#9D00FF'
        }
      },
      fontFamily: {
        sans: [
          'Inter',
          'Noto Sans',
          'Noto Sans Devanagari',
          'Noto Sans Bengali',
          'Noto Sans Tamil',
          'Noto Sans Telugu',
          'Noto Sans Gurmukhi',
          'Noto Sans Gujarati',
          'Noto Sans Kannada',
          'Noto Sans Malayalam',
          'Noto Sans Odia',
          'Noto Sans Ol Chiki',
          'Noto Sans Meetei Mayek',
          'Noto Nastaliq Urdu',
          'system-ui',
          'sans-serif'
        ]
      },
      backdropBlur: {
        '2xl': '20px',
        '3xl': '30px'
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow-sweep': 'sweep 2s ease-in-out infinite',
      },
      keyframes: {
        sweep: {
          '0%, 100%': { opacity: '0.4', transform: 'scale(1)' },
          '50%': { opacity: '1', transform: 'scale(1.05)' },
        }
      }
    },
  },
  plugins: [],
};
