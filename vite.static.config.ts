import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

export default defineConfig({
  base: '/moidit-product-control/',
  plugins: [react()],
  build: {
    outDir: 'pages-dist',
    emptyOutDir: true,
    rollupOptions: {
      input: resolve(process.cwd(), 'static-index.html'),
    },
  },
});
