import { defineTokens } from '@chakra-ui/react';

export const sizes = defineTokens.sizes({
  touchTarget: { value: '2.75rem' }, // 44px minimum comfortable touch target
  inputMinHeight: { value: '2.75rem' }, // 44px
  pageMaxWidth: { value: '80rem' }, // 1280px
  contentMaxWidth: { value: '75rem' }, // 1200px
  sidebarWidth: { value: '16.5rem' }, // 264px
  headerHeight: { value: '4rem' }, // 64px
  mobileNavHeight: { value: '4rem' }, // 64px
  iconSm: { value: '1rem' }, // 16px
  iconMd: { value: '1.25rem' }, // 20px
  iconLg: { value: '1.5rem' }, // 24px
  iconXl: { value: '2rem' }, // 32px
  iconService: { value: '2.5rem' }, // 40px
});
