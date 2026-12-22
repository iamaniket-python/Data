import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // In development, /api is forwarded to the backend, so cookies stay same-origin.
  server: { port: 5173, strictPort: true, proxy: { '/api': 'http://localhost:5000' } },
});