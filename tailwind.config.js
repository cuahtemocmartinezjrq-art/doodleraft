/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Nunito"', 'ui-rounded', 'system-ui', 'sans-serif'],
        display: ['"Fredoka"', '"Nunito"', 'ui-rounded', 'sans-serif'],
      },
      colors: {
        ivory: '#FFF9EE',
        cream: {
          50: '#FFFCF5',
          100: '#FFF9EE',
          200: '#F6EFE0',
          300: '#E8DEC8',
        },
        forest: {
          50: '#ECF5F2',
          100: '#DDF1DB',
          200: '#BCE0BC',
          300: '#89C598',
          400: '#3D8C7D',
          500: '#006B60',
          600: '#055449',
          700: '#073D32',
          800: '#052E25',
          900: '#031F19',
        },
        teal: {
          500: '#006B60',
          600: '#055449',
        },
        sage: '#DDF1DB',
        sky: {
          100: '#DDF2FC',
          200: '#BCE3F7',
          300: '#8CCCEB',
          400: '#55B0DE',
          500: '#2E8EC2',
          600: '#1E6E9B',
        },
        mint: {
          50: '#EEF8ED',
          100: '#DDF1DB',
          200: '#C2E5C0',
          300: '#9AD49A',
          400: '#64B878',
          500: '#006B60',
          600: '#073D32',
        },
        honey: {
          50: '#FFF9E5',
          100: '#FFF1C2',
          200: '#FFE082',
          300: '#FFC438',
          400: '#F5B316',
          500: '#CE8E06',
          600: '#9E6B03',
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
