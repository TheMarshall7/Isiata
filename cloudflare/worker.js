// Entry point on Cloudflare: every file comes from R2 (see scripts/files-to-r2.mjs), pages from Next.js.
import site from '../.open-next/worker.js'
import { r2Key } from './r2-key.mjs'
export { DOQueueHandler, DOShardedTagCache, BucketCachePurge } from '../.open-next/worker.js'

const FILE = /\.[a-z0-9]+$/i

const LIVE_HOSTS = new Set(['www.isiata.com', 'isiata.com'])

/** Any other address is a test copy: locked unless the visitor came through the private link. */
function locked(request, env, url) {
  if (LIVE_HOSTS.has(url.hostname)) return null
  const key = env.TRIAL_KEY
  if (key && url.searchParams.get('key') === key) {
    url.searchParams.delete('key')
    return new Response(null, {
      status: 302,
      headers: {
        Location: url.pathname + url.search,
        'Set-Cookie': `trial=${key}; Path=/; Max-Age=2592000; HttpOnly; Secure; SameSite=Lax`,
        'Cache-Control': 'no-store',
      },
    })
  }
  const cookies = (request.headers.get('Cookie') ?? '').split(/;\s*/)
  if (key && cookies.includes(`trial=${key}`)) return null
  return new Response('This is a private test copy.', {
    status: 401,
    headers: { 'X-Robots-Tag': 'noindex', 'Cache-Control': 'no-store' },
  })
}

/** Serves one R2 object, with byte ranges: iPhones need them to play and skip through a file. */
async function stored(request, env, url) {
  let key
  try {
    key = r2Key(decodeURIComponent(url.pathname.slice(1)))
  } catch {
    return null
  }
  const wantsRange = request.headers.has('Range')
  let object
  try {
    object = await env.MEDIA.get(key, { range: request.headers, onlyIf: request.headers })
  } catch {
    return new Response(null, { status: 416 })
  }
  if (!object) return null
  const headers = new Headers()
  object.writeHttpMetadata(headers)
  headers.set('ETag', object.httpEtag)
  headers.set('Accept-Ranges', 'bytes')
  if (!('body' in object)) return new Response(null, { status: 304, headers })
  let status = 200
  let length = object.size
  if (wantsRange && object.range) {
    const start = object.range.offset ?? object.size - object.range.suffix
    length = object.range.length ?? object.size - start
    headers.set('Content-Range', `bytes ${start}-${start + length - 1}/${object.size}`)
    status = 206
  }
  headers.set('Content-Length', String(length))
  return new Response(request.method === 'HEAD' ? null : object.body, { status, headers })
}

/** Next.js reads its built pages through env.ASSETS. This answers from R2 instead of Cloudflare's asset store. */
function filesFromR2(env) {
  return {
    async fetch(input, init) {
      const request = new Request(input, init)
      return (await stored(request, env, new URL(request.url))) ?? new Response(null, { status: 404 })
    },
  }
}

/** Resizing is not set up on Cloudflare, so /_next/image answers with the original file at full quality. */
function original(request, url) {
  const source = url.pathname === '/_next/image' ? url.searchParams.get('url') : null
  return source?.startsWith('/') && !source.startsWith('//') ? new Request(new URL(source, url), request) : request
}

export default {
  async fetch(incoming, env, ctx) {
    const request = original(incoming, new URL(incoming.url))
    const url = new URL(request.url)
    if (url.hostname === 'isiata.com' || (url.hostname === 'www.isiata.com' && url.protocol === 'http:')) {
      return Response.redirect(`https://www.isiata.com${url.pathname}${url.search}`, 308)
    }
    const stop = locked(request, env, url)
    if (stop) return stop

    let response
    const read = request.method === 'GET' || request.method === 'HEAD'
    if (read && FILE.test(url.pathname) && !url.pathname.startsWith('/cdn-cgi/')) response = await stored(request, env, url)
    response ??= await site.fetch(request, { ...env, ASSETS: filesFromR2(env) }, ctx)
    response = new Response(response.body, response)
    if (LIVE_HOSTS.has(url.hostname)) response.headers.set('Strict-Transport-Security', 'max-age=63072000')
    else response.headers.set('X-Robots-Tag', 'noindex')
    return response
  },
}
