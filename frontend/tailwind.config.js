module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        obsidian: '#09090b',
        card: '#18181b',
        modal: '#121212',
        zest: { DEFAULT: '#f97316', hover: '#ea580c', glow: 'rgba(249,115,22,0.3)' },
        vitality: { DEFAULT: '#84cc16', fg: '#1a2e05' },
        berry: '#e11d48',
      },
      fontFamily: {
        heading: ['Manrope', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        data: ['Space Grotesk', 'monospace'],
      },
    },
  },
  plugins: [],
};
