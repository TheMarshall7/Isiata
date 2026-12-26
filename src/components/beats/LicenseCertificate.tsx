import { useMemo } from 'react'
import { LICENSES, formatUsd, type Beat, type LicenseId } from '@/lib/beats/beats'
import { cn } from '@/lib/utils'
import { fitTitle } from './fit-title'

const PAPER: Record<LicenseId, string> = {
  lease: 'bg-[#ece3d7] text-[#1c150c]',
  stems: 'bg-[linear-gradient(135deg,#f3dcae_0%,#d8aa67_38%,#f0d29b_62%,#c08f4c_100%)] text-[#1c1206]',
  exclusive: 'bg-[radial-gradient(ellipse_at_30%_0%,#2b2115_0%,#0b0907_60%)] text-[#f0d29b]',
}

/** Rounds the waveform off so the engraving has clean curves. */
function smooth(peaks: number[], reach = 7) {
  return peaks.map((_, i) => {
    let sum = 0
    let total = 0
    for (let k = -reach; k <= reach; k++) {
      const weight = 1 + Math.cos((Math.PI * k) / (reach + 1))
      sum += peaks[(i + k + peaks.length) % peaks.length] * weight
      total += weight
    }
    return sum / total
  })
}

/** An engraved rosette, like the ones on banknotes. Its line follows the beat's own waveform. */
function rosettePath(peaks: number[], turn: number) {
  const steps = peaks.length * 2
  let d = ''
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2
    const at = (i % steps) / 2
    const peak = (peaks[Math.floor(at)] + peaks[Math.ceil(at) % peaks.length]) / 2
    const r = 62 + 20 * Math.sin(a * 9 + turn) + 14 * peak * Math.cos(a * 4 - turn)
    d += `${i ? 'L' : 'M'}${(100 + r * Math.cos(a)).toFixed(1)} ${(100 + r * Math.sin(a)).toFixed(1)}`
  }
  return `${d}Z`
}

export function LicenseCertificate({ beat, license, artist }: { beat: Beat; license: LicenseId; artist: string }) {
  const { name, price } = LICENSES[license]
  const lines = useMemo(() => {
    const peaks = smooth(beat.peaks)
    return Array.from({ length: 14 }, (_, i) => rosettePath(peaks, i * 0.22))
  }, [beat.peaks])

  return (
    <div
      className={cn(
        'relative isolate flex aspect-[16/10] w-full flex-col justify-between overflow-hidden rounded-[3px] p-6 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)] sm:p-9 lg:aspect-[4/5]',
        PAPER[license]
      )}
    >
      <svg
        aria-hidden
        viewBox="0 0 200 200"
        className="absolute -right-[18%] top-1/2 -z-10 h-[125%] -translate-y-1/2 opacity-30 lg:left-1/2 lg:right-auto lg:h-auto lg:w-[105%] lg:-translate-x-1/2"
      >
        {lines.map((d, i) => (
          <path key={i} d={d} fill="none" stroke="currentColor" strokeWidth={0.28} />
        ))}
      </svg>
      <span aria-hidden className="absolute inset-2.5 border border-current opacity-35" />

      <div className="flex items-start justify-between gap-4">
        <p className="font-display text-lg tracking-[0.3em] !text-inherit">ISIATA</p>
        <p className="font-display text-lg tabular-nums !text-inherit">{formatUsd(price)}</p>
      </div>

      <div className="[container-type:inline-size]">
        <p className="-ml-[0.1em] font-display uppercase leading-[0.98] !text-inherit [overflow-wrap:anywhere]" style={fitTitle(beat.title, 'clamp(1.75rem, 5vw, 3.25rem)')}>
          {beat.title}
        </p>
        <p className="mt-2 text-sm opacity-75 lg:mt-4">
          {name}. {beat.bpm} BPM, {beat.key}.
        </p>
      </div>

      <div>
        <p className="text-xs opacity-70">Licensed to</p>
        <p className="mt-1 truncate border-b border-current/40 pb-1.5 text-lg font-medium italic lg:text-2xl">
          {artist.trim() || <span className="opacity-40">Your artist name</span>}
        </p>
      </div>
    </div>
  )
}
