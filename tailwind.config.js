/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      keyframes: {
        'from-right': { from: { opacity: '0', transform: 'translateX(40px)' }, to: { opacity: '1', transform: 'none' } },
        'from-left': { from: { opacity: '0', transform: 'translateX(-40px)' }, to: { opacity: '1', transform: 'none' } },
        'verse-out': { from: { opacity: '1', transform: 'none' }, to: { opacity: '0', transform: 'translateY(-12px)' } },
        'verse-in': { from: { opacity: '0', transform: 'translateY(12px)' }, to: { opacity: '1', transform: 'none' } },
      },
      animation: { 'from-right': 'from-right 300ms ease-out', 'from-left': 'from-left 300ms ease-out', 'verse-out': 'verse-out 800ms linear forwards', 'verse-in': 'verse-in 900ms linear 700ms both' },
      fontFamily: {
        sans: ['Figtree', 'system-ui', 'sans-serif'],
        display: ['"Bricolage Grotesque"', 'Figtree', 'system-ui', 'sans-serif'],
      },
      colors: {
        ground: '#F7F6F3',
        ink: '#1A1A1A',
        muted: '#5F5E5A',
        line: '#E6E3DD',
        soft: '#EFEDE8',
        accent: { DEFAULT: '#2B4C7E', dark: '#1B3357', tint: '#E4E9F2' },
        give: { DEFAULT: '#1E7A4C', tint: '#E3F1E8' },
        'sunday-service': '#3B82F6',
        'bible-study': '#10B981',
        'choir-practice': '#8B5CF6',
        'prayer-meeting': '#F59E0B',
        'youth-group': '#EC4899',
        'outreach': '#14B8A6',
        'special-event': '#EAB308',
        'ceremony': '#EF4444',
        'committee': '#6B7280',
      },
    },
  },
  plugins: [],
}
