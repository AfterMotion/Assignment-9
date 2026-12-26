import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        canvas: '#F7F7F5',
        surface: '#FFFFFF',
        subtle: '#EFEFEA',
        ink: {
          DEFAULT: '#14171A',
          secondary: '#4E5661',
          muted: '#6C7480',
        },
        cobalt: {
          DEFAULT: '#0F52BA',
          hover: '#0B3E8E',
          soft: '#EAF0FA',
        },
        signal: {
          lost: '#C84B31',
          lostSoft: '#FDF1EE',
          found: '#186A4B',
          foundSoft: '#EBF6F1',
          pending: '#9A6700',
          pendingSoft: '#FEF7E6',
        },
        hairline: '#E0E0DA',
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        sans: ['"Public Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
