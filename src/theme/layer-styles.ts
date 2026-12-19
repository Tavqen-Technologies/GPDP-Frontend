import { defineLayerStyles } from '@chakra-ui/react';

export const layerStyles = defineLayerStyles({
  cardDefault: {
    value: {
      bg: '#FFFFFF',
      borderWidth: '1px',
      borderColor: '#E5E7EB',
      borderRadius: 'md',
      boxShadow: 'card',
      padding: { base: '14px', md: '20px' },
    },
  },
  cardInteractive: {
    value: {
      bg: '#FFFFFF',
      borderWidth: '1px',
      borderColor: '#E5E7EB',
      borderRadius: 'md',
      boxShadow: 'card',
      padding: { base: '14px', md: '20px' },
      transition: 'all 200ms cubic-bezier(0.2, 0, 0, 1)',
      cursor: 'pointer',
      _hover: {
        borderColor: '#9A5B25',
        boxShadow: 'cardHover',
      },
      _focusVisible: {
        outline: '3px solid #1E3A5F',
        outlineOffset: '3px',
      },
      _active: {
        bg: '#F8FAFC',
      },
    },
  },
  quickServiceCard: {
    value: {
      bg: '#FFFFFF',
      borderWidth: '1px',
      borderColor: '#E5E7EB',
      borderRadius: 'md',
      boxShadow: 'card',
      padding: { base: '14px', md: '20px' },
      transition: 'all 180ms cubic-bezier(0.2, 0, 0, 1)',
      _hover: {
        borderColor: '#9A5B25',
        boxShadow: 'cardHover',
      },
      _focusVisible: {
        outline: '3px solid #1E3A5F',
        outlineOffset: '3px',
      },
    },
  },
  citizenSoftTile: {
    value: {
      bg: '#F8FAFC',
      borderWidth: '1px',
      borderColor: '#E5E7EB',
      borderRadius: 'lg',
      padding: { base: '3.5', md: '4' },
    },
  },
  citizenGreenTile: {
    value: {
      bg: '#E7F3E8',
      borderWidth: '1px',
      borderColor: '#B8D5BA',
      borderRadius: 'lg',
      padding: { base: '3.5', md: '4' },
    },
  },
  statCard: {
    value: {
      bg: '#FFFFFF',
      borderWidth: '1px',
      borderColor: '#E5E7EB',
      borderRadius: 'md',
      boxShadow: 'card',
      padding: { base: '14px', md: '20px' },
    },
  },
  noticeCard: {
    value: {
      bg: '#FFFFFF',
      borderWidth: '1px',
      borderColor: '#E5E7EB',
      borderLeftWidth: '4px',
      borderLeftColor: '#9A5B25',
      borderRadius: 'md',
      boxShadow: 'card',
      padding: { base: '14px', md: '20px' },
    },
  },
  schemeCard: {
    value: {
      bg: '#FFFFFF',
      borderWidth: '1px',
      borderColor: '#E5E7EB',
      borderTopWidth: '3px',
      borderTopColor: '#9A5B25',
      borderRadius: 'md',
      boxShadow: 'card',
      padding: { base: '14px', md: '20px' },
    },
  },
  infoCard: {
    value: {
      bg: '#F8FAFC',
      borderWidth: '1px',
      borderColor: '#E5E7EB',
      borderRadius: 'md',
      padding: { base: '14px', md: '20px' },
    },
  },
  dashboardPanel: {
    value: {
      bg: '#FFFFFF',
      borderWidth: '1px',
      borderColor: '#E5E7EB',
      borderRadius: 'md',
      boxShadow: 'card',
      padding: { base: '14px', md: '20px' },
    },
  },
  highlightedAnnouncement: {
    value: {
      bg: '#1E3A5F',
      color: '#FFFFFF',
      borderWidth: '1px',
      borderColor: '#1E3A5F',
      borderRadius: 'md',
      boxShadow: 'card',
      padding: { base: '16px', md: '24px' },
    },
  },
  emptyStateContainer: {
    value: {
      bg: '#FFFFFF',
      borderWidth: '1px',
      borderStyle: 'dashed',
      borderColor: '#E5E7EB',
      borderRadius: 'md',
      padding: { base: '6', md: '10' },
    },
  },
  fileUploadDropzone: {
    value: {
      bg: '#F8FAFC',
      borderWidth: '1.5px',
      borderStyle: 'dashed',
      borderColor: '#E5E7EB',
      borderRadius: 'lg',
      padding: '5',
      minHeight: 'touchTarget',
      _hover: {
        borderColor: '#9A5B25',
        bg: '#FFF0DB',
      },
    },
  },
});
