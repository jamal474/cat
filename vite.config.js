import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'))

// CAT_BASE_PATH=/cat builds the app to live at example.com/cat instead of the
// site root. The files then go to dist/cat, so dist can be served as it is.
const path = (process.env.CAT_BASE_PATH ?? '').replace(/^\/+|\/+$/g, '')

export default defineConfig({
  base: path ? `/${path}/` : '/',
  build: { outDir: path ? `dist/${path}` : 'dist' },
  plugins: [react()],
  // Shown in the sidebar, so package.json is the only place to change it
  define: { __APP_VERSION__: JSON.stringify(version) },
})
