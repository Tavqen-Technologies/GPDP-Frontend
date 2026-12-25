import { defineLayerStyles } from '@chakra-ui/react';

export const layerStyles = defineLayerStyles({
  cardDefault: {
    value: {
      bg: '#FFFFFF',
      borderWidth: '1px',
      borderColor: '#DCE5EE',
      borderRadius: 'xl',
      boxShadow: 'card',
      padding: { base: '14px', md: '20px' },
    },
  },
  cardInteractive: {
    value: {
      bg: '#FFFFFF',
      borderWidth: '1px',
      borderColor: '#DCE5EE',
      borderRadius: 'xl',
      boxShadow: 'card',
      padding: { base: '14px', md: '20px' },
      transition: 'all 200ms cubic-bezier(0.2, 0, 0, 1)',
      cursor: 'pointer',
      _hover: {
        borderColor: '#0F3D6E',
        boxShadow: 'cardHover',
      },
      _focusVisible: {
        outline: '3px solid #0F3D6E',
        outlineOffset: '3px',
      },
      _active: {
        bg: '#FFF2E6',
      },
    },
  },
  quickServiceCard: {
    value: {
      bg: '#FFFFFF',
      borderWidth: '1px',
      borderColor: '#DCE5EE',
      borderRadius: 'xl',
      boxShadow: 'card',
      padding: { base: '14px', md: '20px' },
      transition: 'all 180ms cubic-bezier(0.2, 0, 0, 1)',
      _hover: {
        borderColor: '#0F3D6E',
        boxShadow: 'cardHover',
      },
      _focusVisible: {
        outline: '3px solid #0F3D6E',
        outlineOffset: '3px',
      },
    },
  },
  citizenSoftTile: {
    value: {
      bg: '#EBF2F9',
      borderWidth: '1px',
      borderColor: '#DCE5EE',
      borderRadius: 'lg',
      padding: { base: '3.5', md: '4' },
    },
  },
  citizenGreenTile: {
    value: {
      bg: '#ECF7EA',
      borderWidth: '1px',
      borderColor: '#B5DFB1',
      borderRadius: 'lg',
      padding: { base: '3.5', md: '4' },
    },
  },
  statCard: {
    value: {
      bg: '#FFFFFF',
      borderWidth: '1px',
      borderColor: '#DCE5EE',
      borderRadius: 'xl',
      boxShadow: 'card',
      padding: { base: '14px', md: '20px' },
    },
  },
  noticeCard: {
    value: {
      bg: '#FFFFFF',
      borderWidth: '1px',
      borderColor: '#DCE5EE',
      borderLeftWidth: '4px',
      borderLeftColor: '#E65100',
      borderRadius: 'xl',
      boxShadow: 'card',
      padding: { base: '14px', md: '20px' },
    },
  },
  schemeCard: {
    value: {
      bg: '#FFFFFF',
      borderWidth: '1px',
      borderColor: '#DCE5EE',
      borderTopWidth: '3px',
      borderTopColor: '#0F3D6E',
      borderRadius: 'xl',
      boxShadow: 'card',
      padding: { base: '14px', md: '20px' },
    },
  },
  infoCard: {
    value: {
      bg: '#EBF2F9',
      borderWidth: '1px',
      borderColor: '#DCE5EE',
      borderRadius: 'xl',
      padding: { base: '14px', md: '20px' },
    },
  },
  dashboardPanel: {
    value: {
      bg: '#FFFFFF',
      borderWidth: '1px',
      borderColor: '#DCE5EE',
      borderRadius: 'xl',
      boxShadow: 'card',
      padding: { base: '14px', md: '20px' },
    },
  },
  highlightedAnnouncement: {
    value: {
      bg: '#0F3D6E',
      color: '#FFFFFF',
      borderWidth: '1px',
      borderColor: '#0F3D6E',
      borderRadius: 'xl',
      boxShadow: 'card',
      padding: { base: '16px', md: '24px' },
    },
  },
  emptyStateContainer: {
    value: {
      bg: '#FFFFFF',
      borderWidth: '1px',
      borderStyle: 'dashed',
      borderColor: '#DCE5EE',
      borderRadius: 'xl',
      padding: { base: '6', md: '10' },
    },
  },
  fileUploadDropzone: {
    value: {
      bg: '#EBF2F9',
      borderWidth: '1.5px',
      borderStyle: 'dashed',
      borderColor: '#DCE5EE',
      borderRadius: 'lg',
      padding: '5',
      minHeight: 'touchTarget',
      _hover: {
        borderColor: '#0F3D6E',
        bg: '#FFF5EB',
      },
    },
  },
});
