import { defineConfig } from 'vite'
export default defineConfig({
  base: './',
  publicDir: 'publik',
  build: {
    assetsInlineLimit: 100000,
    target: 'es2022',
    chunkSizeWarningLimit: 1500,
  },
})
