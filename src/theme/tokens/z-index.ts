import { defineTokens } from '@chakra-ui/react';

export const zIndex = defineTokens.zIndex({
  base: { value: 1 },
  sticky: { value: 100 },
  sidebar: { value: 200 },
  navbar: { value: 300 },
  header: { value: 300 },
  pageDropdown: { value: 400 },
  drawerOverlay: { value: 900 },
  drawer: { value: 910 },
  overlay: { value: 1000 },
  modalOverlay: { value: 1000 },
  modal: { value: 1010 },
  modalContent: { value: 1010 },
  modalDropdown: { value: 1020 },
  popover: { value: 1020 },
  toast: { value: 1100 },
});
