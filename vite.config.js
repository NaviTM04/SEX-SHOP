import storefrontTheme from './storefrontTheme.js'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // La carpeta coincide con las reglas de vercel.json: si falta un archivo, no se sirve la página en su lugar.
  build: { assetsDir: 'static' },
  css: { postcss: { plugins: [storefrontTheme()] } },
})
