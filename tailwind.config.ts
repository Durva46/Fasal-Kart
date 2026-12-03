import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          900: 'rgb(var(--rgb-forest-900) / <alpha-value>)',
          700: 'rgb(var(--rgb-forest-700) / <alpha-value>)',
        },
        sage: {
          300: 'rgb(var(--rgb-sage-300) / <alpha-value>)',
        },
        ivory: {
          50: 'rgb(var(--rgb-ivory-50) / <alpha-value>)',
        },
        ink: {
          900: 'rgb(var(--rgb-ink-900) / <alpha-value>)',
        },
        stone: {
          500: 'rgb(var(--rgb-stone-500) / <alpha-value>)',
        },
        ochre: {
          500: 'rgb(var(--rgb-ochre-500) / <alpha-value>)',
        },
      },
      fontFamily: {
        display: ['"Fraunces"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'display-2xl': [
          'clamp(2.5rem, 7.5vw, 7.5rem)',
          { lineHeight: '0.98', letterSpacing: '-0.035em' },
        ],
        'display-xl': [
          'clamp(2.25rem, 6vw, 5.5rem)',
          { lineHeight: '1.02', letterSpacing: '-0.03em' },
        ],
        'display-lg': [
          'clamp(1.875rem, 4.5vw, 4.5rem)',
          { lineHeight: '1.06', letterSpacing: '-0.025em' },
        ],
        'display-md': [
          'clamp(1.75rem, 3vw, 3rem)',
          { lineHeight: '1.1', letterSpacing: '-0.02em' },
        ],
        'display-sm': [
          'clamp(1.375rem, 2vw, 2rem)',
          { lineHeight: '1.18', letterSpacing: '-0.015em' },
        ],
      },
      maxWidth: {
        editorial: '1280px',
      },
      spacing: {
        'section-sm': '72px',
        'section-lg': '120px',
      },
      borderRadius: {
        card: '12px',
        pill: '999px',
      },
      transitionTimingFunction: {
        editorial: 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
      transitionDuration: {
        500: '500ms',
        700: '700ms',
        900: '900ms',
      },
    },
  },
  plugins: [],
};

export default config;
