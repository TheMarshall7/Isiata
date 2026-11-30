'use client'

import { cn } from '@/lib/utils'
import { FOCUS_BANDS, type FocusBand } from './useAbEngine'

type Slice = Exclude<FocusBand, 'full'>

/** Clockwise from the top, low to high. */
const SLICES: Slice[] = ['low', 'body', 'vocal', 'air']

const LISTEN_FOR: Record<FocusBand, string> = {
  full: 'The whole record. Pick a slice to solo one part, then flip between before and after.',
  low: 'Do the kick and bass hit as separate things, or blur into one rumble?',
  body: 'Does it feel warm and full, or boxy and crowded?',
  vocal: 'Can you catch every word without turning it up?',
  air: 'Listen for breath, cymbals and space around the voice.',
}

const SIZE = 240
const C = SIZE / 2
const R_OUT = 116
const R_IN = 54
const R_LABEL = (R_OUT + R_IN) / 2

function point(r: number, deg: number): [number, number] {
  const rad = ((deg - 90) * Math.PI) / 180
  // Rounded so server and browser render identical markup.
  return [Number((C + r * Math.cos(rad)).toFixed(2)), Number((C + r * Math.sin(rad)).toFixed(2))]
}

function slicePath(from: number, to: number) {
  const p = (r: number, deg: number) => point(r, deg).join(' ')
  return `M ${p(R_OUT, from)} A ${R_OUT} ${R_OUT} 0 0 1 ${p(R_OUT, to)} L ${p(R_IN, to)} A ${R_IN} ${R_IN} 0 0 0 ${p(R_IN, from)} Z`
}

const onKey = (fn: () => void) => (e: React.KeyboardEvent) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    fn()
  }
}

export function SoundWheel({ focus, onPick }: { focus: FocusBand; onPick: (band: FocusBand) => void }) {
  const step = 360 / SLICES.length
  const full = focus === 'full'
  // Turn the pointer so it sits on the chosen slice.
  const angle = focus === 'full' ? 0 : SLICES.indexOf(focus) * step + step / 2

  return (
    <div className="relative flex flex-col items-center overflow-hidden rounded-lg border border-[#d8aa67]/25 bg-gradient-to-b from-[#d8aa67]/[0.08] via-black/40 to-transparent p-5 text-center">
      <p className="font-spaced text-[10px] uppercase tracking-[0.28em] text-[#d8c3a4]">Sound wheel</p>
      <p className="mt-2 font-display text-xl uppercase tracking-normal text-[#f3ede3]">Choose your focus</p>

      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="my-4 w-full max-w-[260px]" role="group" aria-label="Choose which part of the song to hear">
        {SLICES.map((key, i) => {
          const active = focus === key
          const [x, y] = point(R_LABEL, i * step + step / 2)
          return (
            <g
              key={key}
              role="button"
              tabIndex={0}
              aria-pressed={active}
              aria-label={`${FOCUS_BANDS[key].label}: ${FOCUS_BANDS[key].hint}`}
              onClick={() => onPick(key)}
              onKeyDown={onKey(() => onPick(key))}
              className="group cursor-pointer outline-none"
            >
              <path
                d={slicePath(i * step + 1.5, (i + 1) * step - 1.5)}
                strokeWidth={1}
                className={cn(
                  'transition-colors duration-300 group-focus-visible:stroke-white',
                  active ? 'fill-[#d8aa67] stroke-[#f0c681]' : 'fill-black/60 stroke-[#d8aa67]/30 group-hover:fill-[#b7792a]/25'
                )}
              />
              <text
                x={x}
                y={y}
                textAnchor="middle"
                dominantBaseline="middle"
                className={cn(
                  'pointer-events-none text-[11px] font-semibold uppercase tracking-wider',
                  active ? 'fill-black' : 'fill-[#f0dfc8]'
                )}
              >
                {FOCUS_BANDS[key].label}
              </text>
            </g>
          )
        })}

        {/* Pointer between the hub and the slices. */}
        <g
          aria-hidden
          className={cn('pointer-events-none transition-all duration-500 motion-reduce:transition-none', full && 'opacity-0')}
          style={{ transform: `rotate(${angle}deg)`, transformOrigin: `${C}px ${C}px` }}
        >
          <path d={`M ${C - 6} ${C - 44} L ${C} ${C - 53} L ${C + 6} ${C - 44} Z`} className="fill-[#f0c681]" />
        </g>

        <g
          role="button"
          tabIndex={0}
          aria-pressed={full}
          aria-label="Full song"
          onClick={() => onPick('full')}
          onKeyDown={onKey(() => onPick('full'))}
          className="group cursor-pointer outline-none"
        >
          <circle
            cx={C}
            cy={C}
            r={40}
            strokeWidth={1}
            className={cn(
              'transition-colors duration-300 group-focus-visible:stroke-white',
              full ? 'fill-[#d8aa67] stroke-[#f0c681]' : 'fill-black stroke-[#d8aa67]/40 group-hover:fill-[#b7792a]/25'
            )}
          />
          <text
            x={C}
            y={C}
            textAnchor="middle"
            dominantBaseline="middle"
            className={cn('pointer-events-none text-[11px] font-semibold uppercase tracking-wider', full ? 'fill-black' : 'fill-[#f0dfc8]')}
          >
            Full
          </text>
        </g>
      </svg>

      <div aria-live="polite">
        <p className="text-sm text-[#f0dfc8]">
          {FOCUS_BANDS[focus].label} <span className="text-zinc-500">· {FOCUS_BANDS[focus].hint}</span>
        </p>
        <p className="mx-auto mt-1 min-h-[2.75rem] max-w-[18rem] text-xs font-light leading-relaxed text-[#b8a890]/85">
          {LISTEN_FOR[focus]}
        </p>
      </div>
    </div>
  )
}
