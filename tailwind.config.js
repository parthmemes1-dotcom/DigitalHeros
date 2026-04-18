/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#e8f5f1',
          100: '#c3e6da',
          200: '#9dd6c2',
          300: '#72c4a7',
          400: '#4db791',
          500: '#1D9E75', // primary green
          600: '#0F6E56',
          700: '#085041',
          800: '#04342C',
          900: '#021a16',
        },
        gold: {
          400: '#EF9F27',
          500: '#BA7517',
          600: '#854F0B',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Syne', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
    },
  },
  plugins: [],
}
