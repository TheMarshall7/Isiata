'use client'

import { useMemo, useState } from 'react'
import { Container } from '@/components/ui/Container'
import type { Beat } from '@/lib/beats/beats'
import { cn } from '@/lib/utils'
import { BeatFilters } from './BeatFilters'
import { BeatGallery } from './BeatGallery'
import { BeatRow } from './BeatRow'
import { NO_FILTERS, filterBeats, listFacets, sortBeats, type SortId } from './filter-beats'
import type { BeatPlayer } from './useBeatPlayer'

const VIEWS = [
  { id: 'gallery', label: 'Gallery', icon: 'solar:widget-linear' },
  { id: 'list', label: 'List', icon: 'solar:list-linear' },
] as const

/** Filters appear once there is enough to filter. */
const FILTERS_FROM = 5

type Props = { player: BeatPlayer; onLicense: (index: number) => void }

export function BeatCollection({ player, onLicense }: Props) {
  const { beats, index, status, progress, select, toggle, seek } = player
  const [view, setView] = useState<(typeof VIEWS)[number]['id']>('gallery')
  const [filters, setFilters] = useState(NO_FILTERS)
  const [sort, setSort] = useState<SortId>('newest')
  const facets = useMemo(() => listFacets(beats), [beats])
  const shown = useMemo(() => sortBeats(filterBeats(beats, filters), sort), [beats, filters, sort])

  const play = (beat: Beat) => {
    const i = beats.indexOf(beat)
    if (i === index) toggle()
    else select(i, true)
  }
  const license = (beat: Beat) => onLicense(beats.indexOf(beat))

  return (
    <section id="collection" className="relative scroll-mt-24 bg-black py-14 md:py-20">
      <Container>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 md:mb-6">
          <h2 className="font-display text-2xl uppercase text-[#f3ede3] md:text-3xl">The collection</h2>
          <div role="group" aria-label="View" className="flex rounded-full border border-[#d8aa67]/35 p-1">
            {VIEWS.map(({ id, label, icon }) => (
              <button
                key={id}
                type="button"
                aria-pressed={view === id}
                onClick={() => setView(id)}
                className={cn(
                  'flex min-h-10 items-center gap-2 rounded-full px-4 text-sm transition-colors duration-300 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#f0c681]',
                  view === id ? 'bg-[#f0c681] font-bold text-black' : 'text-[#d5c8b8] hover:text-white'
                )}
              >
                <iconify-icon icon={icon} width="16" height="16" style={{ color: 'currentColor' }} />
                {label}
              </button>
            ))}
          </div>
        </div>

        {beats.length >= FILTERS_FROM && (
          <>
            <BeatFilters beats={beats} facets={facets} filters={filters} onChange={setFilters} sort={sort} onSort={setSort} />
            <p aria-live="polite" className="mb-6 mt-8 text-sm text-[#c4b59c]">
              {shown.length === 1 ? '1 beat' : `${shown.length} beats`}
            </p>
          </>
        )}

        {shown.length === 0 ? (
          <div className="border-y border-[#d8aa67]/20 py-20 text-center">
            <p className="text-lg text-[#d5c8b8]">No beat matches all of that.</p>
            <button type="button" onClick={() => setFilters(NO_FILTERS)} className="mt-4 min-h-11 text-base text-[#f0c681] underline underline-offset-4 hover:text-white">
              Clear all filters
            </button>
          </div>
        ) : view === 'gallery' ? (
          <BeatGallery beats={shown} wide={beats.length < 3} player={player} onPlay={play} onLicense={license} />
        ) : (
          <ul className="border-t border-[#d8aa67]/20">
            {shown.map((beat) => (
              <BeatRow
                key={beat.slug}
                beat={beat}
                active={beat === player.beat}
                status={status}
                progress={progress}
                onPlay={() => play(beat)}
                onSeek={seek}
                onLicense={() => license(beat)}
              />
            ))}
          </ul>
        )}
      </Container>
    </section>
  )
}
