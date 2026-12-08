/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // ============================================================
        // Modern Academic Blue — Direction B
        // All scale tokens point to CSS variables defined in index.css
        // so redefining them under `.dark` re-themes every consumer.
        // ============================================================

        // ---- New semantic tokens (preferred for redesigned UI) ----
        primary: {
          DEFAULT: 'var(--primary)',
          50: '#EFF6FF',
          100: '#DBEAFE',
          200: '#BFDBFE',
          300: '#93C5FD',
          400: '#60A5FA',
          500: '#3B82F6',
          600: '#2563EB',
          700: '#1D4ED8',
          800: '#1E40AF',
          900: '#1E3A8A',
        },
        secondary: {
          DEFAULT: 'var(--secondary)',
          50: '#EEF2FF',
          100: '#E0E7FF',
          200: '#C7D2FE',
          300: '#A5B4FC',
          400: '#818CF8',
          500: '#6366F1',
          600: '#4F46E5',
          700: '#4338CA',
          800: '#3730A3',
          900: '#312E81',
        },
        background: 'var(--background)',
        surface: 'var(--surface)',
        accent: 'var(--accent)',

        // ---- Legacy token names remapped to the new palette ----
        // forest-* → primary blue scale
        forest: {
          50: 'var(--forest-50)',
          100: 'var(--forest-100)',
          200: 'var(--forest-200)',
          300: 'var(--forest-300)',
          400: 'var(--forest-400)',
          500: 'var(--forest-500)',
          600: 'var(--forest-600)',
          700: 'var(--forest-700)',
          800: 'var(--forest-800)',
          900: 'var(--forest-900)',
        },
        // terra-* → secondary indigo scale
        terra: {
          50: 'var(--terra-50)',
          100: 'var(--terra-100)',
          200: 'var(--terra-200)',
          300: 'var(--terra-300)',
          400: 'var(--terra-400)',
          500: 'var(--terra-500)',
          600: 'var(--terra-600)',
          700: 'var(--terra-700)',
          800: 'var(--terra-800)',
          900: 'var(--terra-900)',
        },
        // ivory-* → neutral background scale
        ivory: {
          50: 'var(--ivory-50)',
          100: 'var(--ivory-100)',
          200: 'var(--ivory-200)',
          300: 'var(--ivory-300)',
          400: 'var(--ivory-400)',
          500: 'var(--ivory-500)',
        },
        // sage-* → accent cyan scale
        sage: {
          50: 'var(--sage-50)',
          100: 'var(--sage-100)',
          200: 'var(--sage-200)',
          300: 'var(--sage-300)',
          400: 'var(--sage-400)',
          500: 'var(--sage-500)',
        },
        cream: 'var(--cream)',

        // ---- Base surface / text tokens ----
        white: '#FFFFFF',
        gray: 'var(--mute)',
        // ink uses an RGB triplet so `bg-ink/30` still works
        ink: 'rgb(var(--ink-rgb) / <alpha-value>)',
        mute: 'var(--mute)',
        border: 'var(--border-color)',

        // ---- Semantic status (unchanged meaning, modern palette) ----
        success: { light: '#DCFCE7', dark: '#16A34A', text: '#15803D' },
        error: { light: '#FEE2E2', dark: '#DC2626', text: '#B91C1C' },
        warning: { light: '#FEF3C7', dark: '#D97706', text: '#B45309' },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        serif: ['"SF Pro Display"', '"Inter"', 'Georgia', 'serif'],
        display: ['"SF Pro Display"', '"Inter"', 'Georgia', 'serif'],
        body: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      fontSize: {
        'display-xl': ['2.75rem', { lineHeight: '3.25rem', fontWeight: '700', letterSpacing: '-0.02em' }],
        'display-lg': ['2rem', { lineHeight: '2.5rem', fontWeight: '700', letterSpacing: '-0.01em' }],
        'display-md': ['1.5rem', { lineHeight: '2rem', fontWeight: '600' }],
        'display-sm': ['1.25rem', { lineHeight: '1.75rem', fontWeight: '600' }],
        'h1': ['1.75rem', { lineHeight: '2.25rem', fontWeight: '700', letterSpacing: '-0.01em' }],
        'h2': ['1.375rem', { lineHeight: '2rem', fontWeight: '600' }],
        'h3': ['1.125rem', { lineHeight: '1.75rem', fontWeight: '600' }],
        'body-lg': ['1.125rem', { lineHeight: '1.75rem' }],
        'body': ['1rem', { lineHeight: '1.625rem' }],
        'body-sm': ['0.875rem', { lineHeight: '1.375rem' }],
        'body-xs': ['0.75rem', { lineHeight: '1rem' }],
        'caption': ['0.75rem', { lineHeight: '1rem', fontWeight: '500', letterSpacing: '0.05em' }],
      },
      spacing: {
        'xs': '0.25rem',
        'sm': '0.5rem',
        'md': '1rem',
        'lg': '1.5rem',
        'xl': '2rem',
        '2xl': '3rem',
        '3xl': '4rem',
      },
      borderRadius: {
        'sm': '0.375rem',
        'md': '0.5rem',
        'lg': '0.75rem',
        'xl': '1rem',
        '2xl': '1.25rem',
        '3xl': '1.5rem',
        'full': '9999px',
      },
      boxShadow: {
        'sm': '0 1px 2px 0 rgb(0 0 0 / 0.04)',
        'md': '0 4px 6px -1px rgb(0 0 0 / 0.06), 0 2px 4px -2px rgb(0 0 0 / 0.04)',
        'lg': '0 10px 15px -3px rgb(0 0 0 / 0.06), 0 4px 6px -4px rgb(0 0 0 / 0.04)',
        'soft': '0 2px 15px -3px rgb(0 0 0 / 0.05), 0 10px 20px -10px rgb(0 0 0 / 0.03)',
        'card': '0 1px 3px 0 rgb(0 0 0 / 0.05), 0 1px 2px -1px rgb(0 0 0 / 0.04)',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out forwards',
        'slide-up': 'slideUp 0.4s ease-out forwards',
        'slide-down': 'slideDown 0.3s ease-out forwards',
        'scale-in': 'scaleIn 0.2s ease-out forwards',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp: { '0%': { opacity: '0', transform: 'translateY(20px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        slideDown: { '0%': { opacity: '0', transform: 'translateY(-10px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        scaleIn: { '0%': { opacity: '0', transform: 'scale(0.95)' }, '100%': { opacity: '1', transform: 'scale(1)' } },
      },
    },
  },
  plugins: [],
}