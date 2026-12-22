import path from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  base: process.env.GITHUB_PAGES === 'true' ? '/life-ontology-os/' : '/',
  plugins: [react()],
  resolve: {
    alias: {
      '@ontology': path.resolve(import.meta.dirname, '../ontology'),
      '@modes': path.resolve(import.meta.dirname, '../modes'),
    },
  },
  server: {
    host: true,
    fs: {
      allow: [path.resolve(import.meta.dirname, '..')],
    },
  },
})
