/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      colors: {
        canvas: 'var(--canvas)',
        card: 'var(--card)',
        surface: 'var(--surface)',
        'surface-hover': 'var(--surface-hover)',
        'input-bg': 'var(--input)',
        hairline: 'var(--border)',
        'hairline-strong': 'var(--border-strong)',
        ink: 'var(--ink)',
        'ink-inv': 'var(--ink-inv)',
        muted: 'var(--muted)',
        subtle: 'var(--subtle)',
        accent: 'var(--accent)',
        'accent-tint': 'var(--accent-tint)',
        'accent-hover': 'var(--accent-hover)',
        'accent-ink': 'var(--accent-ink)',
        bolt: 'var(--bolt)',
        'bolt-ink': 'var(--bolt-ink)',
        'bolt-soft': 'var(--bolt-soft)',
        'bolt-border': 'var(--bolt-border)',
        emerald: 'var(--emerald)',
        'emerald-ink': 'var(--emerald-ink)',
        'emerald-soft': 'var(--emerald-soft)',
        danger: 'var(--danger)',
        'danger-soft': 'var(--danger-soft)',
      },
    },
  },
  plugins: [],
};
