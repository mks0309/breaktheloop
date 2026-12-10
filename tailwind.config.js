/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#08080A',
        charcoal: '#111115',
        surface: '#16161B',
        lime: {
          electric: 'rgb(var(--accent-rgb) / <alpha-value>)',
          dim: 'rgb(var(--accent-rgb) / 0.8)',
        },
        ink: {
          primary: '#F4F4F0',
          muted: '#8A8A94',
          faint: '#4A4A54',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      letterSpacing: {
        tightest: '-0.04em',
        widest: '0.2em',
      },
    },
  },
  plugins: [],
};
