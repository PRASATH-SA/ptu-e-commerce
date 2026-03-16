/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Lato', 'system-ui', 'sans-serif'],
        display: ['Lato', 'system-ui', 'sans-serif'],
        serif: ['Georgia', 'serif'],
      },
      colors: {
        // PTU-inspired: navy primary, gold accent (https://ptuniv.edu.in/)
        ptu: {
          navy: '#0c2340',
          'navy-light': '#1e3a5f',
          'navy-dark': '#061528',
          gold: '#c9a227',
          'gold-light': '#d4af37',
          'gold-dark': '#9a7b1a',
          white: '#ffffff',
          offwhite: '#f8f9fa',
        },
        brand: {
          50: '#e8eef4',
          100: '#c5d4e4',
          200: '#9eb8d2',
          300: '#769cbf',
          400: '#5887b1',
          500: '#0c2340',
          600: '#0a1f38',
          700: '#081a30',
          800: '#061528',
          900: '#041020',
        },
        accent: {
          50: '#fdf8e8',
          100: '#f9ecc2',
          200: '#f5df99',
          300: '#d4af37',
          400: '#c9a227',
          500: '#b8860b',
          600: '#9a7b1a',
        },
        surface: {
          50: '#f8f9fa',
          100: '#f1f3f5',
          200: '#e2e6ea',
          300: '#cbd5e1',
          800: '#1e3a5f',
          900: '#0c2340',
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp: { '0%': { opacity: '0', transform: 'translateY(12px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
      },
      boxShadow: {
        soft: '0 4px 20px -2px rgba(12,35,64,0.08), 0 2px 8px -2px rgba(0,0,0,0.04)',
        card: '0 1px 3px rgba(12,35,64,0.06), 0 4px 12px rgba(0,0,0,0.04)',
      },
    },
  },
  plugins: [],
};
