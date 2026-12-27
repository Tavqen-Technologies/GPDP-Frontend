import { fileURLToPath, URL } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const apiProxyTarget = env.VITE_BACKEND_PROXY_TARGET || 'http://localhost:4000';

  return {
    base: '/',
    plugins: [react()],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      port: 5173,
      strictPort: true,
      ...(env.VITE_API_MODE === 'live'
        ? {
            proxy: {
              '/api': {
                target: apiProxyTarget,
                changeOrigin: true,
              },
            },
          }
        : {}),
    },
    preview: {
      port: 4173,
    },
    build: {
      outDir: 'dist',
      sourcemap: mode !== 'production',
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              {
                name: 'vendor-react',
                test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/,
              },
              {
                name: 'vendor-chakra',
                test: /node_modules[\\/](@chakra-ui|@emotion|@ark-ui|@zag-js)[\\/]/,
              },
              {
                name: 'vendor-query',
                test: /node_modules[\\/](@tanstack|axios|zustand|zod|react-hook-form|@hookform)[\\/]/,
              },
              {
                name: 'vendor-icons',
                test: /node_modules[\\/]react-icons[\\/]/,
              },
            ],
          },
        },
      },
    },
  };
});
