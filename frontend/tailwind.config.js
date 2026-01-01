module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        ripple: {
          light: '#4FC3F7',
          DEFAULT: '#29B6F6',
          default: '#29B6F6',
          dark: '#0288D1',
          darker: '#01579B',
        },
      },
      backgroundImage: {
        'gradient-ripple': 'linear-gradient(135deg, #4FC3F7 0%, #0288D1 100%)',
      },
    },
  },
  plugins: [],
}

