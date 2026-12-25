// Prints one version's section of CHANGELOG.md: node scripts/release-notes.js v1.1.0
import { readFileSync } from 'node:fs'

const version = process.argv[2]
const sections = readFileSync(new URL('../CHANGELOG.md', import.meta.url), 'utf8').split(/^## /m)
const section = sections.find((s) => s.startsWith(`[${version}]`))
if (!section) {
  console.error(`CHANGELOG.md has no section for ${version}`)
  process.exit(1)
}
// Drop the heading, and the link list at the end of the file
console.log(section.split('\n').slice(1).filter((line) => !/^\[v[\d.]+\]: /.test(line)).join('\n').trim())
