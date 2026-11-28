import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        surface: '#F4F4F2',
        'surface-alt': '#EAEAE6',
        'surface-card': '#FFFFFF',
        ink: '#18191B',
        'ink-muted': '#6E7175',
        hardware: '#232528',
        signal: '#FF5500',
        'signal-hover': '#E04B00',
        'led-amber': '#F59E0B',
        'led-cyan': '#06B6D4',
        line: '#D8D8D3',
      },
      fontFamily: {
        display: ['Michroma', 'sans-serif'],
        sans: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
        oled: ['Silkscreen', 'monospace'],
      },
    },
  },
  plugins: [],
} satisfies Config
