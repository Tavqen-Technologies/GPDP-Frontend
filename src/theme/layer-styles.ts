import { defineLayerStyles } from '@chakra-ui/react';

export const layerStyles = defineLayerStyles({
  cardDefault: {
    value: {
      bg: 'bg.surface',
      borderWidth: '1px',
      borderColor: 'border.default',
      borderRadius: 'lg',
      boxShadow: 'card',
      p: { base: 4, md: 6 },
    },
  },
  cardInteractive: {
    value: {
      bg: 'bg.surface',
      borderWidth: '1px',
      borderColor: 'border.default',
      borderRadius: 'lg',
      boxShadow: 'card',
      p: { base: 4, md: 6 },
      transitionProperty: 'common',
      transitionDuration: 'normal',
      cursor: 'pointer',
      _hover: {
        borderColor: 'primary.400',
        boxShadow: 'cardHover',
      },
      _focusVisible: {
        outline: 'none',
        borderColor: 'border.focus',
        boxShadow: 'focusRing',
      },
      _active: {
        bg: 'bg.subtle',
      },
    },
  },
  quickServiceCard: {
    value: {
      bg: 'bg.surface',
      borderWidth: '1px',
      borderColor: 'border.default',
      borderRadius: 'lg',
      boxShadow: 'xs',
      p: { base: 4, md: 5 },
      minH: 'touchTarget',
      transitionProperty: 'common',
      transitionDuration: 'fast',
      _hover: {
        borderColor: 'primary.500',
        bg: 'action.primary.subtle',
        boxShadow: 'sm',
      },
      _focusVisible: {
        outline: 'none',
        boxShadow: 'focusRing',
      },
    },
  },
  statCard: {
    value: {
      bg: 'bg.surface',
      borderWidth: '1px',
      borderColor: 'border.default',
      borderRadius: 'lg',
      boxShadow: 'xs',
      p: { base: 4, md: 5 },
    },
  },
  noticeCard: {
    value: {
      bg: 'bg.surface',
      borderWidth: '1px',
      borderColor: 'border.default',
      borderLeftWidth: '4px',
      borderLeftColor: 'action.primary',
      borderRadius: 'md',
      boxShadow: 'xs',
      p: { base: 4, md: 5 },
    },
  },
  schemeCard: {
    value: {
      bg: 'bg.surface',
      borderWidth: '1px',
      borderColor: 'border.default',
      borderTopWidth: '3px',
      borderTopColor: 'action.secondary',
      borderRadius: 'lg',
      boxShadow: 'xs',
      p: { base: 4, md: 6 },
    },
  },
  infoCard: {
    value: {
      bg: 'bg.subtle',
      borderWidth: '1px',
      borderColor: 'border.default',
      borderRadius: 'md',
      p: { base: 4, md: 5 },
    },
  },
  dashboardPanel: {
    value: {
      bg: 'bg.surface',
      borderWidth: '1px',
      borderColor: 'border.default',
      borderRadius: 'xl',
      boxShadow: 'panel',
      p: { base: 4, md: 6 },
    },
  },
  highlightedAnnouncement: {
    value: {
      bg: 'status.info.subtle',
      borderWidth: '1px',
      borderColor: 'status.info.border',
      borderRadius: 'lg',
      p: { base: 4, md: 5 },
    },
  },
  emptyStateContainer: {
    value: {
      bg: 'bg.surface',
      borderWidth: '1px',
      borderStyle: 'dashed',
      borderColor: 'border.strong',
      borderRadius: 'lg',
      p: { base: 6, md: 10 },
      textAlign: 'center',
    },
  },
  fileUploadDropzone: {
    value: {
      bg: 'bg.muted',
      borderWidth: '1.5px',
      borderStyle: 'dashed',
      borderColor: 'border.strong',
      borderRadius: 'md',
      p: 5,
      minH: 'touchTarget',
      _hover: {
        borderColor: 'border.focus',
        bg: 'action.primary.subtle',
      },
    },
  },
});
