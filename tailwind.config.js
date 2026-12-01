/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brown: '#652B12',
        gold: '#F2AC18',
        cream: '#FFF8E5',
        leaf: '#4D9848',
        beige: '#F6E7BD',
        ink: '#29180F',
      },
      fontFamily: {
        heading: ['Poppins', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
      boxShadow: {
        card: '0 8px 24px rgba(41, 24, 15, 0.08)',
        soft: '0 4px 14px rgba(101, 43, 18, 0.08)',
      },
      borderRadius: {
        btn: '12px',
      },
    },
  },
  plugins: [],
};
