/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          charcoal: '#101820',
          charcoalLight: '#1B2632',
          gold: '#D8A84E',
          goldHover: '#C4953B',
          goldSoft: '#F6EEDB',
          bg: '#F5F6F7',
          text: '#222222',
          muted: '#5A636E',
          border: '#E4E7EB',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Poppins', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Poppins', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 2px 12px rgba(16, 24, 32, 0.06)',
        cardHover: '0 10px 28px rgba(16, 24, 32, 0.11)',
        nav: '0 2px 16px rgba(16, 24, 32, 0.08)',
      },
    },
  },
  plugins: [],
};
