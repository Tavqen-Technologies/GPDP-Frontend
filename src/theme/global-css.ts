import { defineGlobalStyles } from '@chakra-ui/react';

export const globalCss = defineGlobalStyles({
  '*': {
    boxSizing: 'border-box',
    _motionReduce: {
      animationDuration: '0.01ms',
      animationIterationCount: '1',
      transitionDuration: '0.01ms',
      scrollBehavior: 'auto',
    },
  },
  html: {
    minHeight: '100%',
    fontSize: '16px',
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
    bg: '#FFFFFF',
    color: '#475569',
    fontFamily: 'body',
    fontSize: 'md',
    lineHeight: '1.6',
    overflowWrap: 'break-word',
  },
  '[data-portal="sarpanch"] button[data-status="secondary"]': {
    bg: '#FFF0DB',
    color: '#7C451B',
  },
  '[data-portal="sarpanch"] input:not([type="checkbox"]):not([type="radio"])': {
    minHeight: '46px',
    borderRadius: '12px',
  },
  '[data-portal="sarpanch"] table thead th': {
    backgroundColor: '#F8FAFC',
    color: '#202020',
    fontWeight: '700',
    fontSize: '0.875rem',
    height: '48px',
    borderBottomWidth: '1px',
    borderColor: '#E5E7EB',
    whiteSpace: 'nowrap',
  },
  '[data-portal="sarpanch"] table tbody td': {
    fontSize: '0.9375rem',
    color: '#475569',
    minHeight: '56px',
    paddingTop: '12px',
    paddingBottom: '12px',
    borderBottomWidth: '1px',
    borderColor: '#E5E7EB',
  },
  '[data-portal="sarpanch"] main::-webkit-scrollbar, [data-portal="sarpanch"] nav::-webkit-scrollbar':
    {
      width: '6px',
      height: '6px',
    },
  '[data-portal="sarpanch"] main::-webkit-scrollbar-thumb, [data-portal="sarpanch"] nav::-webkit-scrollbar-thumb':
    {
      backgroundColor: '#E5E7EB',
      borderRadius: '9999px',
    },
  'h1, h2, h3, h4, h5, h6': {
    fontFamily: 'heading',
    color: '#202020',
    lineHeight: '1.35',
    paddingTop: '1px',
    overflowWrap: 'break-word',
  },
  '.chakra-text[data-truncate]': {
    lineHeight: '1.6',
    paddingTop: '2px',
    paddingBottom: '1px',
  },
  a: {
    color: '#9A5B25',
    textUnderlineOffset: '3px',
    _hover: {
      color: '#7C451B',
    },
  },
  ':focus-visible': {
    outline: '3px solid #1E3A5F',
    outlineOffset: '3px',
  },
  '[id], h1, h2, h3, h4, a, button, input, select, textarea': {
    scrollMarginTop: '96px',
  },
  '*::selection': {
    bg: '#FFF0DB',
    color: '#1E3A5F',
  },
  'input, textarea, select, button': {
    fontFamily: 'inherit',
  },
  'img, video, picture, canvas': {
    maxWidth: '100%',
    height: 'auto',
  },
  'html[data-reduced-motion="true"] *': {
    animationDuration: '0.01ms',
    animationIterationCount: '1',
    transitionDuration: '0.01ms',
    scrollBehavior: 'auto',
  },
});
