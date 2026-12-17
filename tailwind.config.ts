import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        steam: {
          dark: 'rgb(var(--color-dark) / <alpha-value>)',
          bg: 'rgb(var(--color-bg) / <alpha-value>)',
          card: 'rgb(var(--color-card) / <alpha-value>)',
          cardHover: 'rgb(var(--color-card-hover) / <alpha-value>)',
          blue: 'rgb(var(--color-blue) / <alpha-value>)',
          lightBlue: 'rgb(var(--color-light-blue) / <alpha-value>)',
          accent: 'rgb(var(--color-accent) / <alpha-value>)',
          discount: 'rgb(var(--color-discount) / <alpha-value>)',
          discountText: 'rgb(var(--color-discount-text) / <alpha-value>)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
} satisfies Config
