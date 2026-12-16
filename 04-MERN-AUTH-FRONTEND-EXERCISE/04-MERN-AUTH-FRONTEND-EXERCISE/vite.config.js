import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const BACKEND = 'https://YOUR-BACKEND.onrender.com'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': { target: BACKEND, changeOrigin: true },
    },
  },
})
