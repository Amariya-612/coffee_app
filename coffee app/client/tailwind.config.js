/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        espresso: {
          DEFAULT: '#2B1712',
          deep: '#2B1712',
          dark: '#3B241B',
          soft: '#4C3024',
        },
        coffee: '#3B241B',
        cream: {
          DEFAULT: '#F8F2E8',
          light: '#FCF9F4',
          warm: '#F3E9DB',
        },
        beige: '#E9DCCB',
        caramel: {
          DEFAULT: '#B87945',
          light: '#D39B62',
          dark: '#965F33',
        },
        gold: {
          DEFAULT: '#C9A15A',
          soft: '#E3C382',
          muted: '#DFBF80',
        },
        muted: '#78685C',
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 6px 24px -8px rgba(43, 23, 18, 0.12)',
        soft: '0 2px 12px -4px rgba(43, 23, 18, 0.08)',
        elevated: '0 16px 40px -12px rgba(43, 23, 18, 0.22)',
      },
      borderRadius: {
        xl2: '1.25rem',
        xl3: '1.75rem',
      },
    },
  },
  plugins: [],
};
