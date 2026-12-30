import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages serves a project site from /<repo>/. Set SITE_BASE=/ for a custom domain.
export default defineConfig({
  base: process.env.SITE_BASE ?? '/god-stack/',
  plugins: [react()],
  ssr: { noExternal: true },
});
