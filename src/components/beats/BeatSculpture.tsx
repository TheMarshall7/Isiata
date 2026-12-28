'use client'

import { useEffect, useRef, useState } from 'react'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { beatCoverSrc, sectionAt, type Beat } from '@/lib/beats/beats'
import { cn } from '@/lib/utils'
import { BeatSections } from './BeatSections'
import { METALS, createSculpture, shapeOf } from './sculpture-gl'
import type { BeatPlayer } from './useBeatPlayer'

const MORPH_MS = 1100
const RING_INNER = 0.8
/** The cover's edge. The section names sit between here and the ring. */
const COVER_EDGE = 0.7

/** The waveform of the preview, wrapped around the sculpture. Starts at 12 o'clock. */
function drawRing(canvas: HTMLCanvasElement, beat: Beat, progress: number, bass: number) {
  const g = canvas.getContext('2d')
  if (!g) return
  const size = canvas.width
  const c = size / 2
  const rgb = beat.palette?.ring ?? METALS[beat.metal].css
  g.clearRect(0, 0, size, size)
  g.lineCap = 'round'
  g.lineWidth = Math.max(1, size * 0.0032)
  const count = beat.peaks.length
  const head = progress * count
  // The part that is playing stands out a little from the rest.
  const section = progress > 0 ? sectionAt(beat, progress * beat.seconds) : -1
  const start = section < 0 ? 0 : ((beat.sections?.[section].at ?? 0) / beat.seconds) * count
  const end = section < 0 ? 0 : ((beat.sections?.[section + 1]?.at ?? beat.seconds) / beat.seconds) * count
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 - Math.PI / 2
    const near = Math.max(0, 1 - Math.abs(i - head) / 5) * (progress > 0 ? 1 : 0)
    const r0 = c * RING_INNER
    const r1 = r0 + c * (0.012 + 0.115 * beat.peaks[i] + near * (0.02 + 0.05 * bass))
    g.strokeStyle = i < head ? `rgba(${rgb}, 1)` : `rgba(${rgb}, ${i >= start && i < end ? 0.5 : 0.3})`
    g.beginPath()
    g.moveTo(c + r0 * Math.cos(a), c + r0 * Math.sin(a))
    g.lineTo(c + r1 * Math.cos(a), c + r1 * Math.sin(a))
    g.stroke()
  }
}

/** A beat waiting beside the current one, drawn the same way so a swipe can hand over without a jump. */
export function BeatNeighbour({ beat, side }: { beat: Beat; side: -1 | 1 }) {
  const cover = beatCoverSrc(beat)
  const ringRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const ring = ringRef.current
    if (!ring) return
    const draw = () => {
      ring.width = ring.height = Math.round(ring.clientWidth * Math.min(window.devicePixelRatio || 1, 2))
      drawRing(ring, beat, 0, 0)
    }
    const sizes = new ResizeObserver(draw)
    sizes.observe(ring)
    return () => sizes.disconnect()
  }, [beat])

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0" style={{ transform: `translateX(${side * 100}vw)` }}>
      {cover && <img src={cover} alt="" decoding="sync" className="absolute inset-[15%] h-[70%] w-[70%] rounded-full object-cover" />}
      <canvas ref={ringRef} className="absolute inset-0 h-full w-full" />
      <BeatSections beat={beat} progress={0} />
    </div>
  )
}

type Props = {
  player: BeatPlayer
  /** Already on screen when it takes over, so it must not fade in again */
  arrived?: boolean
}

export function BeatSculpture({ player, arrived }: Props) {
  const { beat, status, progress, toggle, seek, progressNow, levels } = player
  const cover = beatCoverSrc(beat)
  const wrapRef = useRef<HTMLDivElement>(null)
  const glRef = useRef<HTMLCanvasElement>(null)
  const ringRef = useRef<HTMLCanvasElement>(null)
  const beatRef = useRef(beat)
  beatRef.current = beat
  const dragging = useRef(false)
  const touched = useRef(false)
  const [flat, setFlat] = useState(false)
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    const wrap = wrapRef.current
    const glCanvas = glRef.current
    const ring = ringRef.current
    if (!wrap || !glCanvas || !ring) return
    const draw = createSculpture(glCanvas)
    if (!draw) setFlat(true)

    let raf = 0
    let quality = 1
    let frames = 0
    let elapsed = 0
    let lastAverage = 0
    let settled = false
    let last = performance.now()
    let time = 12
    let bass = 0
    let high = 0
    let from = shapeOf(beatRef.current)
    let to = from
    let current = beatRef.current
    let morphStart = -MORPH_MS
    const aim = [0, 0]
    const tilt: [number, number] = [0, 0]

    const resize = () => {
      const width = wrap.clientWidth
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      ring.width = ring.height = Math.round(width * dpr)
      glCanvas.width = glCanvas.height = Math.round(Math.min(width * dpr, 900) * quality)
    }

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      const gap = now - last
      last = now
      // On slow graphics chips, lower the resolution. If that does not speed things up, the
      // chip was not the problem, so put the resolution back and stop trying.
      if (!settled && gap < 250) {
        frames++
        elapsed += gap
        if (frames === 45) {
          const average = elapsed / frames
          frames = elapsed = 0
          if (lastAverage && average > lastAverage * 0.88) {
            quality += 0.2
            settled = true
            resize()
          } else if (average > 24 && quality > 0.5) {
            lastAverage = average
            quality -= 0.2
            resize()
          } else {
            settled = average <= 24 || quality <= 0.5
          }
        }
      }

      if (beatRef.current !== current) {
        from = to
        current = beatRef.current
        to = shapeOf(current)
        morphStart = now
      }
      const m = reduced ? 1 : Math.min(1, (now - morphStart) / MORPH_MS)
      const level = levels()
      bass += (level.bass - bass) * (level.bass > bass ? 0.45 : 0.12)
      high += (level.high - high) * 0.2
      if (!reduced) time += (Math.min(gap, 50) / 1000) * (1 + bass * 1.6)
      tilt[0] += (aim[0] - tilt[0]) * 0.06
      tilt[1] += (aim[1] - tilt[1]) * 0.06

      draw?.({
        time,
        bass: reduced ? 0 : bass,
        high: reduced ? 0 : high,
        morph: m * m * (3 - 2 * m),
        from,
        to,
        tilt: reduced ? [0, 0] : tilt,
      })
      drawRing(ring, current, progressNow(), reduced ? 0 : bass)
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      aim[0] = (e.clientX / window.innerWidth - 0.5) * 1.1
      aim[1] = (e.clientY / window.innerHeight - 0.5) * 0.7
    }

    resize()
    const sizes = new ResizeObserver(resize)
    sizes.observe(wrap)
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf)
      if (entry.isIntersecting) {
        last = performance.now()
        raf = requestAnimationFrame(frame)
      }
    })
    seen.observe(wrap)
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      sizes.disconnect()
      seen.disconnect()
      window.removeEventListener('pointermove', onMove)
    }
  }, [levels, progressNow, reduced])

  const seekFromPointer = (e: React.MouseEvent) => {
    const rect = wrapRef.current!.getBoundingClientRect()
    const x = e.clientX - rect.left - rect.width / 2
    const y = e.clientY - rect.top - rect.height / 2
    const to = (Math.atan2(y, x) / (Math.PI * 2) + 1.25) % 1
    const named = beat.sections?.[sectionAt(beat, to * beat.seconds)]
    // Pressing a section's name goes to where it begins. The waveform goes exactly where you press.
    const onName = !dragging.current && !!named && Math.hypot(x, y) < (rect.width / 2) * (RING_INNER - 0.01)
    seek(onName ? named.at / beat.seconds : to)
    return onName
  }

  const seconds = Math.round(progress * beat.seconds)
  const part = beat.sections?.[sectionAt(beat, progress * beat.seconds)]
  const playing = status === 'playing' || status === 'loading'

  return (
    <div ref={wrapRef} className="relative aspect-square w-full">
      {cover && (
        <img
          key={cover}
          src={cover}
          alt=""
          decoding="sync"
          className={cn(
            'absolute inset-[15%] h-[70%] w-[70%] rounded-full object-cover shadow-[0_0_80px_-10px_var(--stage-glow)]',
            !arrived && 'animate-world-in'
          )}
        />
      )}
      {flat && !cover && (
        <img
          src="/brand/overlays/world-sound.webp"
          alt=""
          className="absolute inset-[19%] h-[62%] w-[62%] rounded-full object-cover"
        />
      )}
      <canvas ref={glRef} aria-hidden className={cn('absolute inset-0 h-full w-full transition-opacity duration-700', cover && 'opacity-0')} />
      <canvas ref={ringRef} aria-hidden className="absolute inset-0 h-full w-full" />
      <BeatSections beat={beat} progress={progress} />

      {/* The ring jumps to a position (drag it with a mouse), the middle plays. */}
      <div
        role="slider"
        tabIndex={0}
        aria-label={`Position in the ${beat.title} preview`}
        aria-valuemin={0}
        aria-valuemax={Math.round(beat.seconds)}
        aria-valuenow={seconds}
        aria-valuetext={part ? `${seconds} seconds, ${part.name}` : `${seconds} seconds`}
        className="absolute inset-0 cursor-pointer touch-pan-y rounded-full focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#f0c681]"
        onPointerDown={(e) => {
          // A finger dragging here swipes to the next beat. A tap still jumps, see onClick.
          touched.current = e.pointerType === 'touch'
          if (touched.current) return
          if (seekFromPointer(e)) return
          dragging.current = true
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => dragging.current && seekFromPointer(e)}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
        onClick={(e) => touched.current && seekFromPointer(e)}
        onKeyDown={(e) => {
          const step = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0
          if (!step) return
          e.preventDefault()
          seek(progressNow() + (step * 2) / beat.seconds)
        }}
      />
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? `Pause ${beat.title}` : `Play ${beat.title}`}
        style={{ inset: `${(1 - COVER_EDGE) * 50}%` }}
        className="group absolute flex items-center justify-center rounded-full focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#f0c681]"
      >
        <span
          className={cn(
            'flex h-16 w-16 items-center justify-center rounded-full stage-glass transition-all duration-500 group-hover:scale-105',
            status === 'playing' && 'scale-90 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'
          )}
        >
          <iconify-icon
            icon={status === 'loading' ? 'svg-spinners:180-ring' : playing ? 'solar:pause-bold' : 'solar:play-bold'}
            width="22"
            height="22"
          />
        </span>
      </button>
    </div>
  )
}
