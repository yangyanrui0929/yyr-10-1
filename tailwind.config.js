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
        dish: {
          bg: '#0a0f1a',
          surface: '#111827',
          border: '#1e293b',
          glow: '#00e5a0',
        },
        bio: {
          green: '#00e5a0',
          pink: '#ff3366',
          blue: '#4dc9f6',
          amber: '#f5a623',
          purple: '#a855f7',
          salmon: '#ff8a80',
        },
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'monospace'],
        sans: ['Noto Sans SC', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
