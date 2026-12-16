import { defineSlotRecipe } from '@chakra-ui/react';

export const tableSlotRecipe = defineSlotRecipe({
  slots: ['root', 'caption', 'header', 'body', 'footer', 'row', 'columnHeader', 'cell'],
  base: {
    root: {
      width: '100%',
      borderCollapse: 'collapse',
      textAlign: 'start',
      bg: 'bg.surface',
    },
    header: {
      bg: 'bg.subtle',
    },
    columnHeader: {
      fontFamily: 'heading',
      fontWeight: 'semibold',
      color: 'fg.default',
      borderBottomWidth: '1px',
      borderColor: 'border.default',
      whiteSpace: 'nowrap',
      textAlign: 'start',
    },
    row: {
      borderBottomWidth: '1px',
      borderColor: 'border.default',
      transitionProperty: 'background-color',
      transitionDuration: 'fast',
      _selected: {
        bg: 'action.primary.subtle',
      },
    },
    cell: {
      color: 'fg.default',
      verticalAlign: 'middle',
      lineHeight: '1.5',
    },
    footer: {
      bg: 'bg.muted',
      borderTopWidth: '1px',
      borderColor: 'border.default',
      fontWeight: 'medium',
    },
  },
  variants: {
    interactive: {
      true: {
        body: {
          '& tr:hover': {
            bg: 'bg.subtle',
          },
        },
      },
    },
    striped: {
      true: {
        body: {
          '& tr:nth-of-type(even)': {
            bg: 'bg.muted',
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
          borderColor: 'border.default',
          borderRadius: 'md',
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
