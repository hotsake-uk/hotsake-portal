/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./components/**/*.{ts,tsx}",
    "./routes/**/*.{ts,tsx}",
    "./server.ts",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        'dark-bg': '#2a2a2a',
        'dark-sidebar': '#1a1a1a',
        'dark-text': '#e0e0e0',
        'dark-muted': '#999999',
        'accent-red': '#ef4444',
        'accent-teal': '#4ECDC4',
        'accent-yellow': '#FFD93D',
        'accent-navy': '#2A3D66',
        'accent-coral': '#FF6B6B',
        'accent-sage': '#95B99C',
      },
      fontFamily: {
        'spectral': ['Spectral', 'Georgia', 'serif'],
        'mono': ['Fira Code', 'monospace'],
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        }
      }
    },
  },
  plugins: [],
}