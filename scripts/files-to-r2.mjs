// Cloudflare only: sends every site file (public, scripts, styles, built pages) to R2.
// The Worker serves them from there. Cloudflare's own asset store stalled for 5 to 20 seconds
// on files nobody had opened recently (tested January 2027).
//   node scripts/files-to-r2.mjs     run after a build, before wrangler deploy
import { execFile } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, extname, join } from 'node:path'
import { promisify } from 'node:util'
import { r2Key } from '../cloudflare/r2-key.mjs'

const BUCKET = 'isiata-site-media'
// What is already in R2, by content. Commit the first one after an upload; the second is per computer.
const PUBLIC_SENT = 'scripts/r2-files.json'
const BUILD_SENT = '.wrangler/r2-build.json'
const SKIP = new Set(['BUILD_ID', '_headers'])
const TYPES = {
  '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.mp4': 'video/mp4',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
  '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.woff': 'font/woff',
  '.cache': 'application/json', '.json': 'application/json', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml', '.pdf': 'application/pdf', '.zip': 'application/zip',
}
const run = promisify(execFile)
const read = (file) => (existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {})
const save = (file, sent) => {
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, JSON.stringify(Object.fromEntries(Object.entries(sent).sort(([a], [b]) => (a < b ? -1 : 1))), null, 2) + '\n')
}

const files = new Map()
// The build leaves finished pages in .open-next/cache; Next.js asks for them under cdn-cgi/_next_cache.
for (const [root, prefix] of [['.open-next/assets', ''], ['.open-next/cache', 'cdn-cgi/_next_cache/'], ['public', '']]) {
  for (const f of readdirSync(root, { recursive: true, withFileTypes: true })) {
    if (!f.isFile()) continue
    const path = join(f.parentPath, f.name)
    const key = prefix + r2Key(path.slice(join(root).length + 1).replaceAll('\\', '/'))
    if (!SKIP.has(key)) files.set(key, path)
  }
}

// Without them every page is rendered on request, which goes over Cloudflare's free CPU limit (error 1102).
if (![...files.keys()].some((key) => key.startsWith('cdn-cgi/_next_cache/'))) throw new Error('No built pages found: run the build first')

const built = (key) => key.startsWith('_next/') || key.startsWith('cdn-cgi/')
const publicSent = read(PUBLIC_SENT)
const buildSent = read(BUILD_SENT)
const queue = []
for (const [key, path] of files) {
  const type = TYPES[extname(path).toLowerCase()]
  if (!type) throw new Error(`No content type for ${key}: add it to TYPES`)
  const sent = built(key) ? buildSent : publicSent
  const hash = createHash('sha1').update(readFileSync(path)).digest('hex')
  if (sent[key] !== hash) queue.push({ key, path, type, hash, sent, cache: key.startsWith('_next/static/') ? 'public, max-age=31536000, immutable' : 'public, max-age=86400' })
}

// One bulk upload per content type and cache rule: wrangler sets those for the whole batch.
const batches = Map.groupBy(queue, (f) => `${f.type}|${f.cache}`)
const list = '.wrangler/r2-batch.json'
const failed = []
let done = 0
mkdirSync('.wrangler', { recursive: true })
for (const batch of batches.values()) {
  writeFileSync(list, JSON.stringify(batch.map((f) => ({ key: f.key, file: f.path }))))
  const args = ['node_modules/wrangler/bin/wrangler.js', 'r2', 'bulk', 'put', BUCKET, `--filename=${list}`, `--content-type=${batch[0].type}`, `--cache-control=${batch[0].cache}`, '--concurrency=10', '--remote', '--force']
  let error
  for (let i = 0; i < 3; i++) {
    error = await run(process.execPath, args, { maxBuffer: 1e8 }).then(() => null, (e) => e)
    if (!error) break
  }
  if (error) {
    failed.push(...batch.map((f) => f.key))
    console.error(`${error.stdout ?? ''}${error.stderr ?? ''}`.slice(0, 1500))
    continue
  }
  for (const f of batch) f.sent[f.key] = f.hash
  done += batch.length
}
rmSync(list, { force: true })
save(PUBLIC_SENT, publicSent)
save(BUILD_SENT, buildSent)
console.log(`uploaded ${done} of ${queue.length} new or changed, ${files.size} in total`, failed)
if (failed.length) process.exitCode = 1
