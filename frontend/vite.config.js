import { fileURLToPath, URL } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// One Express service serves this bundle and the API from the same origin, so
// no CORS proxy is needed in production. The dev proxy only points Vite at the
// local API server.
export default defineConfig({
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: {
    proxy: { '/api': 'http://localhost:3000' },
  },
  build: {
    outDir: '../build',
    emptyOutDir: true,
  },
  plugins: [react()],
});
