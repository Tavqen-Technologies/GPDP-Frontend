import { defineLayerStyles } from '@chakra-ui/react';

export const layerStyles = defineLayerStyles({
  cardDefault: {
    value: {
      bg: 'bg.surface',
      borderWidth: '1px',
      borderColor: 'border.default',
      borderRadius: 'lg',
      boxShadow: 'card',
      padding: { base: '4', md: '6' },
    },
  },
  cardInteractive: {
    value: {
      bg: 'bg.surface',
      borderWidth: '1px',
      borderColor: 'border.default',
      borderRadius: 'lg',
      boxShadow: 'card',
      padding: { base: '4', md: '6' },
      transition: 'all 200ms cubic-bezier(0.2, 0, 0, 1)',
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
      borderRadius: '14px',
      boxShadow: 'card',
      padding: { base: '4', md: '5' },
      transition: 'all 180ms cubic-bezier(0.2, 0, 0, 1)',
      _hover: {
        borderColor: 'citizen.borderHover',
        boxShadow: 'cardHover',
      },
      _focusVisible: {
        outline: 'none',
        boxShadow: 'focusRing',
      },
    },
  },
  citizenSoftTile: {
    value: {
      bg: 'citizen.surfaceSoft',
      borderWidth: '1px',
      borderColor: 'border.strong',
      borderRadius: '12px',
      padding: { base: '3.5', md: '4' },
    },
  },
  citizenGreenTile: {
    value: {
      bg: 'citizen.surfaceSoft',
      borderWidth: '1px',
      borderColor: 'border.strong',
      borderRadius: '12px',
      padding: { base: '3.5', md: '4' },
    },
  },
  statCard: {
    value: {
      bg: 'bg.surface',
      borderWidth: '1px',
      borderColor: 'border.default',
      borderRadius: 'lg',
      boxShadow: 'xs',
      padding: { base: '4', md: '5' },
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
      padding: { base: '4', md: '5' },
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
      padding: { base: '4', md: '6' },
    },
  },
  infoCard: {
    value: {
      bg: 'bg.subtle',
      borderWidth: '1px',
      borderColor: 'border.default',
      borderRadius: 'md',
      padding: { base: '4', md: '5' },
    },
  },
  dashboardPanel: {
    value: {
      bg: 'bg.surface',
      borderWidth: '1px',
      borderColor: 'border.default',
      borderRadius: 'xl',
      boxShadow: 'panel',
      padding: { base: '4', md: '6' },
    },
  },
  highlightedAnnouncement: {
    value: {
      bg: 'status.info.subtle',
      borderWidth: '1px',
      borderColor: 'status.info.border',
      borderRadius: 'lg',
      padding: { base: '4', md: '5' },
    },
  },
  emptyStateContainer: {
    value: {
      bg: 'bg.surface',
      borderWidth: '1px',
      borderStyle: 'dashed',
      borderColor: 'border.strong',
      borderRadius: 'lg',
      padding: { base: '6', md: '10' },
    },
  },
  fileUploadDropzone: {
    value: {
      bg: 'bg.muted',
      borderWidth: '1.5px',
      borderStyle: 'dashed',
      borderColor: 'border.strong',
      borderRadius: 'md',
      padding: '5',
      minHeight: 'touchTarget',
      _hover: {
        borderColor: 'border.focus',
        bg: 'action.primary.subtle',
      },
    },
  },
});
