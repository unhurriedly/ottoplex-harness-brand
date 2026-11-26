// Run from any directory; --check verifies freshness without changing the client.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'

const at = path => new URL('../' + path, import.meta.url)
const text = path => readFileSync(at(path), 'utf8')
const client = text('client.js')
const start = '    // BEGIN GENERATED SPLASH (scripts/build-preview.mjs)\n'
const end = '    // END GENERATED SPLASH\n'
const [before, block, ...extra] = client.split(start)
const [old, after, ...duplicates] = (block || '').split(end)
if (extra.length || duplicates.length || after === undefined) throw Error('Expected one pair of generated splash markers')

const audio = Object.fromEntries(readdirSync(at('lib/assets/')).filter(f => f.endsWith('.mp3')).sort().map(file => [
  file.slice(0, -4), readFileSync(at('lib/assets/' + file)).toString('base64'),
]))
const generated = `    const SPLASH_VERSION = ${JSON.stringify(JSON.parse(text('package.json')).version)};\n` +
  `    const SPLASH_CSS = ${JSON.stringify(text('lib/splash.css'))};\n` +
  `    const SPLASH_AUDIO = ${JSON.stringify(audio)};\n` +
  `    function runBundledSplash(fetch) {\n${text('lib/splash.js')}\n    }\n`
if (generated !== old) {
  if (process.argv.includes('--check')) throw Error('Bundled splash is stale; run node plugin/scripts/build-preview.mjs')
  writeFileSync(at('client.js'), before + start + generated + end + after)
}
