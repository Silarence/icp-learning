import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  root: '.',
  publicDir: 'public',
  build: {
    outDir: 'dist',
    assetsInlineLimit: 0,
  },
  server: {
    port: 8080,
    open: false,
  },
  test: {
    include: ['tests/**/*.test.js'],
  },
});
