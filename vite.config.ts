import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Served from https://<user>.github.io/magnetism/ on GitHub Pages
export default defineConfig({
  base: '/magnetism/',
  plugins: [react()],
})
