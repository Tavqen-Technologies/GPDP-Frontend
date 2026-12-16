import { defineSemanticTokens } from '@chakra-ui/react';

export const semanticSizes = defineSemanticTokens.sizes({
  containerPage: { value: '{sizes.pageMaxWidth}' },
  containerContent: { value: '{sizes.contentMaxWidth}' },
  navSidebar: { value: '{sizes.sidebarWidth}' },
  navHeader: { value: '{sizes.headerHeight}' },
  navMobile: { value: '{sizes.mobileNavHeight}' },
  controlMinHeight: { value: '{sizes.touchTarget}' },
});
