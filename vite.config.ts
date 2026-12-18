import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Project site: https://yeferson2501.github.io/PRIVATA/
export default defineConfig({
  base: '/PRIVATA/',
  plugins: [react()],
  server: { host: '0.0.0.0', port: 5173, strictPort: true },
  preview: { host: '0.0.0.0', port: 4173, strictPort: true },
})
