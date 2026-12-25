import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'))

export default defineConfig({
  plugins: [react()],
  // Shown in the sidebar, so package.json is the only place to change it
  define: { __APP_VERSION__: JSON.stringify(version) },
})
