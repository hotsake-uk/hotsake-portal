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
        // Theme colors that reference CSS variables
        'theme-paper': 'var(--paper)',
        'theme-ink': 'var(--ink)',
        'theme-faded-ink': 'var(--faded-ink)',
        'theme-accent': 'var(--accent)',
        'theme-coral': 'var(--coral)',
        'theme-mint': 'var(--mint)',
        'theme-mustard': 'var(--mustard)',
        'theme-navy': 'var(--navy)',
        'theme-blush': 'var(--blush)',
        'theme-sage': 'var(--sage)',
        'theme-sand': 'var(--sand)',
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