'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { METALS } from './sculpture-gl'
import type { BeatPlayer } from './useBeatPlayer'

/** Large specks close to the viewer: left %, top %, size in px, speck color, seconds per drift */
const NEAR_SPECKS = [
  [7, 68, 90, 'a', 19],
  [16, 24, 46, 'b', 15],
  [29, 84, 60, 'c', 22],
  [71, 18, 54, 'a', 17],
  [84, 76, 110, 'b', 24],
  [93, 36, 64, 'c', 16],
] as const

/**
 * The world behind the beat on show: drifting light in the colors of its cover, a glow that
 * swells with the bass, and soft specks up close. The colors come from the hero section.
 */
export function BeatBackdrop({ player, active }: { player: BeatPlayer; active: boolean }) {
  const { beats, beat, levels } = player
  // The lights of the last two beats, so one can fade into the other without repainting.
  const [shown, setShown] = useState([beat.slug])
  const farRef = useRef<HTMLDivElement>(null)
  const nearRef = useRef<HTMLDivElement>(null)
  const pulseRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setShown((s) => (s.at(-1) === beat.slug ? s : [s.at(-1)!, beat.slug]))
  }, [beat.slug])

  useEffect(() => {
    if (!active || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    let bass = 0
    let x = 0
    let y = 0
    let aimX = 0
    let aimY = 0

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      aimX = e.clientX / window.innerWidth - 0.5
      aimY = e.clientY / window.innerHeight - 0.5
    }
    const frame = () => {
      raf = requestAnimationFrame(frame)
      const level = levels().bass
      bass += (level - bass) * (level > bass ? 0.35 : 0.08)
      x += (aimX - x) * 0.04
      y += (aimY - y) * 0.04
      farRef.current!.style.transform = `translate3d(${x * -22}px, ${y * -16}px, 0) scale(${1 + bass * 0.05})`
      nearRef.current!.style.transform = `translate3d(${x * -70}px, ${y * -48}px, 0)`
      pulseRef.current!.style.transform = `scale(${1 + bass * 0.22})`
      pulseRef.current!.style.opacity = String(0.55 + bass * 0.45)
    }
    raf = requestAnimationFrame(frame)
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
    }
  }, [active, levels])

  return (
    <div aria-hidden className="beat-backdrop pointer-events-none absolute inset-0 overflow-hidden" data-paused={!active || undefined}>
      <div ref={farRef} className="absolute -inset-[8%]">
        {beats
          .filter((b) => shown.includes(b.slug))
          .map((b) => {
            const [a, c] = b.palette?.lights ?? [METALS[b.metal].css, METALS[b.metal].css]
            return (
              <div
                key={b.slug}
                className={cn('aurora-set', b.slug !== shown.at(-1) && 'opacity-0')}
                style={{ '--light-a': `rgb(${a})`, '--light-b': `rgb(${c})`, '--strength': b.palette ? '1' : '0.2' } as React.CSSProperties}
              >
                <div className="aurora aurora-a" />
                <div className="aurora aurora-b" />
              </div>
            )
          })}
      </div>
      <div ref={pulseRef} className="beat-pulse absolute inset-0 opacity-[0.55]" />
      <div className="beat-vignette absolute inset-0" />
      <div ref={nearRef} className="absolute -inset-[5%]">
        {NEAR_SPECKS.map(([left, top, size, color, seconds], i) => (
          <span
            key={i}
            className="near-speck"
            style={
              {
                left: `${left}%`,
                top: `${top}%`,
                width: size,
                height: size,
                '--dust': `var(--dust-${color})`,
                animationDuration: `${seconds}s`,
                animationDelay: `${-seconds * 0.37 * i}s`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>
    </div>
  )
}
