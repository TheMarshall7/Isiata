// Entry point on Cloudflare: small files from the asset store, audio, video and large images from R2, pages from Next.js.
import site from '../.open-next/worker.js'
export { DOQueueHandler, DOShardedTagCache, BucketCachePurge } from '../.open-next/worker.js'

const AUDIO_VIDEO = /\.(mp3|wav|mp4)$/i
const STORED = /\.(mp3|wav|mp4|png|jpe?g|webp|gif|svg)$/i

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
async function media(request, env, url) {
  const key = decodeURIComponent(url.pathname.slice(1))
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
    if (request.method === 'GET' || request.method === 'HEAD') {
      // Small files, then R2, then the site. See scripts/media-to-r2.mjs for what lives where.
      if (!AUDIO_VIDEO.test(url.pathname)) {
        const file = await env.ASSETS.fetch(request)
        if (file.status !== 404) response = file
      }
      if (!response && STORED.test(url.pathname)) response = await media(request, env, url)
    }
    response ??= await site.fetch(request, env, ctx)
    response = new Response(response.body, response)
    if (LIVE_HOSTS.has(url.hostname)) response.headers.set('Strict-Transport-Security', 'max-age=63072000')
    else response.headers.set('X-Robots-Tag', 'noindex')
    return response
  },
}
