import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Firebase SDK makes one bundle ~530 kB (~160 kB gzipped) – expected.
  build: { chunkSizeWarningLimit: 800 },
})
