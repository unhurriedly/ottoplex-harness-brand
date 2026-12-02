import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { Readable } from 'node:stream'

const home = mkdtempSync(join(tmpdir(), 'ottoplex-route-test-'))
process.env.DSH_HOME = home
process.on('exit', () => rmSync(home, { recursive: true, force: true }))
const { apply } = await import('../index.js')

const routes = new Map()
const cleanups = []
let transform
apply({
  get(name) {
    if (name === 'connection') return { requestRejection: req => req.reject }
    if (name === 'webServer') return {
      register(route) { routes.set(route.path, route); return () => routes.delete(route.path) },
      tapIndex(fn) { transform = fn; return () => { transform = null } },
    }
  },
  effect(fn) { cleanups.push(fn()) },
})
async function read(path, reject, patch) {
  let status = 200
  let body = Buffer.alloc(0)
  const headers = {}
  const req = Readable.from(patch ? [Buffer.from(JSON.stringify({ patch }))] : [])
  Object.assign(req, { method: patch ? 'POST' : 'GET', url: path, reject })
  await routes.get(path).handler(req, {
    set statusCode(value) { status = value },
    writeHead(value, fields) { status = value; Object.assign(headers, fields) },
    end(value) { if (value) body = Buffer.from(value) },
  })
  return { status, body, headers }
}
for (const asset of ['splash.js', 'splash.css']) {
  const result = await read('/ottoplex-startup/' + asset)
  assert.equal(result.status, 200)
  assert.deepEqual(result.body, readFileSync(new URL('../lib/' + asset, import.meta.url)))
  assert.ok(result.body.length > 1000)
  assert.equal(result.headers['Content-Length'], String(result.body.length))
  assert.equal((await read('/ottoplex-startup/' + asset, 401)).status, 401)
}
const configPath = '/ottoplex-startup/config'
const configFile = join(home, 'ottoplex-startup.json')
writeFileSync(configFile, JSON.stringify({ identity: 'LEGACY OPERATOR' }))
const config = JSON.parse((await read(configPath)).body)
assert.equal(config.version, JSON.parse(readFileSync(new URL('../package.json', import.meta.url))).version)
assert.equal(config.defaults.brand1, 'OTTOPLEX')
assert.equal(config.defaults.welcomeSpeech, '欢迎使用 OttoPlex Harness')
assert.equal(config.config.welcomeSpeech, config.defaults.welcomeSpeech)
assert.equal(config.defaults.landingPage, 'new-session')
assert.equal(config.config.landingPage, 'new-session', 'older configs inherit the default landing page')
for (const landingPage of ['panel:fixture-gallery', 'panel:' + 'long-extension-panel-'.repeat(5), 'new-session', 'browser']) {
  const saved = await read(configPath, undefined, { landingPage })
  assert.equal(saved.status, 200)
  assert.equal(JSON.parse(saved.body).config.landingPage, landingPage)
  assert.equal(JSON.parse(readFileSync(configFile)).landingPage, landingPage)
  assert.equal(JSON.parse((await read(configPath)).body).config.landingPage, landingPage)
  assert.ok(transform('<html><body></body></html>').includes(`"landingPage":"${landingPage}"`))
}
for (const welcomeSpeech of ['Welcome, pilot. 欢迎。', '']) {
  const saved = await read(configPath, undefined, { welcomeSpeech })
  assert.equal(saved.status, 200)
  assert.equal(JSON.parse(saved.body).config.welcomeSpeech, welcomeSpeech)
  assert.equal(JSON.parse(readFileSync(configFile)).welcomeSpeech, welcomeSpeech)
  const loaded = JSON.parse((await read(configPath)).body).config
  assert.equal(loaded.welcomeSpeech, welcomeSpeech)
  assert.equal(loaded.identity, 'LEGACY OPERATOR')
}
const html = transform('<html><head></head><body></body></html>')
assert.ok(html.includes('/ottoplex-startup/splash.js'))
assert.ok(html.includes('ottoplex-startup-root'))
for (const cleanup of cleanups) cleanup()
assert.equal(routes.size, 0)
console.log('PASS Host resource bodies, authentication, manifest version, injection and disposal')
