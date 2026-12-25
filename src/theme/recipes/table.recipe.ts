import { defineSlotRecipe } from '@chakra-ui/react';

export const tableSlotRecipe = defineSlotRecipe({
  slots: ['root', 'caption', 'header', 'body', 'footer', 'row', 'columnHeader', 'cell'],
  base: {
    root: {
      width: '100%',
      borderCollapse: 'collapse',
      textAlign: 'start',
      bg: '#FFFFFF',
    },
    header: {
      bg: '#EBF2F9',
    },
    columnHeader: {
      fontFamily: 'heading',
      fontWeight: '700',
      color: '#0F3D6E',
      borderBottomWidth: '1px',
      borderColor: '#DCE5EE',
      whiteSpace: 'nowrap',
      textAlign: 'start',
    },
    row: {
      borderBottomWidth: '1px',
      borderColor: '#E7EDF3',
      transitionProperty: 'background-color',
      transitionDuration: 'fast',
      _selected: {
        bg: '#FFF2E6',
      },
    },
    cell: {
      color: '#111827',
      verticalAlign: 'middle',
      lineHeight: '1.55',
    },
    footer: {
      bg: '#EBF2F9',
      borderTopWidth: '1px',
      borderColor: '#DCE5EE',
      fontWeight: '600',
    },
  },
  variants: {
    interactive: {
      true: {
        body: {
          '& tr:hover': {
            bg: '#FFF5EB',
          },
        },
      },
    },
    striped: {
      true: {
        body: {
          '& tr:nth-of-type(even)': {
            bg: '#FDFBF7',
          },
        },
      },
    },
    variant: {
      line: {
        root: {
          borderWidth: '0',
        },
      },
      outline: {
        root: {
          borderWidth: '1px',
          borderColor: '#DCE5EE',
          borderRadius: 'xl',
        },
      },
    },
    size: {
      sm: {
        root: { fontSize: 'sm' },
        columnHeader: { px: '3', py: '2.5' },
        cell: { px: '3', py: '2.5' },
      },
      md: {
        root: { fontSize: 'md' },
        columnHeader: { px: '4', py: '3' },
        cell: { px: '4', py: '3' },
      },
      lg: {
        root: { fontSize: 'md' },
        columnHeader: { px: '5', py: '4' },
        cell: { px: '5', py: '4' },
      },
    },
  },
  defaultVariants: {
    variant: 'outline',
    size: 'md',
    interactive: true,
  },
});
