import { defineGlobalStyles } from '@chakra-ui/react';

export const globalCss = defineGlobalStyles({
  '*, *::before, *::after': {
    boxSizing: 'border-box',
  },
  html: {
    minHeight: '100%',
    fontSize: '16px',
    WebkitTextSizeAdjust: '100%',
    textSizeAdjust: '100%',
  },
  'html[data-font-scale="sm"]': {
    fontSize: '15px',
  },
  'html[data-font-scale="md"]': {
    fontSize: '16px',
  },
  'html[data-font-scale="lg"]': {
    fontSize: '18px',
  },
  'html[data-font-scale="xl"]': {
    fontSize: '20px',
  },
  'html[data-high-contrast="true"]': {
    filter: 'contrast(1.1)',
  },
  body: {
    minHeight: '100%',
    margin: '0',
    padding: '0',
    bg: 'bg.page',
    color: 'fg.default',
    fontFamily: 'body',
    fontSize: 'md',
    lineHeight: 'normal',
    overflowWrap: 'break-word',
    WebkitFontSmoothing: 'antialiased',
    MozOsxFontSmoothing: 'grayscale',
  },
  'h1, h2, h3, h4, h5, h6': {
    fontFamily: 'heading',
    color: 'fg.default',
    overflowWrap: 'break-word',
  },
  a: {
    color: 'action.primary',
    textUnderlineOffset: '3px',
  },
  'a:hover': {
    color: 'action.primary.hover',
  },
  ':focus-visible': {
    outline: '2px solid',
    outlineColor: 'border.focus',
    outlineOffset: '2px',
  },
  '::selection': {
    bg: 'primary.100',
    color: 'neutral.900',
  },
  'input, textarea, select, button': {
    fontFamily: 'inherit',
  },
  'img, video, picture, canvas': {
    maxWidth: '100%',
    height: 'auto',
  },
  '@media (prefers-reduced-motion: reduce)': {
    '*, *::before, *::after': {
      animationDuration: '0.01ms',
      animationIterationCount: '1',
      transitionDuration: '0.01ms',
      scrollBehavior: 'auto',
    },
  },
  'html[data-reduced-motion="true"] *, html[data-reduced-motion="true"] *::before, html[data-reduced-motion="true"] *::after':
    {
      animationDuration: '0.01ms',
      animationIterationCount: '1',
      transitionDuration: '0.01ms',
      scrollBehavior: 'auto',
    },
});
