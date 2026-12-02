import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // PORT 3000 is required by the assessment. `host: true` makes the dev server
  // reachable via both localhost and 127.0.0.1 (Cypress can use either).
  server: { port: 3000, strictPort: true, host: true },
  preview: { port: 3000, host: true },
});
