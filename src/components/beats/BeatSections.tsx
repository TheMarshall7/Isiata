import { sectionAt, type Beat } from '@/lib/beats/beats'
import { cn } from '@/lib/utils'
import { METALS } from './sculpture-gl'

/** Where the names sit, in a 200 wide drawing: between the cover (70) and the waveform (80). */
const TOP = 73
const BOTTOM = 77

/** A full circle whose middle is at `turn`, so centred text lands there. */
function circle(turn: number, flipped: boolean) {
  const r = flipped ? BOTTOM : TOP
  const point = (t: number) => {
    const a = t * Math.PI * 2 - Math.PI / 2
    return `${(100 + r * Math.cos(a)).toFixed(2)} ${(100 + r * Math.sin(a)).toFixed(2)}`
  }
  const sweep = flipped ? 0 : 1
  return `M ${point(turn + 0.5)} A ${r} ${r} 0 0 ${sweep} ${point(turn)} A ${r} ${r} 0 0 ${sweep} ${point(turn + 0.5)}`
}

type Props = {
  beat: Beat
  /** 0 to 1. Nothing is lit at 0, before the beat has started. */
  progress: number
}

/** Verse, chorus and so on, set around the ring. The part that is playing lights up. */
export function BeatSections({ beat, progress }: Props) {
  const sections = beat.sections ?? []
  if (sections.length < 2) return null
  const current = progress > 0 ? sectionAt(beat, progress * beat.seconds) : -1

  return (
    <svg
      aria-hidden
      viewBox="0 0 200 200"
      className="pointer-events-none absolute inset-0 h-full w-full"
      style={{ color: `rgb(${beat.palette?.ring ?? METALS[beat.metal].css})` }}
    >
      {sections.map((section, i) => {
        const from = section.at / beat.seconds
        const to = (sections[i + 1]?.at ?? beat.seconds) / beat.seconds
        const middle = (from + to) / 2
        const flipped = middle > 0.25 && middle < 0.75
        const id = `section-${beat.slug}-${i}`
        const on = i === current
        return (
          <g key={id} className={cn('transition-opacity duration-700 motion-reduce:transition-none', on ? 'opacity-100' : 'opacity-70')}>
            <line
              x1="100"
              x2="100"
              y1="21"
              y2="29"
              stroke="currentColor"
              strokeWidth="0.45"
              transform={`rotate(${from * 360} 100 100)`}
            />
            <path id={id} d={circle(middle, flipped)} fill="none" />
            <text
              textAnchor="middle"
              className={cn('fill-current font-sans text-[6.4px] tracking-[0.06em]', on && 'font-bold')}
              style={on ? { filter: 'drop-shadow(0 0 2px currentColor)' } : undefined}
            >
              <textPath href={`#${id}`} startOffset="50%">
                {section.name}
              </textPath>
            </text>
          </g>
        )
      })}
    </svg>
  )
}
