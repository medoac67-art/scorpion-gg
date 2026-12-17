import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        steam: {
          dark: '#171a21',
          bg: '#1b2838',
          card: '#2a475e',
          cardHover: '#316282',
          blue: '#66c0f4',
          lightBlue: '#c7d5e0',
          accent: '#00adee',
          discount: '#4c6b22',
          discountText: '#a4d007',
        },
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
} satisfies Config
