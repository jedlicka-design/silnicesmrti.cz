import { defineConfig } from 'vite';

export default defineConfig({
  // MapLibre's worker is an ES module.
  worker: { format: 'es' },
  build: {
    // MapLibre alone is ~1 MB minified; that is expected.
    chunkSizeWarningLimit: 1500,
  },
});
