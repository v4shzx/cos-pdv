import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
  server: {
    host: true, // Esto hace que Vite escuche en 0.0.0.0
    port: 5173, // Puerto explícito para consistencia
    watch: {
      usePolling: true // Necesario para hot-reload en WSL/algunos entornos Docker
    }
  }
});
