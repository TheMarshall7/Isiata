import { LICENSES, beatCoverSrc, formatUsd, type Beat, type LicenseId } from '@/lib/beats/beats'
import { cn } from '@/lib/utils'
import { fitTitle } from './fit-title'

const PAPER: Record<LicenseId, string> = {
  lease: 'bg-[#ece3d7] text-[#1c150c]',
  stems: 'bg-[linear-gradient(135deg,#f3dcae_0%,#d8aa67_38%,#f0d29b_62%,#c08f4c_100%)] text-[#1c1206]',
  exclusive: 'bg-[radial-gradient(ellipse_at_30%_0%,#2b2115_0%,#0b0907_60%)] text-[#f0d29b]',
}

/** The license as a card: who it is for on the left, the beat's own cover on the right. */
export function LicenseCertificate({ beat, license, artist }: { beat: Beat; license: LicenseId; artist: string }) {
  const { name, price } = LICENSES[license]
  const cover = beatCoverSrc(beat)

  return (
    <div
      className={cn(
        'flex aspect-[15/8] w-full overflow-hidden rounded-[4px] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)] ring-1 ring-[#d8aa67]/40',
        PAPER[license]
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col justify-between px-4 py-3.5 sm:p-6">
        <p className="font-display text-[0.625rem] tracking-[0.3em] !text-inherit opacity-80 sm:text-base">ISIATA</p>

        <div className="[container-type:inline-size]">
          <p className="font-display uppercase leading-[1.05] !text-inherit [overflow-wrap:anywhere] [text-wrap:balance]" style={fitTitle(beat.title, 'clamp(1rem, 3vw, 2rem)')}>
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

      {cover && <img src={cover} alt="" className="aspect-square h-full shrink-0 border-l border-[#d8aa67]/50 object-cover" />}
    </div>
  )
}
