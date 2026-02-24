import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages repo path — must match the repository name
const BASE = '/RelayPoint-Ops-Management/';

export default defineConfig({
  plugins: [react()],
  base: BASE,
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
  resolve: {
    extensions: ['.jsx', '.js', '.ts', '.tsx'],
  },
});
