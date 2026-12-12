/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        terracotta: {
          50: '#fdf4ef', 100: '#fbe5d8', 200: '#f5c7ae', 300: '#eea17c',
          400: '#e57a4f', 500: '#c8552b', 600: '#ad4422', 700: '#8c361d',
          800: '#6f2d1b', 900: '#5a2618',
        },
        saffron: {
          50: '#fffaeb', 100: '#fef0c7', 200: '#fddf8a', 300: '#fcc94d',
          400: '#fbb424', 500: '#e8960b', 600: '#c47006', 700: '#9c4f09',
          800: '#803e0f', 900: '#6a3410',
        },
        zellige: {
          50: '#effaf8', 100: '#d7f2ed', 200: '#b0e4db', 300: '#7ecfc3',
          400: '#4cb3a6', 500: '#1f7a72', 600: '#1a665f', 700: '#18524d',
          800: '#164340', 900: '#143936',
        },
        sand: {
          50: '#fbf8f3', 100: '#f5efe4', 200: '#eadfcb', 300: '#dccaa8',
          400: '#cbb084', 500: '#bc9967', 600: '#a8805a', 700: '#8c674c',
          800: '#735543', 900: '#5e4638',
        },
        ink: {
          50: '#f6f6f5', 100: '#e7e6e3', 200: '#d1cfc9', 300: '#b2aea5',
          400: '#8e897e', 500: '#736e63', 600: '#5e5a51', 700: '#4d4a43',
          800: '#33312d', 900: '#1f1e1b',
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 1px 2px rgba(31,30,27,0.04), 0 4px 12px rgba(31,30,27,0.06)',
        lift: '0 4px 8px rgba(31,30,27,0.06), 0 12px 28px rgba(31,30,27,0.10)',
      },
    },
  },
  plugins: [],
}
