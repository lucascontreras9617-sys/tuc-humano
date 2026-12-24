/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  theme: {
    // Esquinas rectas en todo el sitio (--radio: 0). Solo queda "full", para las
    // muestras de color, el contador del carrito y el botón de WhatsApp.
    borderRadius: { none: '0', sm: '0', DEFAULT: '0', md: '0', lg: '0', xl: '0', '2xl': '0', '3xl': '0', full: '9999px' },
    extend: {
      colors: {
        // Un solo negro: el de la marca.
        black: '#030712',
        gris: '#f5f5f3',
        amarillo: '#f5c518',
        ink: {
          DEFAULT: '#030712',
          soft: '#1f2937',
        },
        muted: '#4b5563',
        celeste: {
          50:  '#f0f9fd',
          100: '#dcf1fb',
          200: '#c1e7f8',
          300: '#97d7f3',
          400: '#64c0eb',
          500: '#1b9ed9',
          600: '#1383bd',
          700: '#116999',
          800: '#12597f',
          900: '#144b6a',
        },
      },
      // Escala de títulos.
      fontSize: {
        h1: ['clamp(2.5rem, 7vw, 5.5rem)', { lineHeight: '1.05' }],
        h2: ['clamp(2rem, 4.5vw, 3.5rem)', { lineHeight: '1.05' }],
        h3: ['1.25rem', { lineHeight: '1.3' }],
      },
      boxShadow: {
        dura: 'var(--sombra)',
        'dura-chica': '4px 4px 0 var(--ink)',
      },
      fontFamily: {
        sans: ['Space Grotesk Variable', 'Space Grotesk', 'system-ui', 'sans-serif'],
        display: ['Anton', 'sans-serif'],
        technical: ['Space Grotesk Variable', 'Space Grotesk', 'monospace'],
      },
      animation: {
        'fade-in': 'fadeIn 0.6s ease-out forwards',
        'slide-up': 'slideUp 0.5s ease-out forwards',
        'slide-in-right': 'slideInRight 0.4s ease-out forwards',
        'bounce-light': 'bounceLight 2s infinite',
        'pulse-slow': 'pulse 3s infinite',
        'pulse-color-brutal': 'pulseColorBrutal 4s steps(1) infinite',
      },
      keyframes: {
        pulseColorBrutal: {
          '0%, 100%': { color: 'var(--ink)' },
          '50%': { color: 'var(--celeste)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideInRight: {
          '0%': { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(0)' },
        },
        bounceLight: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
      },
    },
  },
  plugins: [],
};
