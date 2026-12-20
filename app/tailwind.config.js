/**
 * The design system is closed: one typeface, three sizes, two weights and
 * color tokens named for what they do. The one exception is Sean's name on the
 * home page (.name-heading), set in Cormorant Garamond with Kenneth in gold;
 * scripts/check-design.mjs keeps both out of every other file. Anything outside these scales does not
 * exist here, and scripts/check-design.mjs fails the build if a page asks for it.
 *
 * @type {import('tailwindcss').Config}
 */
const token = (name) => `rgb(var(--color-${name}) / <alpha-value>)`;

module.exports = {
  future: {
    hoverOnlyWhenSupported: true,
  },
  content: [
    './src/app/**/*.{js,ts,jsx,tsx}',
    './src/components/**/*.{js,ts,jsx,tsx}',
    './src/lib/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    screens: {
      xs: '375px',
      sm: '640px',
      md: '768px',
      lg: '1024px',
      xl: '1280px',
      '2xl': '1536px',
    },
    colors: {
      transparent: 'transparent',
      current: 'currentColor',
      canvas: token('canvas'), // page background
      surface: token('surface'), // panels, cards and image placeholders
      ink: token('ink'), // primary text and icons
      'ink-quiet': token('ink-quiet'), // secondary text
      line: token('line'), // dividers
      'line-strong': token('line-strong'), // control borders (>= 3:1 on canvas)
      action: token('action'), // primary button fill
      'on-action': token('on-action'), // text on the primary button
      focus: token('focus'), // keyboard focus ring
      warning: token('warning'),
      danger: token('danger'),
      success: token('success'),
      'on-photo': token('on-photo'), // text laid over a photograph
      'name-accent': token('name-accent'), // the gold Kenneth in the home page name
      scrim: token('scrim'), // shade behind text on a photograph
    },
    fontFamily: {
      sans: ['var(--font-inter)', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
    },
    fontSize: {
      small: ['0.875rem', { lineHeight: '1.375rem' }],
      body: ['1rem', { lineHeight: '1.625rem' }],
      display: ['clamp(2rem, 1.35rem + 2.2vw, 3.25rem)', { lineHeight: '1.1', letterSpacing: '-0.02em' }],
    },
    fontWeight: {
      normal: '400',
      medium: '500',
    },
    letterSpacing: {
      normal: '0',
    },
    extend: {
      maxWidth: {
        page: '72rem', // the one content width
        prose: '40rem', // readable line length
      },
      keyframes: {
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
      },
    },
  },
  plugins: [
    require('tailwindcss-animate'),
    // Sean's name on the home page: the serif at its regular weight, sized as a wordmark.
    ({ addComponents }) =>
      addComponents({
        '.name-heading': {
          fontFamily: "var(--font-cormorant), Georgia, 'Times New Roman', serif",
          fontSize: 'clamp(2.5rem, 1.6rem + 3vw, 4.25rem)',
          lineHeight: '1.05',
          fontWeight: '400',
        },
      }),
  ],
};
