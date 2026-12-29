import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { copyFileSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'copy-root-pwa-icons',
      closeBundle() {
        const publicOutput = resolve(process.cwd(), 'dist')
        mkdirSync(publicOutput, { recursive: true })
        copyFileSync(resolve(process.cwd(), 'icon-192.png'), resolve(publicOutput, 'icon-192.png'))
        copyFileSync(resolve(process.cwd(), 'icon-512.png'), resolve(publicOutput, 'icon-512.png'))
      },
    },
  ],
  server: {
    host: true,
    port: 5173,
  },
})
