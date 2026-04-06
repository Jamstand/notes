import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/auth': 'http://localhost:3001',
      '/notes': 'http://localhost:3001',
      '/notebooks': 'http://localhost:3001',
      '/tags': 'http://localhost:3001',
      '/search': 'http://localhost:3001',
    },
  },
});
