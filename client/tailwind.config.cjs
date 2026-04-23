module.exports = {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        heading: ['Syne', 'sans-serif'],
        body: ['DM Sans', 'sans-serif'],
      },
      colors: {
        bgPrimary: '#060d1a',
        bgSurface: '#0d1829',
        bgCard: '#111f35',
        accentGreen: '#00e5a0',
        accentRed: '#ff4444',
        accentOrange: '#ff8c42',
        accentYellow: '#ffd166',
        accentBlue: '#38bdf8',
        textPrimary: '#e8f0fe',
        textMuted: '#64748b',
      },
    },
  },
  plugins: [],
};
