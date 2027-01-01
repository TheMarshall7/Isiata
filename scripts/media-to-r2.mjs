// Cloudflare only: audio, video and images over 200 KB live in R2, not in the site's asset store.
// Cloudflare limits assets to 25 MB each, and large ones stalled on first load when tested.
//   node scripts/media-to-r2.mjs upload   send every file that belongs in R2
//   node scripts/media-to-r2.mjs strip    remove them from .open-next/assets after a build
import { execFile } from 'node:child_process'
import { readdirSync, rmSync, statSync } from 'node:fs'
import { extname, join } from 'node:path'
import { promisify } from 'node:util'

const BUCKET = 'isiata-site-media'
const TYPES = { '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.mp4': 'video/mp4', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml' }
const ALWAYS = new Set(['.mp3', '.wav', '.mp4'])
const run = promisify(execFile)

function pick(root) {
  return readdirSync(root, { recursive: true, withFileTypes: true })
    .filter((f) => f.isFile())
    .map((f) => join(f.parentPath, f.name))
    .filter((p) => {
      const ext = extname(p).toLowerCase()
      return TYPES[ext] && (ALWAYS.has(ext) || statSync(p).size > 200 * 1024)
    })
    .map((path) => ({ path, key: path.slice(join(root).length + 1).replaceAll('\\', '/') }))
    .filter((f) => !f.key.startsWith('_next/'))
}

const [mode, root = mode === 'strip' ? '.open-next/assets' : 'public'] = process.argv.slice(2)
const files = pick(root)
if (mode === 'strip') {
  for (const f of files) rmSync(f.path)
  console.log(`removed ${files.length} files from ${root}`)
} else if (mode === 'upload') {
  const queue = [...files]
  let done = 0
  const failed = []
  await Promise.all([...Array(6)].map(async () => {
    while (queue.length) {
      const f = queue.shift()
      let sent = false
      for (let i = 0; i < 3 && !sent; i++) {
        sent = await run(process.execPath, ['node_modules/wrangler/bin/wrangler.js', 'r2', 'object', 'put', `${BUCKET}/${f.key}`, `--file=${f.path}`, `--content-type=${TYPES[extname(f.path).toLowerCase()]}`, '--cache-control=public, max-age=86400', '--remote'])
          .then(({ stdout }) => stdout.includes('Upload complete'), () => false)
      }
      if (sent) done++
      else failed.push(f.key)
    }
  }))
  console.log(`uploaded ${done} of ${files.length}`, failed)
  if (failed.length) process.exitCode = 1
} else {
  throw new Error('use: upload or strip')
}
