import { defineTokens } from '@chakra-ui/react';

export const sizes = defineTokens.sizes({
  touchTarget: { value: '2.875rem' }, // 46px minimum button height per UI Guide
  inputMinHeight: { value: '2.875rem' }, // 46px comfortable input height
  pageMaxWidth: { value: '80rem' }, // 1280px
  contentMaxWidth: { value: '75rem' }, // 1200px
  sidebarWidth: { value: '15.5rem' }, // 248px (within 240-250px UI Guide spec)
  headerHeight: { value: '4.375rem' }, // 70px
  mobileNavHeight: { value: '4rem' }, // 64px
  iconSm: { value: '1rem' }, // 16px
  iconMd: { value: '1.375rem' }, // 22px
  iconLg: { value: '1.625rem' }, // 26px
  iconXl: { value: '2rem' }, // 32px
  iconService: { value: '3.5rem' }, // 56px circular quick service container
});
