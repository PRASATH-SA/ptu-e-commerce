import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// When frontend and backend run on different ports, set VITE_API_URL in .env (e.g. http://localhost:5000)
const apiTarget = process.env.VITE_API_URL || 'http://localhost:8000';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    allowedHosts: ['position-accept-sometimes-manufacture.trycloudflare.com'],
    proxy: {
      '/api': {
        target: apiTarget,
        changeOrigin: true,
      },
    },
  },
});
