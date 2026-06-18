/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        neutral: {
          50: '#fafafa',
          100: '#f5f5f5',
          200: '#e5e5e5',
          300: '#d4d4d4',
          400: '#a3a3a3',
          500: '#737373',
          600: '#525252',
          700: '#404040',
          800: '#262626',
          900: '#171717',
          950: '#0a0a0a',
        },
        // Sophisticated indigo accent (replaces generic blue)
        accent: {
          50: '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366f1', // Indigo 500
          600: '#4f46e5', // Indigo 600
          700: '#4338ca', // Indigo 700
          800: '#3730a3', // Indigo 800
          900: '#312e81', // Indigo 900
        }
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      fontSize: {
        // Semantic typography scale
        'display': ['32px', { lineHeight: '1.2', letterSpacing: '-0.5px', fontWeight: '700' }],
        'h1': ['24px', { lineHeight: '1.3', letterSpacing: '-0.3px', fontWeight: '600' }],
        'h2': ['20px', { lineHeight: '1.35', letterSpacing: '-0.2px', fontWeight: '600' }],
        'h3': ['18px', { lineHeight: '1.4', letterSpacing: '0', fontWeight: '500' }],
        'body-large': ['16px', { lineHeight: '1.6', letterSpacing: '0', fontWeight: '400' }],
        'body': ['15px', { lineHeight: '1.6', letterSpacing: '0', fontWeight: '400' }],
        'small': ['14px', { lineHeight: '1.5', letterSpacing: '0', fontWeight: '400' }],
        'caption': ['13px', { lineHeight: '1.4', letterSpacing: '0.2px', fontWeight: '500' }],
        'micro': ['12px', { lineHeight: '1.4', letterSpacing: '0.3px', fontWeight: '500' }],
      },

    },
  },
  plugins: [],
}
