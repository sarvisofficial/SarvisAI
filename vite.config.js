// vite.config.js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/sarvam': {
        target: 'https://api.sarvam.ai',
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/sarvam/, ''),
      },
    },
  },
})