import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

// base is the repository name, because the docs are served from GitHub Pages at
// mariam899776.github.io/arabic-rtl-ui-kit.
export default defineConfig({
  root: resolve(__dirname),
  base: process.env.DOCS_BASE ?? '/arabic-rtl-ui-kit/',
  plugins: [react()],
  build: {
    outDir: resolve(__dirname, 'dist'),
    emptyOutDir: true,
  },
});
