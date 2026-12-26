'use client'

import { useId, useMemo } from 'react'
import { LICENSES, formatUsd, type Beat } from '@/lib/beats/beats'
import { cn } from '@/lib/utils'
import { fitTitle } from './fit-title'
import type { PlayStatus } from './useBeatPlayer'

function wavePath(peaks: number[]) {
  let d = ''
  for (let i = 0; i < peaks.length; i += 2) {
    const h = 1.5 + 22 * Math.max(peaks[i], peaks[i + 1] ?? 0)
    d += `M${i + 1} ${(25 - h).toFixed(1)}V${(25 + h).toFixed(1)}`
  }
  return d
}

type Props = {
  beat: Beat
  active: boolean
  status: PlayStatus
  progress: number
  onPlay: () => void
  onSeek: (fraction: number) => void
  onLicense: () => void
}

export function BeatRow({ beat, active, status, progress, onPlay, onSeek, onLicense }: Props) {
  const clip = useId()
  const path = useMemo(() => wavePath(beat.peaks), [beat.peaks])
  const playing = active && (status === 'playing' || status === 'loading')

  return (
    <li
      className={cn(
        'group relative grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-4 border-b border-[#d8aa67]/20 py-4 transition-colors duration-500 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_auto] md:gap-x-10 md:py-5',
        active ? 'bg-[linear-gradient(90deg,transparent,rgba(216,170,103,0.09)_30%,transparent)]' : 'hover:bg-[linear-gradient(90deg,transparent,rgba(216,170,103,0.05)_30%,transparent)]'
      )}
    >
      <button
        type="button"
        onClick={onPlay}
        aria-label={`${playing ? 'Pause' : 'Play'} ${beat.title}`}
        className="flex min-w-0 items-center gap-4 text-left focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#f0c681] md:gap-7"
      >
        <span
          className={cn(
            'flex h-12 w-12 shrink-0 items-center justify-center rounded-full border transition-colors duration-500',
            active ? 'border-[#f0c681] bg-[#f0c681] text-black' : 'border-[#d8aa67]/45 text-[#f0dfc8] group-hover:border-[#f0c681]'
          )}
        >
          <iconify-icon icon={playing ? 'solar:pause-bold' : 'solar:play-bold'} width="18" height="18" style={{ color: active ? '#000' : undefined }} />
        </span>
        <span className="min-w-0 flex-1 [container-type:inline-size]">
          <span
            className={cn(
              '-ml-[0.15em] block font-display uppercase leading-tight transition-colors duration-500',
              active && '!text-[#f0c681]'
            )}
            style={fitTitle(beat.title, '1.1875rem')}
          >
            {beat.title}
          </span>
          <span className="mt-1.5 block text-sm text-[#c4b59c]">
            {beat.bpm} BPM, {beat.key}
          </span>
          <span className="mt-0.5 block text-xs text-[#8f8371]">
            {beat.genre}
            {beat.tags.length > 0 && <span className="hidden sm:inline">, {beat.tags.join(', ').toLowerCase()}</span>}
          </span>
        </span>
      </button>

      {/* A shortcut for mouse and touch. The ring above is the keyboard control. */}
      <svg
        aria-hidden
        viewBox="0 0 180 50"
        preserveAspectRatio="none"
        className="order-3 col-span-2 h-10 w-full cursor-pointer md:order-none md:col-span-1"
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect()
          if (active) onSeek((e.clientX - rect.left) / rect.width)
          else onPlay()
        }}
      >
        <clipPath id={clip}>
          <rect x="0" y="0" width={active ? progress * 180 : 0} height="50" />
        </clipPath>
        <rect width="180" height="50" fill="transparent" />
        <path d={path} stroke="#d8aa67" strokeOpacity={0.35} strokeWidth={1.3} vectorEffect="non-scaling-stroke" />
        <path d={path} stroke="#f7dfae" strokeWidth={1.6} vectorEffect="non-scaling-stroke" clipPath={`url(#${clip})`} />
      </svg>

      <button
        type="button"
        onClick={onLicense}
        aria-label={`License ${beat.title}, from ${formatUsd(LICENSES.lease.price)}`}
        className="min-h-11 rounded-full border border-[#d8aa67]/45 px-5 text-sm text-[#f0dfc8] transition-colors duration-500 hover:border-[#f0c681] hover:bg-[#f0c681] hover:text-black focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#f0c681] md:px-6"
      >
        <span className="hidden sm:inline">License from </span>
        {formatUsd(LICENSES.lease.price)}
      </button>
    </li>
  )
}
