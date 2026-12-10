import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages serves the app from https://samborvadym.github.io/wheel-of-fortune/
  base: '/wheel-of-fortune/',
  plugins: [react()],
  server: {
    port: 3000,
  },
})
