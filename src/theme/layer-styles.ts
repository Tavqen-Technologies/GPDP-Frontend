import { defineLayerStyles } from '@chakra-ui/react';

export const layerStyles = defineLayerStyles({
  cardDefault: {
    value: {
      bg: '#FFFFFF',
      borderWidth: '1px',
      borderColor: '#E6EDF4',
      borderRadius: 'xl',
      boxShadow: 'card',
      padding: { base: '14px', md: '20px' },
    },
  },
  cardInteractive: {
    value: {
      bg: '#FFFFFF',
      borderWidth: '1px',
      borderColor: '#E6EDF4',
      borderRadius: 'xl',
      boxShadow: 'card',
      padding: { base: '14px', md: '20px' },
      transition: 'all 200ms cubic-bezier(0.2, 0, 0, 1)',
      cursor: 'pointer',
      _hover: {
        borderColor: '#075A95',
        boxShadow: 'cardHover',
      },
      _focusVisible: {
        outline: '3px solid #1263AC',
        outlineOffset: '3px',
      },
      _active: {
        bg: '#F6FAFD',
      },
    },
  },
  quickServiceCard: {
    value: {
      bg: '#FFFFFF',
      borderWidth: '1px',
      borderColor: '#E6EDF4',
      borderRadius: 'xl',
      boxShadow: 'card',
      padding: { base: '14px', md: '20px' },
      transition: 'all 180ms cubic-bezier(0.2, 0, 0, 1)',
      _hover: {
        borderColor: '#075A95',
        boxShadow: 'cardHover',
      },
      _focusVisible: {
        outline: '3px solid #1263AC',
        outlineOffset: '3px',
      },
    },
  },
  citizenSoftTile: {
    value: {
      bg: '#F6FAFD',
      borderWidth: '1px',
      borderColor: '#D7E1EB',
      borderRadius: 'lg',
      padding: { base: '3.5', md: '4' },
    },
  },
  citizenGreenTile: {
    value: {
      bg: '#E4F6EB',
      borderWidth: '1px',
      borderColor: '#A7DFBE',
      borderRadius: 'lg',
      padding: { base: '3.5', md: '4' },
    },
  },
  statCard: {
    value: {
      bg: '#FFFFFF',
      borderWidth: '1px',
      borderColor: '#E6EDF4',
      borderRadius: 'xl',
      boxShadow: 'card',
      padding: { base: '14px', md: '20px' },
    },
  },
  noticeCard: {
    value: {
      bg: '#FFFFFF',
      borderWidth: '1px',
      borderColor: '#E6EDF4',
      borderLeftWidth: '4px',
      borderLeftColor: '#075A95',
      borderRadius: 'xl',
      boxShadow: 'card',
      padding: { base: '14px', md: '20px' },
    },
  },
  schemeCard: {
    value: {
      bg: '#FFFFFF',
      borderWidth: '1px',
      borderColor: '#E6EDF4',
      borderTopWidth: '3px',
      borderTopColor: '#075A95',
      borderRadius: 'xl',
      boxShadow: 'card',
      padding: { base: '14px', md: '20px' },
    },
  },
  infoCard: {
    value: {
      bg: '#F6FAFD',
      borderWidth: '1px',
      borderColor: '#D7E1EB',
      borderRadius: 'xl',
      padding: { base: '14px', md: '20px' },
    },
  },
  dashboardPanel: {
    value: {
      bg: '#FFFFFF',
      borderWidth: '1px',
      borderColor: '#E6EDF4',
      borderRadius: 'xl',
      boxShadow: 'card',
      padding: { base: '14px', md: '20px' },
    },
  },
  highlightedAnnouncement: {
    value: {
      bg: '#1E1E69',
      color: '#FFFFFF',
      borderWidth: '1px',
      borderColor: '#1E1E69',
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
      borderColor: '#D7E1EB',
      borderRadius: 'xl',
      padding: { base: '6', md: '10' },
    },
  },
  fileUploadDropzone: {
    value: {
      bg: '#F6FAFD',
      borderWidth: '1.5px',
      borderStyle: 'dashed',
      borderColor: '#D7E1EB',
      borderRadius: 'lg',
      padding: '5',
      minHeight: 'touchTarget',
      _hover: {
        borderColor: '#075A95',
        bg: '#E4F3FF',
      },
    },
  },
});
