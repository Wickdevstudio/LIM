import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    container: {
      center: true,
      padding: '1.5rem',
      screens: {
        '2xl': '1320px',
      },
    },
    extend: {
      colors: {
        heritage: {
          red: '#711D24',
          'red-dark': '#56141A',
          'red-light': '#8E2831',
          gold: '#B99750',
          'gold-dark': '#9A7B3B',
          'gold-light': '#D4B97B',
          ivory: '#F5F0E5',
          'ivory-dark': '#EAE1CF',
          charcoal: '#292B2A',
          'charcoal-muted': '#575A58',
          white: '#FFFFFF',
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: '#711D24',
          foreground: '#FFFFFF',
        },
        secondary: {
          DEFAULT: '#B99750',
          foreground: '#292B2A',
        },
        destructive: {
          DEFAULT: '#B91C1C',
          foreground: '#FFFFFF',
        },
        muted: {
          DEFAULT: '#EAE1CF',
          foreground: '#575A58',
        },
        accent: {
          DEFAULT: '#F5F0E5',
          foreground: '#711D24',
        },
        card: {
          DEFAULT: '#FFFFFF',
          foreground: '#292B2A',
        },
      },
      fontFamily: {
        sans: [
          'var(--font-noto-sans-thai)',
          'var(--font-noto-sans-sc)',
          'var(--font-inter)',
          'sans-serif',
        ],
        serif: [
          'var(--font-noto-serif-thai)',
          'var(--font-noto-serif-sc)',
          'var(--font-playfair)',
          'serif',
        ],
      },
      backgroundImage: {
        'heritage-lattice':
          "radial-gradient(circle at 1px 1px, rgba(185, 151, 80, 0.14) 1px, transparent 0)",
        'heritage-gradient':
          'linear-gradient(135deg, #711D24 0%, #56141A 60%, #3E0E13 100%)',
      },
      boxShadow: {
        heritage: '0 8px 30px -8px rgba(113, 29, 36, 0.12)',
        card: '0 2px 12px -2px rgba(41, 43, 42, 0.06)',
      },
    },
  },
  plugins: [],
};

export default config;
