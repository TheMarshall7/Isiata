import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/trainer/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        background: '#020202',
        surface: '#0A0A0A',
        'surface-raised': '#111111',
        'surface-overlay': '#161616',
        border: 'rgba(255, 255, 255, 0.1)',
        // Brand Core color roles
        void: '#020202',
        energy: { DEFAULT: '#D9772B', deep: '#9A4A16', light: '#F0A35E' }, // burnt orange / amber (Tsukuyomi)
        gold: { DEFAULT: '#ece3d7', light: '#f7f2ea', deep: '#d4c8b8' }, // brand cream gold
        ethereal: '#ece3d7',
      },
      // Text only: the darker zinc greys are too dim to read on near-black.
      textColor: {
        zinc: { 500: '#a3a3ac', 600: '#93939c', 700: '#7d7d86' },
      },
      fontFamily: {
        sans: ['var(--font-isiata)', 'system-ui', 'sans-serif'],
        display: ['var(--font-isiata-wide)', 'system-ui', 'sans-serif'],
        spaced: ['var(--font-isiata-spaced)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-isiata-mono)', 'ui-monospace', 'monospace'],
        geist: ['system-ui', 'sans-serif'],
      },
      animation: {
        'reveal': 'reveal 1s cubic-bezier(0.2, 0.8, 0.2, 1) both',
        'border-beam': 'border-beam 4s linear infinite',
        'fade-in': 'fade-in 0.3s ease-out',
        'fade-in-up': 'fade-in-up 0.6s ease-out',
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'slide-in-right': 'slide-in-right 0.3s ease-out',
        'slide-up': 'slide-up 0.4s cubic-bezier(0.2, 0.8, 0.2, 1)',
      },
      keyframes: {
        reveal: {
          '0%': {
            opacity: '0',
            transform: 'translateY(24px)',
            filter: 'blur(8px)'
          },
          '100%': {
            opacity: '1',
            transform: 'translateY(0)',
            filter: 'blur(0)'
          },
        },
        'border-beam': {
          '0%': { transform: 'translate(-50%, -50%) rotate(0deg)' },
          '100%': { transform: 'translate(-50%, -50%) rotate(360deg)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'fade-in-up': {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'pulse-glow': {
          '0%, 100%': { opacity: '0.5' },
          '50%': { opacity: '0.85' },
        },
        'slide-up': {
          '0%': { transform: 'translateY(24px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        'slide-in-right': {
          '0%': { transform: 'translateX(100%)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
export default config
