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
      bg: '#E4F3FF',
    },
    columnHeader: {
      fontFamily: 'heading',
      fontWeight: '700',
      color: '#23374B',
      borderBottomWidth: '1px',
      borderColor: '#E5E7EB',
      whiteSpace: 'nowrap',
      textAlign: 'start',
    },
    row: {
      borderBottomWidth: '1px',
      borderColor: '#E5E7EB',
      transitionProperty: 'background-color',
      transitionDuration: 'fast',
      _selected: {
        bg: '#DFE8FF',
      },
    },
    cell: {
      color: '#344553',
      verticalAlign: 'middle',
      lineHeight: '1.55',
    },
    footer: {
      bg: '#F6FAFD',
      borderTopWidth: '1px',
      borderColor: '#E5E7EB',
      fontWeight: '600',
    },
  },
  variants: {
    interactive: {
      true: {
        body: {
          '& tr:hover': {
            bg: '#F6FAFD',
          },
        },
      },
    },
    striped: {
      true: {
        body: {
          '& tr:nth-of-type(even)': {
            bg: '#F6FAFD',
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
          borderColor: '#E5E7EB',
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
