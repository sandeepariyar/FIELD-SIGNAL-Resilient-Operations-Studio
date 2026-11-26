import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  // GitHub Pages publishes this repository under /<repository-name>/.
  // Other hosts (including the existing private Site) continue using /.
  base: loadEnv(mode, '.', 'DEPLOY_').DEPLOY_BASE_PATH || '/',
  build: { target: 'es2022', rollupOptions: { input: { operations: 'index.html', designSystem: 'design-system/index.html', info: 'info/index.html' } } },
}));
