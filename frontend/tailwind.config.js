/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        vwo: {
          light: '#f8fafc',
          card: 'rgba(255, 255, 255, 0.7)',
          primary: '#3b82f6',
          secondary: '#10b981',
        }
      },
      backdropBlur: {
        xs: '2px',
      }
    },
  },
  plugins: [],
}
