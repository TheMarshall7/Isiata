/**
 * Adds a beat to /beats, or updates it if the title already exists.
 *
 *   npm run add-beat -- "C:\path\to\beat.wav" --title "Night Drive" --bpm 142 --key "F minor" --genre "Trap" --tags "Dark, Piano" --start 45
 *
 * --genre   the category it is filed under. Reuse the same spelling each time.
 * --tags    comma separated moods, instruments or styles people can filter by
 * --start   where the preview begins, in seconds (default 0). Pick the best part.
 * --length  seconds of preview (default 50)
 * --fade    seconds of fade at the end (default 2.5). Use 0.3 to stop right before a drop.
 * --sections   the parts of the preview and the second each begins on, shown around the ring:
 *              "Verse 0, Chorus 6.61". Left out, the old ones stay, so give them again if --start changes.
 * --form    orb | ring | gem | twist | knot    the gold sculpture (default: next in rotation)
 * --no-stems   this beat has no stems, so that license is switched off (--has-stems turns it back on)
 * --metal   gold | rose | platinum | bronze | onyx
 *
 * Only the preview goes on the site. The full file is never copied into the project.
 * Needs ffmpeg on the PATH.
 */
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

const FORMS = ['orb', 'ring', 'gem', 'twist', 'knot']
const METALS = ['gold', 'platinum', 'rose', 'onyx', 'bronze']
/** Every preview plays at this loudness. Low enough that a punchy mix gets there without a limiter. */
const PREVIEW_LUFS = -17.5
const BARS = 180

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const catalogPath = join(root, 'src/lib/beats/catalog.json')
const previewDir = join(root, 'public/beats/previews')

function fail(message) {
  console.error(message)
  process.exit(1)
}

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    title: { type: 'string' },
    bpm: { type: 'string' },
    key: { type: 'string' },
    genre: { type: 'string' },
    tags: { type: 'string' },
    start: { type: 'string', default: '0' },
    length: { type: 'string', default: '50' },
    fade: { type: 'string', default: '2.5' },
    sections: { type: 'string' },
    form: { type: 'string' },
    metal: { type: 'string' },
    sample: { type: 'boolean', default: false },
    'no-stems': { type: 'boolean', default: false },
    'has-stems': { type: 'boolean', default: false },
  },
})

const source = positionals[0]
if (!source || !values.title || !values.bpm || !values.key) {
  fail('Usage: npm run add-beat -- "<audio file>" --title "Name" --bpm 140 --key "F minor" --genre "Trap" [--tags "Dark, Piano"] [--start 45]')
}
if (!existsSync(source)) fail(`No file at ${source}`)
const bpm = Number(values.bpm)
const start = Number(values.start)
const previewSeconds = Number(values.length)
const fade = Number(values.fade)
if (!Number.isFinite(bpm) || bpm <= 0) fail('--bpm must be a number')
if (!Number.isFinite(start) || start < 0) fail('--start must be a number of seconds')
if (!(previewSeconds >= 5)) fail('--length must be at least 5 seconds')
if (!(fade > 0 && fade < previewSeconds)) fail('--fade must be a number of seconds, shorter than the preview')
if (values.form && !FORMS.includes(values.form)) fail(`--form must be one of: ${FORMS.join(', ')}`)
if (values.metal && !METALS.includes(values.metal)) fail(`--metal must be one of: ${METALS.join(', ')}`)

const slug = values.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
if (!slug) fail('The title needs at least one letter or number')

const catalog = existsSync(catalogPath) ? JSON.parse(readFileSync(catalogPath, 'utf8')) : []
const at = catalog.findIndex((b) => b.slug === slug)
const old = catalog[at]
const n = catalog.length
const genre = values.genre?.trim() || old?.genre
if (!genre) fail('Add a --genre, for example --genre "Trap"')
const capital = (t) => t[0].toUpperCase() + t.slice(1)
const tags = values.tags
  ? [...new Set(values.tags.split(',').map((t) => t.trim()).filter(Boolean).map(capital))]
  : (old?.tags ?? [])

const sections = values.sections
  ? values.sections.split(',').map((part) => {
      const [, name, second] = part.trim().match(/^(.+?)\s+(\d+(?:\.\d+)?)$/) ?? fail(`Could not read the section "${part.trim()}". Write it like "Chorus 6.61"`)
      return { name: capital(name), at: Number(second) }
    })
  : old?.sections
if (values.sections && (sections[0].at !== 0 || sections.some((s, i) => s.at >= previewSeconds || (i > 0 && s.at <= sections[i - 1].at)))) {
  fail(`--sections must start at 0, go up in order and end before ${previewSeconds}`)
}

function ffmpeg(args) {
  const run = spawnSync('ffmpeg', ['-v', 'error', ...args], { maxBuffer: 1 << 28 })
  if (run.error) fail(`Could not run ffmpeg: ${run.error.message}`)
  if (run.status !== 0) fail(run.stderr.toString())
  return run.stdout
}

// Decode the chosen section to measure it.
const pcm = ffmpeg(['-ss', String(start), '-t', String(previewSeconds), '-i', source, '-ac', '1', '-ar', '22050', '-f', 's16le', '-'])
const samples = new Int16Array(pcm.buffer, pcm.byteOffset, Math.floor(pcm.byteLength / 2))
const seconds = samples.length / 22050
if (seconds < 5) fail(`Only ${seconds.toFixed(1)}s of audio after ${start}s. Choose an earlier --start.`)

const size = Math.floor(samples.length / BARS)
const rms = Array.from({ length: BARS }, (_, b) => {
  let sum = 0
  for (let i = b * size; i < (b + 1) * size; i++) sum += samples[i] * samples[i]
  return Math.sqrt(sum / size)
})
const top = Math.max(...rms, 1)
const peaks = rms.map((v) => Number((v / top).toFixed(2)))

// One fixed volume change for the whole preview, so the mix keeps its dynamics and every beat plays
// equally loud. Never lifts the peak past -1 dB. (loudnorm on its own rides the level like a compressor.)
const scan = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-ss', String(start), '-t', String(previewSeconds), '-i', source, '-af', 'loudnorm=print_format=json', '-f', 'null', '-'])
const loudness = JSON.parse(scan.stderr.toString().match(/\{[^{}]*"input_i"[^{}]*\}/)?.[0] ?? '{}')
const wanted = PREVIEW_LUFS - Number(loudness.input_i)
const gain = Math.min(wanted, -1 - Number(loudness.input_tp))
if (!Number.isFinite(gain)) fail('Could not measure the loudness of that section. Is it silent?')

mkdirSync(previewDir, { recursive: true })
ffmpeg([
  '-y', '-ss', String(start), '-t', String(previewSeconds), '-i', source, '-vn', '-map_metadata', '-1',
  '-af', `volume=${gain.toFixed(2)}dB,afade=t=in:d=0.4,afade=t=out:st=${Math.max(0, seconds - fade)}:d=${fade}`,
  '-ar', '44100', '-b:a', values.sample ? '96k' : '256k', join(previewDir, `${slug}.mp3`),
])

// Phone lock screens show the cover while the preview plays. They need a JPEG.
const coverPath = join(root, 'public/beats/covers', `${slug}.webp`)
if (existsSync(coverPath)) {
  const artworkDir = join(root, 'public/beats/covers/artwork')
  mkdirSync(artworkDir, { recursive: true })
  ffmpeg(['-y', '-i', coverPath, '-vf', 'scale=1024:1024', '-q:v', '3', join(artworkDir, `${slug}.jpg`)])
}

const noStems = !values['has-stems'] && (values['no-stems'] || old?.noStems)

const beat = {
  slug,
  title: values.title,
  bpm,
  key: values.key,
  genre,
  tags,
  seconds: Number(seconds.toFixed(2)),
  // Part of the preview's address, so browsers fetch a new cut instead of playing the one they saved.
  version: createHash('sha1').update(readFileSync(join(previewDir, `${slug}.mp3`))).digest('hex').slice(0, 8),
  form: values.form ?? old?.form ?? FORMS[n % FORMS.length],
  metal: values.metal ?? old?.metal ?? METALS[n % METALS.length],
  sold: old?.sold ?? false,
  ...(noStems ? { noStems: true } : {}),
  ...(old?.cover ? { cover: true } : {}),
  ...(old?.palette ? { palette: old.palette } : {}),
  ...(sections?.length ? { sections } : {}),
  ...(values.sample ? { sample: true } : {}),
  peaks,
}
if (at >= 0) catalog[at] = beat
else catalog.unshift(beat) // newest first

const json = JSON.stringify(catalog, null, 2).replace(/"(peaks|tags)": \[[^\]]*\]/g, (m) => m.replace(/\s+/g, ' '))
writeFileSync(catalogPath, `${json}\n`)

const env = `BEAT_FILE_${slug.toUpperCase().replace(/-/g, '_')}`
console.log(`Preview volume: ${gain.toFixed(1)} dB`)
if (wanted - gain > 0.3) console.log(`Note: its peaks leave it ${(wanted - gain).toFixed(1)} dB quieter than the other previews.`)
console.log(`${at >= 0 ? 'Updated' : 'Added'} "${beat.title}" (${beat.form}, ${beat.metal}).
To sell it, set these to private download links in Vercel, then redeploy:
  ${env}_LEASE   the WAV and MP3
${noStems ? '' : `  ${env}_STEMS   the WAV, MP3 and stems\n`}  ${env}_EXCLUSIVE   the same files with the exclusive license`)
