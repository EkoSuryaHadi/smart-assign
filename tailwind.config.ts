import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        glass: {
          surface: 'var(--glass-bg-surface)',
          elevated: 'var(--glass-bg-elevated)',
          overlay: 'var(--glass-bg-overlay)',
          border: 'var(--glass-border)',
          'border-strong': 'var(--glass-border-strong)',
        },
        accent: {
          primary: 'var(--accent-primary)',
          safety: 'var(--accent-safety)',
          success: 'var(--accent-success)',
          danger: 'var(--accent-danger)',
          warning: 'var(--accent-warning)',
        },
        text: {
          primary: 'var(--text-primary)',
          secondary: 'var(--text-secondary)',
          muted: 'var(--text-muted)',
          inverse: 'var(--text-inverse)',
        },
      },
      backdropBlur: {
        glass: 'var(--glass-blur)',
        'glass-heavy': 'var(--glass-blur-heavy)',
      },
      borderRadius: {
        glass: 'var(--radius-glass)',
        'glass-lg': 'var(--radius-glass-lg)',
        'glass-xl': 'var(--radius-glass-xl)',
        'glass-2xl': 'var(--radius-glass-2xl)',
      },
      boxShadow: {
        'glass-sm': 'var(--shadow-glass-sm)',
        'glass': 'var(--shadow-glass)',
        'glass-lg': 'var(--shadow-glass-lg)',
        'glass-xl': 'var(--shadow-glass-xl)',
        'glow-primary': 'var(--shadow-glow-primary)',
        'glow-safety': 'var(--shadow-glow-safety)',
        'glow-success': 'var(--shadow-glow-success)',
      },
      transitionTimingFunction: {
        "out-custom": "cubic-bezier(0.23, 1, 0.32, 1)",
        "in-out-custom": "cubic-bezier(0.77, 0, 0.175, 1)",
        "drawer": "cubic-bezier(0.32, 0.72, 0, 1)"
      },
      animation: {
        'in': 'animate-in 200ms cubic-bezier(0.23, 1, 0.32, 1)',
        'fade-in': 'fade-in 150ms ease-out',
        'slide-down': 'slide-in-from-top 200ms cubic-bezier(0.23, 1, 0.32, 1)',
      },
    }
  },
  plugins: []
};

export default config;
