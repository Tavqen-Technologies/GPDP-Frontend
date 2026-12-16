import { createSystem, defaultConfig, defineConfig } from '@chakra-ui/react';

const customConfig = defineConfig({
  globalCss: {
    'html, body': {
      minHeight: '100%',
    },
  },
});

export const system = createSystem(defaultConfig, customConfig);
