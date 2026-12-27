import type { Beat } from '@/lib/beats/beats'

export const SORTS = {
  newest: 'Newest',
  title: 'Title, A to Z',
  slow: 'BPM, slow to fast',
  fast: 'BPM, fast to slow',
  key: 'Key',
} as const
export type SortId = keyof typeof SORTS

export type Filters = {
  query: string
  /** Empty means every genre */
  genre: string
  tags: string[]
  key: string
  /** null means the full range */
  bpm: [number, number] | null
}

export const NO_FILTERS: Filters = { query: '', genre: '', tags: [], key: '', bpm: null }

const byText = (a: string, b: string) => a.localeCompare(b)

export function filterBeats(beats: Beat[], f: Filters): Beat[] {
  const words = f.query.toLowerCase().split(/\s+/).filter(Boolean)
  return beats.filter((beat) => {
    if (f.genre && beat.genre !== f.genre) return false
    if (f.key && beat.key !== f.key) return false
    if (f.bpm && (beat.bpm < f.bpm[0] || beat.bpm > f.bpm[1])) return false
    if (!f.tags.every((tag) => beat.tags.includes(tag))) return false
    const text = [beat.title, beat.genre, beat.key, beat.bpm, ...beat.tags].join(' ').toLowerCase()
    return words.every((word) => text.includes(word))
  })
}

/** The catalogue is already newest first. */
export function sortBeats(beats: Beat[], sort: SortId): Beat[] {
  const list = [...beats]
  if (sort === 'title') list.sort((a, b) => byText(a.title, b.title))
  if (sort === 'slow') list.sort((a, b) => a.bpm - b.bpm)
  if (sort === 'fast') list.sort((a, b) => b.bpm - a.bpm)
  if (sort === 'key') list.sort((a, b) => byText(a.key, b.key))
  return list
}

export function listFacets(beats: Beat[]) {
  const unique = (values: string[]) => Array.from(new Set(values)).sort(byText)
  const tempos = beats.map((beat) => beat.bpm)
  return {
    genres: unique(beats.map((beat) => beat.genre)),
    tags: unique(beats.flatMap((beat) => beat.tags)),
    keys: unique(beats.map((beat) => beat.key)),
    slowest: Math.floor(Math.min(...tempos)),
    fastest: Math.ceil(Math.max(...tempos)),
  }
}
export type Facets = ReturnType<typeof listFacets>
