import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const API = process.env.VITE_API_PROXY || 'http://localhost:5000';

export default defineConfig({
  plugins: [react()],
  server: {
    // This workspace has FAT32-corrupted `_nm_*` leftover folders that cannot be
    // deleted. Exclude them from the file watcher so chokidar never ``lstat``s
    // them (which would crash the dev server with an unhandled 'error' event).
    watch: {
      ignored: ['**/_nm_*', '**/_nm_*/**'],
    },
    port: 5173,
    proxy: {
      '/api': { target: API, changeOrigin: true },
      '/games': { target: API, changeOrigin: true },
      '/uploads': { target: API, changeOrigin: true },
      '/socket.io': { target: API, changeOrigin: true, ws: true },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
