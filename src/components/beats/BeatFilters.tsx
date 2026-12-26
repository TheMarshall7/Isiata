'use client'

import { useId, useState } from 'react'
import type { Beat } from '@/lib/beats/beats'
import { cn } from '@/lib/utils'
import { NO_FILTERS, SORTS, filterBeats, type Facets, type Filters, type SortId } from './filter-beats'

const FIELD =
  'min-h-12 w-full border-b border-[#d8aa67]/35 bg-transparent text-base text-white outline-none transition-colors placeholder:text-[#a08f76] hover:border-[#d8aa67]/70 focus:border-[#f0c681]'
const LABEL = 'block text-sm text-[#c4b59c]'
const THUMB =
  'pointer-events-none absolute inset-x-0 bottom-0 h-6 w-full appearance-none bg-transparent focus:outline-none ' +
  '[&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-4 [&::-webkit-slider-thumb]:border-black [&::-webkit-slider-thumb]:bg-[#f0c681] ' +
  '[&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-3 [&::-moz-range-thumb]:w-3 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-4 [&::-moz-range-thumb]:border-black [&::-moz-range-thumb]:bg-[#f0c681] ' +
  'focus-visible:[&::-webkit-slider-thumb]:ring-2 focus-visible:[&::-webkit-slider-thumb]:ring-white'

function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: [string, string][] }) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className={LABEL}>
        {label}
      </label>
      <div className="relative">
        <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={cn(FIELD, 'appearance-none pr-8')}>
          {options.map(([key, text]) => (
            <option key={key} value={key} className="bg-[#0b0907] text-white">
              {text}
            </option>
          ))}
        </select>
        <span aria-hidden className="pointer-events-none absolute right-1 top-4 text-[#d8aa67]">
          <iconify-icon icon="solar:alt-arrow-down-linear" width="16" height="16" />
        </span>
      </div>
    </div>
  )
}

/** Two thumbs on one track, with a bar for how many beats sit at each tempo. */
function TempoRange({ beats, facets, value, onChange }: { beats: Beat[]; facets: Facets; value: Filters['bpm']; onChange: (value: Filters['bpm']) => void }) {
  const { slowest, fastest } = facets
  const [low, high] = value ?? [slowest, fastest]
  const span = fastest - slowest
  const BARS = 24
  const counts = Array.from({ length: BARS }, () => 0)
  beats.forEach((beat) => counts[Math.min(BARS - 1, Math.floor(((beat.bpm - slowest) / span) * BARS))]++)
  const most = Math.max(...counts)
  const set = (a: number, b: number) => onChange(a <= slowest && b >= fastest ? null : [a, b])
  const at = (bpm: number) => ((bpm - slowest) / span) * 100

  return (
    <fieldset>
      <legend className={LABEL}>
        BPM <span className="tabular-nums text-white">{low === high ? low : `${low} to ${high}`}</span>
      </legend>
      <div className="relative h-12">
        <div aria-hidden className="absolute inset-x-2.5 bottom-3 flex h-7 items-end gap-[2px]">
          {counts.map((count, i) => {
            const from = slowest + (i / BARS) * span
            const to = slowest + ((i + 1) / BARS) * span
            return (
              <span
                key={i}
                className={cn('flex-1 transition-colors', to >= low && from <= high ? 'bg-[#d8aa67]/70' : 'bg-[#d8aa67]/20')}
                style={{ height: `${count ? 25 + (count / most) * 75 : 0}%` }}
              />
            )
          })}
        </div>
        <div aria-hidden className="absolute inset-x-2.5 bottom-[11px] h-px bg-[#d8aa67]/30">
          <span className="absolute h-px bg-[#f0c681]" style={{ left: `${at(low)}%`, right: `${100 - at(high)}%` }} />
        </div>
        {/* Keeps the lower thumb reachable when both sit at the top end. */}
        <input type="range" aria-label="Slowest BPM" min={slowest} max={fastest} value={low} onChange={(e) => set(Math.min(+e.target.value, high), high)} className={cn(THUMB, low > slowest + span / 2 && 'z-10')} />
        <input type="range" aria-label="Fastest BPM" min={slowest} max={fastest} value={high} onChange={(e) => set(low, Math.max(+e.target.value, low))} className={THUMB} />
      </div>
    </fieldset>
  )
}

type Props = {
  beats: Beat[]
  facets: Facets
  filters: Filters
  onChange: (filters: Filters) => void
  sort: SortId
  onSort: (sort: SortId) => void
}

export function BeatFilters({ beats, facets, filters, onChange, sort, onSort }: Props) {
  const [open, setOpen] = useState(false)
  const searchId = useId()
  const patch = (part: Partial<Filters>) => onChange({ ...filters, ...part })
  const used = filters.tags.length + (filters.key ? 1 : 0) + (filters.bpm ? 1 : 0) + (filters.query ? 1 : 0)

  // Counts follow the other filters, so a genre never promises beats it cannot show.
  const outsideGenre = filterBeats(beats, { ...filters, genre: '' })

  return (
    <div>
      {facets.genres.length > 1 && <div role="group" aria-label="Genre" className="-mx-6 flex gap-8 overflow-x-auto px-6 pb-2 [scrollbar-width:none] md:gap-9 [&::-webkit-scrollbar]:hidden">
        {['', ...facets.genres].map((genre) => {
          const active = filters.genre === genre
          const count = genre ? outsideGenre.filter((beat) => beat.genre === genre).length : outsideGenre.length
          return (
            <button
              key={genre}
              type="button"
              aria-pressed={active}
              onClick={() => patch({ genre })}
              className={cn(
                'group relative shrink-0 whitespace-nowrap py-3 text-base transition-colors duration-300 focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#f0c681]',
                active ? 'text-[#f7dfae]' : 'text-[#a08f76] hover:text-white'
              )}
            >
              {genre || 'All'} <span className="ml-1 text-sm tabular-nums opacity-70">{count}</span>
              <span
                aria-hidden
                className={cn('absolute inset-x-0 bottom-1 h-px origin-left bg-[#f0c681] transition-transform duration-500', active ? 'scale-x-100' : 'scale-x-0')}
              />
            </button>
          )
        })}
      </div>}

      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="mt-3 flex min-h-12 w-full items-center justify-between border-y border-[#d8aa67]/20 text-base text-[#f0dfc8] md:hidden"
      >
        <span>Search, sort and filter{used > 0 && ` (${used} on)`}</span>
        <iconify-icon icon={open ? 'solar:alt-arrow-up-linear' : 'solar:alt-arrow-down-linear'} width="18" height="18" />
      </button>

      <div className={cn('mt-6 md:block', !open && 'hidden')}>
        <div className="grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-[1.3fr_1.3fr_1fr_1fr]">
          <div>
            <label htmlFor={searchId} className={LABEL}>
              Search
            </label>
            <input id={searchId} type="search" value={filters.query} onChange={(e) => patch({ query: e.target.value })} placeholder="Title, mood, instrument" className={FIELD} />
          </div>
          {facets.fastest > facets.slowest && <TempoRange beats={beats} facets={facets} value={filters.bpm} onChange={(bpm) => patch({ bpm })} />}
          <Select label="Key" value={filters.key} onChange={(key) => patch({ key })} options={[['', 'Any key'], ...facets.keys.map((key): [string, string] => [key, key])]} />
          <Select label="Sort by" value={sort} onChange={(id) => onSort(id as SortId)} options={Object.entries(SORTS)} />
        </div>

        {facets.tags.length > 0 && (
          <div role="group" aria-label="Tags" className="mt-7 flex flex-wrap gap-2">
            {facets.tags.map((tag) => {
              const active = filters.tags.includes(tag)
              const works = active || filterBeats(beats, { ...filters, tags: [...filters.tags, tag] }).length > 0
              return (
                <button
                  key={tag}
                  type="button"
                  aria-pressed={active}
                  disabled={!works}
                  onClick={() => patch({ tags: active ? filters.tags.filter((t) => t !== tag) : [...filters.tags, tag] })}
                  className={cn(
                    'min-h-10 rounded-full border px-4 text-sm transition-colors duration-300 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#f0c681] disabled:opacity-30',
                    active ? 'border-[#f0c681] bg-[#f0c681] font-bold text-black' : 'border-[#d8aa67]/35 text-[#d5c8b8] enabled:hover:border-[#f0c681] enabled:hover:text-white'
                  )}
                >
                  {tag}
                </button>
              )
            })}
            {(used > 0 || filters.genre) && (
              <button type="button" onClick={() => onChange(NO_FILTERS)} className="min-h-10 px-3 text-sm text-[#f0c681] underline underline-offset-4 hover:text-white">
                Clear all
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
