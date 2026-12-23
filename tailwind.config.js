/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bg: {
          main: '#090B16',
          secondary: '#111528',
        },
        brand: {
          purple: '#8B5CF6',
          cyan: '#06B6D4',
        },
        status: {
          success: '#22C55E',
          danger: '#EF4444',
          warning: '#F59E0B',
        },
        txt: {
          primary: '#F8FAFC',
          secondary: '#94A3B8',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Space Grotesk', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        glowPurple: '0 0 24px -4px rgba(139, 92, 246, 0.45)',
        glowCyan: '0 0 24px -4px rgba(6, 182, 212, 0.4)',
        glowGreen: '0 0 20px -4px rgba(34, 197, 94, 0.4)',
        glowRed: '0 0 20px -4px rgba(239, 68, 68, 0.4)',
      },
    },
  },
  plugins: [],
};