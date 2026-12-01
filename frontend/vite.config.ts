import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true // позволяет открывать сайт по локальному IP (удобно проверять mobile-first на телефоне)
  }
})