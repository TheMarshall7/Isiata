'use client'

import { useEffect, useRef } from 'react'
import type { Beat } from '@/lib/beats/beats'
import type { BeatPlayer } from './useBeatPlayer'

const GOLD = '240, 198, 129'
const FADE_MS = 1300
const SPRITE = 64

type Shot = { x: number; y: number; dx: number; dy: number; age: number; life: number; color: number; size: number }

const MAX_SHOTS = 5

type Star = {
  x: number
  y: number
  /** 0 is far away, 1 is close. Close stars are larger and faster. */
  depth: number
  color: number
  bright: boolean
  sway: number
  phase: number
  twinkle: number
}

/** One soft glow per color, drawn once and stamped for every star. */
function makeSprites(beat: Beat) {
  return (beat.palette?.specks ?? [GOLD, GOLD, GOLD]).map((rgb) => {
    const sprite = document.createElement('canvas')
    sprite.width = sprite.height = SPRITE
    const g = sprite.getContext('2d')!
    const half = SPRITE / 2
    const light = g.createRadialGradient(half, half, 0, half, half, half)
    light.addColorStop(0, '#fff')
    light.addColorStop(0.14, `rgba(${rgb}, 1)`)
    light.addColorStop(0.36, `rgba(${rgb}, 0.28)`)
    light.addColorStop(1, `rgba(${rgb}, 0)`)
    g.fillStyle = light
    g.fillRect(0, 0, SPRITE, SPRITE)
    return sprite
  })
}

function makeStars(count: number, width: number, height: number): Star[] {
  return Array.from({ length: count }, (_, i) => ({
    x: Math.random() * width,
    y: Math.random() * height,
    depth: Math.random() ** 1.7,
    color: i % 3,
    bright: i % 9 === 0,
    sway: 0.15 + Math.random() * 0.45,
    phase: Math.random() * Math.PI * 2,
    twinkle: 0.7 + Math.random() * 2,
  }))
}

/** Stars in the colors of the beat on show, rising and swaying, faster on the bass. */
export function BeatStars({ player, active }: { player: BeatPlayer; active: boolean }) {
  const { beat, levels } = player
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const beatRef = useRef(beat)
  beatRef.current = beat
  const redrawRef = useRef<(() => void) | undefined>(undefined)

  useEffect(() => {
    const canvas = canvasRef.current!
    const g = canvas.getContext('2d')
    if (!g || !active) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let width = 0
    let height = 0
    let stars: Star[] = []
    let current = beatRef.current
    let sprites = makeSprites(current)
    let before = sprites
    let changedAt = -FADE_MS
    let raf = 0
    let last = performance.now()
    let time = 0
    let bass = 0
    let px = 0
    let py = 0
    let aimX = 0
    let aimY = 0
    let nextShot = 0.8
    let shots: Shot[] = []

    const launch = () => {
      const side = Math.random() < 0.5 ? 1 : -1
      const pace = 480 + Math.random() * 480
      shots.push({
        x: width * (0.5 - side * (Math.random() * 0.55 - 0.05)),
        y: height * (0.02 + Math.random() * 0.5),
        dx: side * pace,
        dy: pace * (0.28 + Math.random() * 0.32),
        age: 0,
        life: 0.7 + Math.random() * 0.6,
        color: Math.floor(Math.random() * 3),
        size: 1 + Math.random() * 1.1,
      })
    }

    const draw = (now: number) => {
      const fade = reduced ? 1 : Math.min(1, (now - changedAt) / FADE_MS)
      g.clearRect(0, 0, width, height)
      for (const s of stars) {
        const radius = (0.5 + s.depth * 1.5) * (s.bright ? 1.7 : 1)
        const size = radius * 7
        const x = s.x + Math.sin(time * s.sway + s.phase) * (6 + s.depth * 26) - px * (12 + s.depth * 80) - size / 2
        const y = s.y - py * (8 + s.depth * 54) - size / 2
        const alpha = (0.35 + s.depth * 0.5 + (s.bright ? 0.2 : 0)) * (0.62 + 0.38 * Math.sin(time * s.twinkle + s.phase))
        if (fade < 1) {
          g.globalAlpha = Math.min(1, alpha) * (1 - fade)
          g.drawImage(before[s.color], x, y, size, size)
        }
        g.globalAlpha = Math.min(1, alpha) * fade
        g.drawImage(sprites[s.color], x, y, size, size)
      }
      for (const shot of shots) {
        const tailX = shot.x - shot.dx * 0.17
        const tailY = shot.y - shot.dy * 0.17
        const rgb = beatRef.current.palette?.specks[shot.color] ?? GOLD
        const trail = g.createLinearGradient(shot.x, shot.y, tailX, tailY)
        trail.addColorStop(0, '#fff')
        trail.addColorStop(0.2, `rgba(${rgb}, 0.85)`)
        trail.addColorStop(1, `rgba(${rgb}, 0)`)
        g.globalAlpha = Math.sin(Math.PI * Math.min(1, shot.age / shot.life)) * 0.9
        g.strokeStyle = trail
        g.lineWidth = shot.size
        g.lineCap = 'round'
        g.beginPath()
        g.moveTo(shot.x, shot.y)
        g.lineTo(tailX, tailY)
        g.stroke()
      }
      g.globalAlpha = 1
    }

    const syncBeat = (now: number) => {
      if (beatRef.current === current) return
      current = beatRef.current
      before = sprites
      sprites = makeSprites(current)
      changedAt = now
    }

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min(now - last, 60) / 1000
      last = now
      syncBeat(now)
      const level = levels().bass
      bass += (level - bass) * (level > bass ? 0.35 : 0.08)
      px += (aimX - px) * 0.05
      py += (aimY - py) * 0.05
      time += dt * (1 + bass * 0.8)

      const speed = dt * (1 + bass * 2.4)
      for (const s of stars) {
        s.y -= (9 + s.depth * 34) * speed
        s.x += (3 + s.depth * 11) * speed
        if (s.y < -50) {
          s.y = height + 50
          s.x = Math.random() * width
        }
        if (s.x > width + 50) s.x = -50
      }

      for (const shot of shots) {
        shot.age += dt
        shot.x += shot.dx * dt
        shot.y += shot.dy * dt
      }
      shots = shots.filter((shot) => shot.age < shot.life)
      // One every second or so, now and then a pair.
      if ((nextShot -= dt) < 0) {
        const count = Math.random() < 0.3 ? 2 : 1
        for (let i = 0; i < count && shots.length < MAX_SHOTS; i++) launch()
        nextShot = 0.5 + Math.random() * 1.1
      }
      draw(now)
    }

    const resize = () => {
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      if (!w || !h) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      // Phone address bars change the height as you scroll. Only a new width reshuffles the stars.
      if (w !== width) stars = makeStars(Math.round(Math.min(320, Math.max(120, (w * h) / 4600))), w, h)
      width = w
      height = h
      draw(performance.now())
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      aimX = e.clientX / window.innerWidth - 0.5
      aimY = e.clientY / window.innerHeight - 0.5
    }

    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    if (reduced) {
      redrawRef.current = () => {
        syncBeat(performance.now())
        draw(performance.now())
      }
    } else {
      raf = requestAnimationFrame(frame)
      window.addEventListener('pointermove', onMove, { passive: true })
    }
    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
      window.removeEventListener('pointermove', onMove)
      redrawRef.current = undefined
    }
  }, [active, levels])

  // With reduced motion there is no loop, so a new beat needs its own redraw.
  useEffect(() => redrawRef.current?.(), [beat])

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />
}
