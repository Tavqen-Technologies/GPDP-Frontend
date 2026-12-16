import { createSystem, defaultConfig, defineConfig } from '@chakra-ui/react';
import { breakpoints } from './breakpoints';
import { globalCss } from './global-css';
import { layerStyles } from './layer-styles';
import { alertSlotRecipe } from './recipes/alert.recipe';
import { badgeRecipe } from './recipes/badge.recipe';
import { buttonRecipe } from './recipes/button.recipe';
import { cardSlotRecipe } from './recipes/card.recipe';
import { checkboxSlotRecipe } from './recipes/checkbox.recipe';
import { fieldSlotRecipe } from './recipes/field.recipe';
import { inputRecipe } from './recipes/input.recipe';
import { pinInputSlotRecipe } from './recipes/pin-input.recipe';
import { radioGroupSlotRecipe } from './recipes/radio-group.recipe';
import { selectSlotRecipe } from './recipes/select.recipe';
import { switchSlotRecipe } from './recipes/switch.recipe';
import { tableSlotRecipe } from './recipes/table.recipe';
import { textareaRecipe } from './recipes/textarea.recipe';
import { semanticColors } from './semantic-tokens/colors';
import { semanticShadows } from './semantic-tokens/shadows';
import { semanticSizes } from './semantic-tokens/sizes';
import { textStyles } from './text-styles';
import { durations, easings } from './tokens/animations';
import { borders } from './tokens/borders';
import { colors } from './tokens/colors';
import { radii } from './tokens/radii';
import { shadows } from './tokens/shadows';
import { sizes } from './tokens/sizes';
import { spacing } from './tokens/spacing';
import { fonts, fontSizes, fontWeights, lineHeights } from './tokens/typography';
import { zIndex } from './tokens/z-index';

export const themeConfig = defineConfig({
  globalCss,
  theme: {
    breakpoints,
    tokens: {
      colors,
      fonts,
      fontSizes,
      fontWeights,
      lineHeights,
      spacing,
      sizes,
      radii,
      shadows,
      borders,
      zIndex,
      durations,
      easings,
    },
    semanticTokens: {
      colors: semanticColors,
      shadows: semanticShadows,
      sizes: semanticSizes,
    },
    textStyles,
    layerStyles,
    recipes: {
      button: buttonRecipe,
      input: inputRecipe,
      textarea: textareaRecipe,
      badge: badgeRecipe,
    },
    slotRecipes: {
      alert: alertSlotRecipe,
      card: cardSlotRecipe,
      checkbox: checkboxSlotRecipe,
      field: fieldSlotRecipe,
      pinInput: pinInputSlotRecipe,
      radioGroup: radioGroupSlotRecipe,
      select: selectSlotRecipe,
      switch: switchSlotRecipe,
      table: tableSlotRecipe,
    },
  },
});

export const system = createSystem(defaultConfig, themeConfig);
