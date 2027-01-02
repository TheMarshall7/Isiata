import catalog from './catalog.json'
import terms from './license-terms.json'

/**
 * Beats for lease. The catalogue lives in catalog.json and is written by `npm run add-beat`
 * (see scripts/add-beat.mjs). To take a beat down after an exclusive sale, set "sold": true.
 *
 * Entries marked "sample" are placeholders. They show in development and never on the live site.
 */

export const BEATS_HREF = '/beats'
export const BEATS_SUCCESS_HREF = '/beats/success'

export type BeatForm = 'orb' | 'ring' | 'gem' | 'twist' | 'knot'
export type BeatMetal = 'gold' | 'rose' | 'platinum' | 'bronze' | 'onyx'

/** Colors taken from a beat's cover, each as "r, g, b" */
export type BeatPalette = {
  /** Dark background behind the hero */
  base: string
  /** Light behind the artwork */
  glow: string
  /** The two drifting lights. Keep them deep and saturated, or the background turns gray. */
  lights: [string, string]
  /** The waveform ring and the hero's buttons */
  ring: string
  /** Three speck colors */
  specks: [string, string, string]
}

/** A part of the song, e.g. Verse, and the second of the preview it begins on */
export type BeatSection = { name: string; at: number }

export type Beat = {
  slug: string
  title: string
  bpm: number
  key: string
  /** Category, e.g. Trap */
  genre: string
  /** Moods, instruments, styles */
  tags: string[]
  /** Length of the preview clip */
  seconds: number
  /** Changes with every new preview, so browsers do not play an old one they saved */
  version?: string
  form: BeatForm
  metal: BeatMetal
  sold: boolean
  /** No stems exist for this beat, so it is sold without them */
  noStems?: boolean
  sample?: boolean
  /** Has artwork at public/beats/covers/<slug>.webp, shown in place of the sculpture */
  cover?: boolean
  /** Tints the hero to match the cover. Without it the hero stays black and gold. */
  palette?: BeatPalette
  /** Named around the ring, in order, the first at 0 */
  sections?: BeatSection[]
  /** Loudness across the preview, 0 to 1 */
  peaks: number[]
}

export const BEATS = (catalog as Beat[]).filter((beat) => !beat.sample || process.env.NODE_ENV === 'development')

export function getBeat(slug: unknown): Beat | undefined {
  return BEATS.find((beat) => beat.slug === slug)
}

/** Which section a second falls in, or -1 when the beat has none. */
export function sectionAt(beat: Beat, second: number) {
  return (beat.sections ?? []).reduce((found, section, i) => (section.at <= second + 0.02 ? i : found), -1)
}

export const beatCoverSrc = (beat: Beat) => (beat.cover ? `/beats/covers/${beat.slug}.webp` : null)
/** A JPEG copy for phone lock screens, which don't all read WebP. `npm run add-beat` makes it. */
export const beatArtworkSrc = (beat: Beat) => (beat.cover ? `/beats/covers/artwork/${beat.slug}.jpg` : null)
export const beatPreviewSrc = (beat: Beat) => `/beats/previews/${beat.slug}.mp3${beat.version ? `?v=${beat.version}` : ''}`

/** Recorded with every order, so each sale is tied to the terms the buyer agreed to. */
export const BEAT_TERMS_VERSION = terms.version

export const LICENSE_IDS = ['lease', 'stems', 'exclusive'] as const
export type LicenseId = (typeof LICENSE_IDS)[number]

export type License = {
  id: LicenseId
  name: string
  /** US dollars */
  price: number
  summary: string
  includes: string[]
}

const STEMS_LINE = 'Separate stems'

export const LICENSES: Record<LicenseId, License> = {
  lease: {
    id: 'lease',
    name: 'Lease',
    price: 50,
    summary: 'The finished beat, ready to record on.',
    includes: ['Full WAV and MP3', 'One song, up to 100,000 streams', 'Lasts 3 years', 'Beat stays open to other artists'],
  },
  stems: {
    id: 'stems',
    name: 'Lease with stems',
    price: 250,
    summary: 'Every part on its own track, so your mix can go further.',
    includes: ['Full WAV and MP3', STEMS_LINE, 'One song, up to 500,000 streams', 'Lasts 3 years', 'Beat stays open to other artists'],
  },
  exclusive: {
    id: 'exclusive',
    name: 'Exclusive',
    price: 2000,
    summary: 'It leaves the collection, and nobody else can license it after you.',
    includes: ['Full WAV and MP3', STEMS_LINE, 'One song, unlimited streams', 'No end date', 'Beat is taken down for good'],
  },
}

export function isLicenseId(value: unknown): value is LicenseId {
  return LICENSE_IDS.includes(value as LicenseId)
}

/** Whether this beat can be sold under this license at all. */
export const isLicenseOffered = (beat: Beat, id: LicenseId) => !(beat.noStems && id === 'stems')

/** What the buyer gets for this beat. Leaves stems out when the beat has none. */
export const licenseIncludes = (beat: Beat, id: LicenseId) =>
  LICENSES[id].includes.filter((line) => !(beat.noStems && line === STEMS_LINE))

export const formatUsd = (amount: number) => `$${amount.toLocaleString('en-US')}`
