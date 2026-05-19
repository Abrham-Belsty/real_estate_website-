/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        gold: { DEFAULT: '#B8860B', light: '#D4A017', dark: '#8B6508', pale: '#F5E6B8' },
        navy: { DEFAULT: '#0A1128', light: '#0F1A3E', card: '#111827', deep: '#060D1F' },
        emerald: { DEFAULT: '#10B981' },
      },
      fontFamily: {
        heading: ['"Playfair Display"', 'Georgia', 'serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-gold': 'linear-gradient(135deg, #B8860B 0%, #D4A017 50%, #B8860B 100%)',
      },
      boxShadow: {
        'gold': '0 4px 24px rgba(184,134,11,0.25)',
        'gold-lg': '0 8px 40px rgba(184,134,11,0.35)',
        'dark': '0 4px 24px rgba(0,0,0,0.4)',
      },
      animation: {
        'fade-up': 'fadeUp .5s ease forwards',
        'fade-in': 'fadeIn .3s ease forwards',
        'float': 'float 3s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
