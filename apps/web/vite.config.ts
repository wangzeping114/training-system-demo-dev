import path from 'node:path'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const webRoot = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  base: '/app/',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(webRoot, 'src'),
    },
  },
  server: {
    proxy: {
      '/api': {
        target: 'https://localhost:7152',
        changeOrigin: true,
        secure: false,
      },
    },
  },
  build: {
    outDir: path.resolve(
      webRoot,
      '../api/src/TrainingSystem.Api/wwwroot/app',
    ),
    emptyOutDir: true,
  },
})
