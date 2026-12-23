import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

/** Writes dist/sw.js with a list of everything that was built, so the app works offline. */
const offline = (): Plugin => {
  let outDir = ''
  return {
    name: 'offline',
    apply: 'build',
    configResolved(config) {
      outDir = join(config.root, config.build.outDir)
    },
    closeBundle() {
      const files = readdirSync(outDir, { recursive: true, withFileTypes: true })
        .filter(entry => entry.isFile() && entry.name !== 'sw.js')
        .map(entry => join(entry.parentPath, entry.name))
        .sort()
      const template = readFileSync(join(import.meta.dirname, 'pwa/sw.js'), 'utf8')

      const hash = createHash('sha256').update(template)
      for (const file of files) hash.update(file.slice(outDir.length)).update(readFileSync(file))

      const urls = files.map(file => file.slice(outDir.length).replaceAll('\\', '/').replace(/^\/index\.html$/, '/'))
      writeFileSync(
        join(outDir, 'sw.js'),
        template.replace('__VERSION__', hash.digest('hex').slice(0, 12)).replace('__FILES__', JSON.stringify(urls)),
      )
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), offline()],
})
