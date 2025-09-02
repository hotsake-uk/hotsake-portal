/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./templates/**/*.hbs",
    "./components/**/*.{ts,tsx}",
    "./routes/**/*.{ts,tsx}",
    "./server.ts",
    "./lib/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        // Semantic color names that reference CSS variables
        'background': 'var(--background)',
        'surface': 'var(--surface)',
        'card': 'var(--card)',
        'text-primary': 'var(--text-primary)',
        'text-secondary': 'var(--text-secondary)',
        'border': 'var(--border)',
        'hover': 'var(--hover)',
        'accent-primary': 'var(--accent-primary)',
        'accent-secondary': 'var(--accent-secondary)',
        'accent-warning': 'var(--accent-warning)',
        'accent-info': 'var(--accent-info)',
        'accent-muted': 'var(--accent-muted)',
        'accent-success': 'var(--accent-success)',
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