/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cardano: {
          blue: '#0033AD',
          light: '#E6F3FF',
          dark: '#001A5C'
        },
        gift: {
          gold: '#FFD700',
          red: '#DC2626',
          green: '#059669'
        }
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out'
      }
    },
  },
  plugins: [],
}