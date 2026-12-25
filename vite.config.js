import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'))

// CAT_BASE_PATH=/cat builds the app to live at example.com/cat instead of the
// site root. The files then go to dist/cat, so dist can be served as it is.
const path = (process.env.CAT_BASE_PATH ?? '').replace(/^\/+|\/+$/g, '')

/** Writes sw.js with the list of files to keep for offline use. */
function offlineSupport() {
  return {
    name: 'offline-support',
    apply: 'build',
    generateBundle(_, bundle) {
      const files = Object.keys(bundle)
        // Other alphabets are fetched only if a page needs them
        .filter((f) => /\.(js|css)$/.test(f) || /inter-latin-wght.*\.woff2$/.test(f))
        .sort()
      const version = createHash('sha256').update(files.join() + bundle['index.html']?.source).digest('hex').slice(0, 10)
      const source = readFileSync(new URL('./src/pwa/sw.js', import.meta.url), 'utf8')
        .replace('+ VERSION', `+ '${version}'`)
        .replace('addAll(FILES)', `addAll(${JSON.stringify(['./', 'logo.svg', ...files])})`)
      this.emitFile({ type: 'asset', fileName: 'sw.js', source })
    },
  }
}

export default defineConfig({
  base: path ? `/${path}/` : '/',
  build: { outDir: path ? `dist/${path}` : 'dist' },
  plugins: [react(), offlineSupport()],
  // Shown in the sidebar, so package.json is the only place to change it
  define: { __APP_VERSION__: JSON.stringify(version) },
})
