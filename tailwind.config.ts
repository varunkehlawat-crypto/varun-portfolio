import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './frontend/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      screens: {
        xs: '475px',
      },
      fontFamily: {
        serif: ['var(--font-instrument-serif)', '"Times New Roman"', 'serif'],
        sans: ['var(--font-inter)', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['var(--font-jetbrains-mono)', 'JetBrains Mono', 'monospace'],
      },
      colors: {
        obsidian: '#070707',
        surface: '#0E0D0C',
        'surface-elevated': '#131210',
        cream: '#F4F1EA',
        stone: '#8E8880',
        unlit: '#35322F',
        ember: '#E8552E',
        'ember-hot': '#FF7849',
      },
    },
  },
  plugins: [],
};

export default config;
