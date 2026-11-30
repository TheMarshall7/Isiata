'use client'

import { WORLDS, type WorldId } from '@/lib/services/worlds'
import { cn } from '@/lib/utils'

const SIZE = 480
const C = SIZE / 2
const R_OUT = 204
const R_IN = 94
/** Width of the channel between slices, the same at the hub and the rim. */
const GAP = 8

function point(r: number, deg: number): [number, number] {
  const rad = ((deg - 90) * Math.PI) / 180
  // Rounded so server and browser render identical markup.
  return [Number((C + r * Math.cos(rad)).toFixed(2)), Number((C + r * Math.sin(rad)).toFixed(2))]
}

function slicePath(from: number, to: number) {
  const inset = (r: number) => (Math.asin(GAP / 2 / r) * 180) / Math.PI
  const p = (r: number, deg: number) => point(r, deg).join(' ')
  const o = inset(R_OUT)
  const i = inset(R_IN)
  return `M ${p(R_OUT, from + o)} A ${R_OUT} ${R_OUT} 0 0 1 ${p(R_OUT, to - o)} L ${p(R_IN, to - i)} A ${R_IN} ${R_IN} 0 0 0 ${p(R_IN, from + i)} Z`
}

/**
 * Path a slice's name sits on, so the word bends with the ring and stays inside it.
 * Lower slices run the other way round to keep their lettering upright.
 */
function labelPath(mid: number, span: number) {
  const r = (R_OUT + R_IN) / 2
  const flip = mid > 90 && mid < 270
  const [start, end] = flip ? [mid + span / 2, mid - span / 2] : [mid - span / 2, mid + span / 2]
  return `M ${point(r, start).join(' ')} A ${r} ${r} 0 0 ${flip ? 0 : 1} ${point(r, end).join(' ')}`
}

export function WorldWheel({ active, onPick }: { active: WorldId | null; onPick: (id: WorldId) => void }) {
  const step = 360 / WORLDS.length
  const selectedIndex = WORLDS.findIndex((w) => w.id === active)

  return (
    <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="mx-auto w-full max-w-[560px] overflow-visible" role="group" aria-label="Choose a part of your world">
      <defs>
        <linearGradient id="wheel-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7a4d1a" />
          <stop offset="28%" stopColor="#e9c583" />
          <stop offset="42%" stopColor="#fff0c9" />
          <stop offset="58%" stopColor="#c8924a" />
          <stop offset="78%" stopColor="#8c5d24" />
          <stop offset="100%" stopColor="#e6bd78" />
        </linearGradient>
        <radialGradient id="wheel-shade" gradientUnits="userSpaceOnUse" cx={C} cy={C} r={R_OUT}>
          <stop offset="40%" stopColor="#000" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="wheel-halo">
          <stop offset="55%" stopColor="#d8aa67" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#d8aa67" stopOpacity="0" />
        </radialGradient>
        {WORLDS.map((world, i) => (
          <path key={world.id} id={`wheel-label-${world.id}`} d={labelPath(i * step, step)} />
        ))}
        {WORLDS.map((world, i) => (
          <clipPath key={world.id} id={`wheel-clip-${world.id}`}>
            <path d={slicePath(i * step - step / 2, i * step + step / 2)} />
          </clipPath>
        ))}
      </defs>

      <circle cx={C} cy={C} r={C + 30} fill="url(#wheel-halo)" aria-hidden />

      {/* Slowly turning dial marks. */}
      <g aria-hidden className="animate-[spin_90s_linear_infinite] motion-reduce:animate-none" style={{ transformOrigin: `${C}px ${C}px` }}>
        {Array.from({ length: 72 }, (_, i) => {
          const long = i % 6 === 0
          const [x1, y1] = point(long ? 222 : 227, i * 5)
          const [x2, y2] = point(234, i * 5)
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} className={long ? 'stroke-[#f0c681]/80' : 'stroke-[#d8aa67]/35'} strokeWidth={1} />
        })}
      </g>
      <circle cx={C} cy={C} r={214} fill="none" stroke="url(#wheel-gold)" strokeWidth={1.5} aria-hidden />

      {WORLDS.map((world, i) => {
        const selected = active === world.id
        // The first slice (Sound) is centred at the top.
        const mid = i * step
        const d = slicePath(mid - step / 2, mid + step / 2)
        // The chosen slice steps out from the hub.
        const rad = ((mid - 90) * Math.PI) / 180
        const lift = selected ? 4 : 0
        return (
          <g
            key={world.id}
            role="button"
            tabIndex={0}
            aria-pressed={selected}
            aria-label={world.name}
            onClick={() => onPick(world.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onPick(world.id)
              }
            }}
            className="group cursor-pointer outline-none transition-transform duration-500 ease-out motion-reduce:transition-none"
            style={{ transform: `translate(${(Math.cos(rad) * lift).toFixed(2)}px, ${(Math.sin(rad) * lift).toFixed(2)}px)` }}
          >
            <path d={d} fill="#080604" />
            {/* Each slice is a window into that world's liquid gold. */}
            <g clipPath={`url(#wheel-clip-${world.id})`}>
              {/* Design linework is too faint at this size, so that slice borrows the liquid gold. */}
              <image
                href={world.id === 'design' ? '/brand/overlays/world-hero.webp' : world.overlay}
                x={0}
                y={0}
                width={SIZE}
                height={SIZE}
                preserveAspectRatio={world.id === 'design' ? 'xMaxYMax slice' : 'xMidYMid slice'}
                className="opacity-90 transition-opacity duration-500 group-hover:opacity-100"
              />
              <path d={d} fill="url(#wheel-shade)" />
            </g>
            <path d={d} fill="url(#wheel-gold)" className={cn('transition-opacity duration-500', selected ? 'opacity-100' : 'opacity-0')} />
            <path
              d={d}
              fill="none"
              stroke="url(#wheel-gold)"
              strokeWidth={selected ? 2 : 1.25}
              className="group-hover:stroke-[2.5px] group-focus-visible:stroke-white"
            />
            <text
              className={cn('pointer-events-none font-sans font-bold uppercase', selected ? 'fill-[#140c03]' : 'fill-[#fff3dc]')}
              style={{
                fontSize: 22,
                letterSpacing: '0.16em',
                // A soft shadow keeps the name readable over the gold veins.
                filter: selected ? undefined : 'drop-shadow(0 1px 6px rgba(0,0,0,0.95))',
              }}
            >
              {/* dy centres the capitals on the curve. */}
              <textPath href={`#wheel-label-${world.id}`} startOffset="50%" textAnchor="middle">
                <tspan dy="0.34em">{world.name}</tspan>
              </textPath>
            </text>
          </g>
        )
      })}

      <g aria-hidden className="pointer-events-none">
        <circle cx={C} cy={C} r={80} fill="#050403" stroke="url(#wheel-gold)" strokeWidth={2.5} />
        <circle cx={C} cy={C} r={70} fill="none" className="stroke-[#d8aa67]/30" />
        {/* Pointer toward the chosen world. */}
        <g
          className={cn('transition-all duration-700 ease-out motion-reduce:transition-none', selectedIndex < 0 && 'opacity-0')}
          style={{ transform: `rotate(${Math.max(0, selectedIndex) * step}deg)`, transformOrigin: `${C}px ${C}px` }}
        >
          <path d={`M ${C - 7} ${C - 66} L ${C} ${C - 76} L ${C + 7} ${C - 66} Z`} fill="#f6d79c" />
        </g>
        <text x={C} y={C - 15} textAnchor="middle" dominantBaseline="middle" className="fill-[#c9ab7a] font-sans uppercase" style={{ fontSize: 11, letterSpacing: '0.35em' }}>
          Your
        </text>
        <text x={C} y={C + 11} textAnchor="middle" dominantBaseline="middle" className="fill-[#fff3dc] font-sans font-bold uppercase" style={{ fontSize: 24, letterSpacing: '0.12em' }}>
          World
        </text>
      </g>
    </svg>
  )
}
