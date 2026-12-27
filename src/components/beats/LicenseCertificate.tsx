import { LICENSES, beatCoverSrc, formatUsd, type Beat, type LicenseId } from '@/lib/beats/beats'
import { cn } from '@/lib/utils'
import { fitTitle } from './fit-title'

/** The lease is tinted by the beat's own colors, see below. This is what it uses when a beat has none. */
const PAPER: Record<LicenseId, string> = {
  lease: 'bg-[linear-gradient(120deg,#3a2415,#1c110a)] text-[#f3ede3]',
  stems: 'bg-[linear-gradient(135deg,#f3dcae_0%,#d8aa67_38%,#f0d29b_62%,#c08f4c_100%)] text-[#1c1206]',
  exclusive: 'bg-[radial-gradient(ellipse_at_30%_0%,#2b2115_0%,#0b0907_60%)] text-[#f0d29b]',
}

/** Eases the cover in from nothing, so the paper seems to turn into the picture with no visible edge. */
const MELT = 'linear-gradient(to right, transparent 0%, rgb(0 0 0 / 0.06) 14%, rgb(0 0 0 / 0.26) 28%, rgb(0 0 0 / 0.6) 42%, rgb(0 0 0 / 0.88) 54%, #000 66%)'

/** The license as a card: who it is for on the left, melting into the beat's own cover on the right. */
export function LicenseCertificate({ beat, license, artist }: { beat: Beat; license: LicenseId; artist: string }) {
  const { name, price } = LICENSES[license]
  const cover = beatCoverSrc(beat)
  const tint = license === 'lease' && beat.palette
  const paper = tint
    ? `linear-gradient(120deg, color-mix(in srgb, rgb(${tint.glow}) 62%, rgb(${tint.base})), color-mix(in srgb, rgb(${tint.glow}) 22%, rgb(${tint.base})) 75%)`
    : undefined

  return (
    <div
      className={cn(
        'relative isolate flex aspect-[15/8] w-full overflow-hidden rounded-lg sm:aspect-[2/1]',
        PAPER[license]
      )}
      style={{ backgroundImage: paper }}
    >
      <div className="flex w-[47%] flex-col justify-between px-4 py-3.5 sm:p-5">
        <p className="font-display text-[0.625rem] tracking-[0.3em] !text-inherit opacity-80 sm:text-base">ISIATA</p>

        <div className="[container-type:inline-size]">
          <p className="font-display uppercase leading-[1.05] !text-inherit [overflow-wrap:anywhere] [text-wrap:balance]" style={fitTitle(beat.title, 'clamp(1rem, 2.4vw, 1.5rem)')}>
            {/* Keeps "& I" together at the end of a line. */}
            {beat.title.replace('& ', '&\u00a0')}
          </p>
          <p className="mt-1.5 text-xs font-medium sm:mt-2.5 sm:text-sm">
            {name}, {formatUsd(price)}
          </p>
          <p className="text-xs opacity-70 sm:text-sm">
            {beat.bpm} BPM, {beat.key}
          </p>
        </div>

        <div>
          <p className="text-[0.6875rem] opacity-70 sm:text-xs">Licensed to</p>
          <p className="truncate border-b border-current/40 pb-0.5 text-sm font-medium italic sm:pb-1 sm:text-lg">
            {artist.trim() || <span className="opacity-50">Your artist name</span>}
          </p>
        </div>
      </div>

      {cover && (
        <img
          src={cover}
          alt=""
          className="absolute inset-y-0 right-0 -z-10 h-full w-[66%] object-cover object-[50%_30%]"
          style={{ maskImage: MELT, WebkitMaskImage: MELT }}
        />
      )}
    </div>
  )
}
