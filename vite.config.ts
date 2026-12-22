import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// GitHub Pages serves this repo under /developer-portfolio-world/ and the
// proven publish route deploys the committed docs/ folder from main.
export default defineConfig({
  plugins: [react()],
  base: '/developer-portfolio-world/',
  build: {
    outDir: 'docs',
    emptyOutDir: true,
    chunkSizeWarningLimit: 900,
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
