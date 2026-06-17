/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        primary: {
          50: '#fdf2f2',
          100: '#fce4e4',
          200: '#f9c9c9',
          300: '#f4a3a3',
          400: '#ed6f6f',
          500: '#e14343',
          600: '#c92424',
          700: '#a81c1c',
          800: '#8B0000',
          900: '#6b0a0a',
          950: '#3b0303',
        },
        gold: {
          50: '#fefdf7',
          100: '#fcf9e7',
          200: '#f8f0c8',
          300: '#f2e3a0',
          400: '#e8ce6a',
          500: '#ddb844',
          600: '#D4AF37',
          700: '#a58425',
          800: '#7d631e',
          900: '#523f13',
          950: '#2a1f08',
        },
        success: {
          50: '#f0f4f4',
          100: '#dbe4e4',
          200: '#b8c9c9',
          300: '#8ea8a8',
          400: '#5f7f7f',
          500: '#2F4F4F',
          600: '#274242',
          700: '#1f3535',
          800: '#172828',
          900: '#0f1a1a',
          950: '#070d0d',
        },
        warning: {
          50: '#fff8f0',
          100: '#ffefd9',
          200: '#ffd9b0',
          300: '#ffbe7a',
          400: '#ffa044',
          500: '#FF8C00',
          600: '#e07a00',
          700: '#b36000',
          800: '#864800',
          900: '#593000',
          950: '#2d1800',
        },
      },
      fontFamily: {
        serif: ['"Noto Serif SC"', 'serif'],
        sans: ['"Noto Sans SC"', 'sans-serif'],
      },
      boxShadow: {
        'card': '0 4px 20px -4px rgba(0, 0, 0, 0.08)',
        'card-hover': '0 8px 30px -6px rgba(0, 0, 0, 0.12)',
        'inner-light': 'inset 0 2px 4px 0 rgba(255, 255, 255, 0.1)',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'slide-down': 'slideDown 0.3s ease-out',
        'pulse-soft': 'pulseSoft 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-soft': 'bounceSoft 1s ease-in-out infinite',
        'shimmer': 'shimmer 2s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideDown: {
          '0%': { transform: 'translateY(-20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.6' },
        },
        bounceSoft: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-5px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      borderRadius: {
        'lg': '8px',
        'xl': '12px',
        '2xl': '16px',
      },
    },
  },
  plugins: [],
};
