/**
 * Host half of the 运维平台 (`platform.om-agent.cn`) panel.
 *
 * The panel must know *before* it renders whether the platform's response
 * headers let another origin frame it. Only the Host can answer that: the
 * browser's `fetch` cannot read the platform's headers, and a blocked iframe
 * fails silently as an error page.
 *
 * Exposes one read-only same-origin route on the Harness web server:
 *
 *   GET /dsh-om/embed-check[?refresh=1]
 *     -> { url, reachable, embeddable, status, blockers, checkedAt, message? }
 *
 * `blockers` names each header that refuses framing, so the panel can show the
 * exact reason instead of a blank area.
 */
export const inject = ['webServer']

const PREFIX = '/dsh-om'
const CHECK_PATH = `${PREFIX}/embed-check`
const DEFAULT_URL = 'https://platform.om-agent.cn/user-new/#/loginOm?yuxing'
const CHECK_TIMEOUT_MS = 8000
const CACHE_TTL_MS = 30_000

/** In-memory only: a header probe, never persisted. */
let cache = { at: 0, url: '', value: null }

function normalizeUrl(raw) {
  const value = typeof raw === 'string' ? raw.trim() : ''
  if (!value) return DEFAULT_URL
  try {
    const parsed = new URL(value)
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return DEFAULT_URL
    return parsed.toString()
  } catch {
    return DEFAULT_URL
  }
}

function sendJson(res, status, body) {
  const text = JSON.stringify(body)
  res.statusCode = status
  res.setHeader('content-type', 'application/json; charset=utf-8')
  res.setHeader('content-length', String(Buffer.byteLength(text)))
  res.setHeader('cache-control', 'no-store')
  res.setHeader('x-content-type-options', 'nosniff')
  res.end(text)
}

/**
 * Read the platform's framing policy.
 * `X-Frame-Options` wins over CSP `frame-ancestors` in current browsers.
 */
function readFramePolicy(headers) {
  const blockers = []
  const xfo = (headers.get('x-frame-options') ?? '').trim()
  const csp = (headers.get('content-security-policy') ?? '').trim()

  if (xfo) {
    const upper = xfo.toUpperCase()
    const allowsAny = upper.includes('ALLOWALL') || upper.includes('ALLOW-FROM *')
    if (!allowsAny) {
      blockers.push({
        header: 'x-frame-options',
        value: xfo,
        detail: upper.includes('DENY')
          ? 'DENY：任何来源都不允许嵌入'
          : 'SAMEORIGIN：只允许平台自己的页面嵌入',
      })
    }
  }

  const ancestors = /frame-ancestors([^;]*)/i.exec(csp)
  if (ancestors) {
    const value = ancestors[1].trim()
    const allowsAny = value === '*' || value === ''
    if (!allowsAny && !/\*/.test(value)) {
      blockers.push({
        header: 'content-security-policy: frame-ancestors',
        value,
        detail: '只允许列出的来源嵌入本页',
      })
    }
  }

  return blockers
}

async function probe(url) {
  const checkedAt = new Date().toISOString()
  let response
  try {
    response = await fetch(url, {
      method: 'GET',
      redirect: 'follow',
      signal: AbortSignal.timeout(CHECK_TIMEOUT_MS),
      headers: {
        accept: 'text/html,application/xhtml+xml',
        'user-agent':
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36 dsh-om-platform/0.1',
      },
    })
  } catch (error) {
    return {
      url,
      reachable: false,
      embeddable: false,
      status: 0,
      blockers: [],
      checkedAt,
      message: error instanceof Error ? error.message : String(error),
    }
  }

  // The body is irrelevant; drain it so the socket is released.
  try {
    await response.arrayBuffer()
  } catch {
    // A truncated body does not change the header verdict.
  }

  const blockers = readFramePolicy(response.headers)
  return {
    url,
    reachable: true,
    embeddable: blockers.length === 0,
    status: response.status,
    blockers,
    checkedAt,
  }
}

export function apply(ctx, config = {}) {
  const url = normalizeUrl(config.url)

  async function handler(req, res) {
    try {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        sendJson(res, 405, { error: 'method not allowed' })
        return
      }
      const requestUrl = new URL(req.url ?? '/', 'http://127.0.0.1')
      if (requestUrl.pathname !== CHECK_PATH) {
        sendJson(res, 404, { error: 'not found' })
        return
      }
      const force = requestUrl.searchParams.get('refresh') === '1'
      const fresh =
        !force && cache.value !== null && cache.url === url && Date.now() - cache.at < CACHE_TTL_MS
      if (!fresh) {
        cache = { at: Date.now(), url, value: await probe(url) }
      }
      sendJson(res, 200, cache.value)
    } catch (error) {
      console.warn(`[om-platform] ${error instanceof Error ? error.message : String(error)}`)
      sendJson(res, 500, { error: 'embed check failed' })
    }
  }

  ctx.effect(
    () => ctx.webServer.register({ kind: 'prefix', path: PREFIX, handler }),
    'om-platform: embed-check route',
  )
}
