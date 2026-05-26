import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

export default defineConfig({
  plugins: [react()],
  define: {
    'process.env.NODE_ENV': JSON.stringify('production')
  },
  build: {
    outDir: '.',
    emptyOutDir: false,
    rollupOptions: {
      input: resolve(process.cwd(), 'experience-journey.jsx'),
      output: {
        format: 'iife',
        entryFileNames: 'experience-journey.bundle.js',
        inlineDynamicImports: true
      }
    }
  }
});
