/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"DM Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Fredoka"', '"DM Sans"', 'ui-rounded', 'sans-serif'],
      },
      colors: {
        ivory: '#FAF8F2',
        cream: {
          50: '#FDFCF9',
          100: '#FAF8F2',
          200: '#F1EDE2',
          300: '#E2DDD0',
        },
        forest: {
          50: '#EEF5F2',
          100: '#DCE9D8',
          200: '#BED6C0',
          300: '#8AB99E',
          400: '#497A6F',
          500: '#267B70',
          600: '#1F5C52',
          700: '#173C35',
          800: '#112E28',
          900: '#0B1F1B',
        },
        teal: {
          500: '#267B70',
          600: '#1F5C52',
        },
        sage: '#DCE9D8',
        terracotta: '#CB785F',
        sky: {
          100: '#E3F1F7',
          200: '#C4E2EF',
          300: '#92C7DF',
          400: '#5DA6C8',
          500: '#2E80A8',
          600: '#1E6184',
        },
        mint: {
          50: '#EFF6EE',
          100: '#DCE9D8',
          200: '#C3DBC0',
          300: '#9BC49B',
          400: '#65A479',
          500: '#267B70',
          600: '#173C35',
        },
        honey: {
          50: '#FDF8EB',
          100: '#FAF0D1',
          200: '#F6DC97',
          300: '#F2C56B',
          400: '#E5AE44',
          500: '#BD8620',
          600: '#8C6010',
        },
        sun: {
          100: '#FFF1C2',
          300: '#FFC438',
          400: '#F5B316',
          500: '#CE8E06',
          600: '#9E6B03',
        },
        coral: {
          50: '#FDF3F0',
          100: '#FCE3DC',
          200: '#F7C6B9',
          300: '#ECA99B',
          400: '#E08370',
          500: '#C9634F',
          600: '#A54837',
          700: '#823628',
        },
      },
      boxShadow: {
        soft: '0 2px 12px -2px rgba(7, 61, 50, 0.06), 0 1px 3px rgba(7, 61, 50, 0.04)',
        card: '0 6px 22px -6px rgba(7, 61, 50, 0.10), 0 1px 3px rgba(7, 61, 50, 0.05)',
        float: '0 14px 34px -8px rgba(7, 61, 50, 0.16)',
      },
      keyframes: {
        bob: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-5px)' },
        },
        popIn: {
          '0%': { opacity: '0', transform: 'scale(0.96) translateY(6px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
      },
      animation: {
        bob: 'bob 3.2s ease-in-out infinite',
        'pop-in': 'popIn 0.25s ease-out both',
      },
    },
  },
  plugins: [],
};
