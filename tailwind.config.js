/** @type {import('tailwindcss').Config} */
export default {
  /**
   * Touch devices report `hover: none`. Wrapping `hover:` utilities avoids iOS Safari
   * "ghost :hover" after a fixed overlay unmounts (e.g. profile scrim above header icons).
   */
  future: {
    hoverOnlyWhenSupported: true,
  },
  /**
   * Use variant strategy so `dark:*` compiles to `.dark .dark\:utility` (two classes).
   * Default `darkMode: 'class'` uses `&:is(.dark *)`, which can tie on specificity with
   * always-on utilities like `bg-white/80`; whichever rule appears last in CSS wins,
   * so dark backgrounds may never apply.
   */
  darkMode: ['variant', '.dark &'],
  content: [
    './index.html',
    './*.{js,ts,jsx,tsx}',
    './config/**/*.{js,ts}',
    './components/**/*.{js,ts,jsx,tsx}',
    './styles/**/*.{js,ts,jsx,tsx}',
  ],
  safelist: [
    { pattern: /^max-w-container(-(md|lg|2xl))?$/, variants: ['md', 'lg', '2xl'] },
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          'Inter',
          'Inter Fallback',
          'ui-sans-serif',
          'system-ui',
          'sans-serif',
        ],
        heading: ['Montserrat', 'sans-serif'],
        serif: ['Georgia', 'ui-serif', 'serif'],
      },
      fontWeight: {
        thin: '100',
      },
      lineHeight: {
        'heading-1': '1.15',
        'heading-2': '1.2',
        'heading-desktop': '1.25',
        'heading-3': '1.3',
        'body': '1.6',
      },
      letterSpacing: {
        'heading-1': '-0.02em',
        'heading-2': '-0.01em',
      },
      fontSize: {
        'heading-section': ['2rem', { lineHeight: '1.25' }],
        'heading-section-lg': ['2.5rem', { lineHeight: '1.25' }],
        'heading-section-xl': ['3rem', { lineHeight: '1.2' }],
      },
      margin: {
        'heading-section': '1.25rem',
        'heading-section-md': '1.5rem',
        'heading-section-lg': '2rem',
        'heading-section-xl': '3rem',
      },
      height: {
        header: '72px',
      },
      colors: {
        'dark-primary': '#05070A',
        'dark-section': '#0B1117',
        'dark-accent': '#0E1A22',
        'light-section': '#F7F9FB',
        'bg-dark': '#0b1117',
        destructive: '#d4183d',
        'bg-dark-soft': '#111827',
        'bg-light': '#f6f7f8',
        /**
         * Semantic app surfaces — MUST match CSS vars in globals.css (:root + .dark).
         * Generates bg-base, bg-surface, dark:bg-base, from-base, ring-base/20, etc.
         */
        base: 'var(--bg-base)',
        surface: 'var(--bg-surface)',
        elevated: 'var(--bg-elevated)',
        glass: 'var(--bg-glass)',
        borderSubtle: 'var(--border-subtle)',
        primary: '#03594a',
        'primary-foreground': '#ffffff',
        primaryHover: '#024b3f',
        primaryActive: '#024b3f',
        'primary-active': '#024b3f',
        background: '#ffffff',
        foreground: '#1A1A1A',
        'surface-frost': '#ffffff',  // Header / nav background (frosted white)
        border: '#e5e7eb',
        'border-muted': '#f3f4f6',
        ring: 'rgba(3, 89, 74, 0.5)',
        accent: '#03594a',
        'accent-foreground': '#ffffff',
        textMain: '#1A1A1A',
        'text-primary': '#1A1A1A',
        'text-secondary': '#6b7280',
        'muted': '#6b7280',
        overlay: 'rgba(0, 0, 0, 0.4)',
        loginBg: '#EEF1F2',
        loginText: '#242B2D',
        inputBorder: '#D1D5DB',
        linkGreen: '#03594a',
        'btn-arrow': '#64f1bb',   // Chevron/arrow color inside buttons
        googleBorder: '#E5E7EB',
        inputBg: '#F9FAFB',
        /** MUI Filled input: фон поля, бордер, ховер */
        inputFilledBg: '#f5f5f5',
        inputFilledHover: '#eeeeee',
        inputUnderline: '#9ca3af',
        /** MUI SignupButton: текст і бордер (rgb(82, 98, 102)) */
        signupButton: '#526266',
        /** Footer — darker gray, slight cool undertone */
        'footer-bg': 'oklch(0.905 0.006 230)',
        'footer-border': 'oklch(0.86 0.006 230)',
        /** Footer text colors */
        'footer-text': 'oklch(0.6867 0.0217 216.27)',
        'footer-link': 'oklch(0.4527 0.0197 215.65)',
        'footer-heading': 'oklch(0.2831 0.0105 216.84)',
        /** Semantic content section tokens */
        'content-heading': '#242B2D',   // Dark heading/text in light content sections
        'on-dark': '#C4CED0',           // Descriptive text on dark section backgrounds (нейтральный серый)
        /** Светлая типографика на тёмном фоне — только белый / почти белый (TrustedBroker и т.п.) */
        'on-dark-heading': '#ffffff', // H2, H3, CTA, иконки
        'on-dark-body': '#EEF2F4', // основной абзац: чуть мягче чистого белого
        'on-dark-muted': '#C9D5DC', // подписи / описания: светлый, но ниже по иерархии
        /** Карточки на тёмном фоне (TrustedBroker): тело под заголовком */
        'on-dark-card-muted': '#9CA3AF',
        'primary-outline': '#64f1bb',   // Mint outline button border on dark backgrounds
        'icon-accent': '#64f1bb',       // Feature icon accent (mint, on dark backgrounds)
        'map-label': '#686C6E',         // City/region label text in exchanges map
        /** News article page — editorial canvas & body (no hex in component) */
        'article-canvas': '#FAFAF9',
        'article-body': '#444444',
        'article-heading': '#1A1A1A',
      },
      width: {
        'header-actions': '280px',
        'sidebar': '640px',
      },
      boxShadow: {
        xs: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
        header: '0 2px 4px -1px rgb(0 0 0 / 0.06), 0 4px 6px -1px rgb(0 0 0 / 0.1)',
        '2xl': '0 25px 50px -12px rgb(0 0 0 / 0.25)',
        loginCard: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
        instrumentCard: '0 40px 80px rgba(0,0,0,0.04), 0 20px 40px rgba(0,0,0,0.04)',
        instrumentCardHover: '0 6px 8px rgba(0,0,0,0.15)',
        /** Instruments section cards (.Instrument_instrument) */
        instrumentTile: '0 40px 80px #0000000a, 0 20px 40px #0000000a',
      },
      borderRadius: {
        button: '6px',
      },
      maxWidth: {
        'nav-list': '720px',
        /** Container: 1520px content + padding. Content area = 1520px. */
        container: '1568px', // 1520 + 48 (px-6)
        'container-md': '1600px', // 1520 + 80 (px-10)
        'container-lg': '1616px', // 1520 + 96 (px-12)
        'container-2xl': '1616px',
      },
      spacing: {
        'header-actions': '280px',
        header: '72px',
        22: '5.5rem',
        25: '6.25rem',
        30: '7.5rem',
      },
      padding: {
        'header-x': '1.5rem',
        'header-x-md': '2.5rem',
        'header-x-lg': '3rem',
        'header-x-2xl': '0.25rem',
        'header-actions': '280px',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      
        'article-enter': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      
        /** NEW — універсальний fade-up (те що тобі треба) */
        fadeUp: {
          '0%': {
            opacity: '0',
            transform: 'translateY(16px)',
          },
          '100%': {
            opacity: '1',
            transform: 'translateY(0)',
          },
        },
      
        /** Radix Accordion / Collapsible */
        'accordion-down': {
          from: { height: '0', opacity: '0.92' },
          to: { height: 'var(--radix-collapsible-content-height)', opacity: '1' },
        },
      
        /** smoother close */
        'accordion-up': {
          from: {
            height: 'var(--radix-collapsible-content-height)',
            opacity: '1',
          },
          to: { height: '0', opacity: '0.88' },
        },
      
        /** Liquidity Block 3 line animation */
        scan: {
          '0%': { top: '-100%' },
          '100%': { top: '100%' },
        },

        /** Mobile Home — sparkline slot: micro drift (loading) + enter fade (real chart). */
        'mh-spark-live-drift': {
          '0%, 100%': { transform: 'translate3d(-0.75px, 0, 0)' },
          '38%': { transform: 'translate3d(0.85px, -0.35px, 0)' },
          '68%': { transform: 'translate3d(0.4px, 0.2px, 0)' },
        },
        'mh-spark-veil-breathe': {
          '0%, 100%': { opacity: '0.45' },
          '50%': { opacity: '0.78' },
        },
        'mh-spark-enter': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },

      },
      
      animation: {
        marquee: 'marquee 40s linear infinite',
        'article-enter': 'article-enter 0.5s ease-out forwards',
      
        /** NEW */
        fadeUp: 'fadeUp 0.6s ease-out forwards',

        /** Liquidity Block 8 — vertical “flow” line on accent cards */
        'pillar-line-scan': 'scan 5s ease-in-out infinite',

        'mh-spark-live-drift': 'mh-spark-live-drift 3.4s ease-in-out infinite',
        'mh-spark-veil-breathe': 'mh-spark-veil-breathe 3.1s ease-in-out infinite',
        'mh-spark-enter': 'mh-spark-enter 220ms ease-out forwards',

        /** TradeInstrumentPage — crypto Block 1 globe */
        'crypto-intro-globe-drift': 'crypto-intro-globe-drift 7s ease-in-out infinite',
        'crypto-intro-globe-glow': 'crypto-intro-globe-glow 6.5s ease-in-out infinite',
        'crypto-intro-globe-shine': 'crypto-intro-globe-shine 14s ease-in-out infinite',
      
        'accordion-down': 'accordion-down 0.38s cubic-bezier(0.32, 0.72, 0, 1) forwards',
        'accordion-up': 'accordion-up 0.52s cubic-bezier(0.33, 1, 0.68, 1) forwards',
      },
      backgroundImage: {
        /** Dark section backgrounds — replaces inline style gradients */
        'section-platform': 'linear-gradient(to right, #0b1117 0%, #0d141a 50%, #0b1117 100%)',
        'overlay-dark-left': 'linear-gradient(to right, #0b1117 0%, rgba(11,17,23,0.98) 15%, rgba(11,17,23,0.9) 35%, rgba(11,17,23,0.65) 55%, rgba(11,17,23,0.45) 100%)',
        /** TrustedBroker: лёгкий затемняющий слой поверх фото (#0b1117 = bg-dark) */
        'trusted-broker-overlay': 'linear-gradient(to right, rgba(11,17,23,0.9), rgba(11,17,23,0.6))',
        /** Pulse section: bg-light → loginBg */
        'pulse-gradient': 'linear-gradient(to bottom, #f6f7f8, #eef1f2)',
        /** News article hero: strong bottom scrim for white type */
        'article-hero-scrim':
          'linear-gradient(to top, rgba(0,0,0,0.6), rgba(0,0,0,0.15) 45%, transparent)',
      },
      container: {
        center: true,
        padding: {
          DEFAULT: '1rem',
          sm: '1.5rem',
          lg: '2rem',
          xl: '2.5rem',
          '2xl': '3rem',
        },
        screens: {
          sm: '640px',
          md: '768px',
          lg: '1024px',
          xl: '1280px',
          '2xl': '1440px',
          '3xl': '1520px',
        },
      },
    },
  },
  plugins: [],
}

