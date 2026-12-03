/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        deep: {
          DEFAULT: '#1B5E20',
          50: '#EEF7EE',
          100: '#D4ECD5',
          200: '#A9D9AC',
          500: '#2E7D32',
          600: '#1B5E20',
          700: '#144918',
          800: '#0D3813',
        },
        fresh: {
          DEFAULT: '#4CAF50',
          light: '#66BB6A',
          dark: '#388E3C',
          50: '#F1F8E9',
          100: '#DCEDC8',
        },
        harvest: {
          DEFAULT: '#F9A825',
          light: '#FBC02D',
          dark: '#F57F17',
          50: '#FFF8E1',
          100: '#FFECB3',
        },
        soil: {
          DEFAULT: '#5D4037',
          light: '#795548',
          muted: '#8D6E63',
          dark: '#3E2723',
          50: '#F5EFEA',
        },
        cream: {
          DEFAULT: '#FFF8E7',
          soft: '#FFFDF7',
          warm: '#F7EED7',
          dark: '#EDE0C4',
        },
        card: '#FFFFFF',
      },
      fontFamily: {
        heading: ['Poppins', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '16px',
        '3xl': '24px',
        '4xl': '32px',
      },
      boxShadow: {
        'soft': '0 6px 24px -4px rgba(93, 64, 55, 0.08), 0 2px 8px -2px rgba(27, 94, 32, 0.05)',
        'soft-lg': '0 14px 36px -6px rgba(27, 94, 32, 0.14), 0 6px 14px -4px rgba(93, 64, 55, 0.08)',
        'card': '0 4px 20px -2px rgba(93, 64, 55, 0.07), 0 1px 4px rgba(27, 94, 32, 0.04)',
        'card-hover': '0 16px 36px -8px rgba(27, 94, 32, 0.16), 0 6px 16px -4px rgba(93, 64, 55, 0.08)',
        'glow-green': '0 8px 24px -4px rgba(76, 175, 80, 0.35)',
        'glow-gold': '0 8px 24px -4px rgba(249, 168, 37, 0.38)',
        'nav-glass': '0 8px 32px -4px rgba(27, 94, 32, 0.1), 0 2px 8px rgba(93, 64, 55, 0.05)',
      },
      backgroundImage: {
        'earthy-gradient': 'linear-gradient(135deg, #FFF8E7 0%, #F7EED7 55%, #EFF7EC 100%)',
        'forest-gradient': 'linear-gradient(135deg, #1B5E20 0%, #2E7D32 60%, #4CAF50 100%)',
        'harvest-gradient': 'linear-gradient(135deg, #F9A825 0%, #FBC02D 100%)',
      },
    },
  },
  plugins: [],
};
