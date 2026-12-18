import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          bg: '#121212',
          dark: '#0d0d0d',
          surface: '#18181b',
          surfaceHover: '#222226',
          border: 'rgba(255, 255, 255, 0.08)',
          muted: '#f0f1f7',
          body: '#d0d1d7',
          subtle: '#8e919b',
          success: '#1c9749',
          danger: '#e11d48',
          warning: '#ffc107',
          teal: '#16b195',
          blue: '#3e62c0',
        },
        steam: {
          dark: '#0d0d0d',
          bg: '#121212',
          card: '#18181b',
          cardHover: '#222226',
          blue: '#f0f1f7',
          lightBlue: '#d0d1d7',
          accent: '#ffffff',
          discount: '#1c9749',
          discountText: '#f0f1f7',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
} satisfies Config
