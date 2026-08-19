/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    fontFamily: {
      sans: ['DM Sans', 'system-ui', '-apple-system', 'sans-serif'],
    },
    extend: {
      colors: {
        app: {
          background: 'var(--app-background)',
          surface: 'var(--app-surface)',
          surfaceAlt: 'var(--app-surface-alt)',
          panel: 'var(--app-panel)',
          border: 'var(--app-border)',
          text: 'var(--app-text)',
          softText: 'var(--app-soft-text)',
          mutedText: 'var(--app-muted-text)',
          primary: 'var(--app-primary)',
          accent: 'var(--app-accent)',
          danger: 'var(--app-danger)',
          success: 'var(--app-success)',
          clay: 'var(--app-clay)',
        },
      },
      boxShadow: {
        app: '8px 10px 24px rgba(185, 170, 150, 0.35), -6px -6px 16px #ffffff',
        skeuoOut: '8px 10px 20px rgba(185, 170, 150, 0.35), -6px -6px 16px #ffffff, inset 1px 1px 1px #ffffff',
        skeuoIn: 'inset 4px 4px 8px rgba(180, 165, 145, 0.35), inset -4px -4px 8px #ffffff',
        skeuoBtn: '4px 6px 14px rgba(217, 119, 6, 0.3), -2px -2px 6px #ffffff, inset 0px 1px 1px rgba(255, 255, 255, 0.5)',
        skeuoBtnActive: 'inset 3px 3px 6px rgba(0, 0, 0, 0.25), inset -2px -2px 4px rgba(255, 255, 255, 0.5)',
        skeuoGlow: '0 8px 24px rgba(224, 122, 95, 0.4)',
      },
    },
  },
  plugins: [],
}
