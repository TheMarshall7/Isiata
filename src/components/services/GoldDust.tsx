'use client'

import { useEffect, useRef, useState } from 'react'

/** Repeatable scatter, so the server and browser draw the same specks. */
function scatter(i: number, salt: number) {
  const v = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453
  return v - Math.floor(v)
}

/** The dust repeats in bands, so a long section is as well covered as a short one. */
const BAND_HEIGHT = 900
const PER_BAND = 110
const MAX_BANDS = 8

const n = (v: number) => Number(v.toFixed(2))

function makeBand(band: number) {
  return Array.from({ length: PER_BAND }, (_, index) => {
    const i = band * PER_BAND + index
    const bright = index % 8 === 1
    return {
      // One speck per column slice, jittered, so the whole width is covered evenly.
      left: n((((index * 37) % PER_BAND) + scatter(i, 1)) * (100 / PER_BAND)),
      top: n(scatter(i, 2) * 100),
      size: n(bright ? 3 + scatter(i, 3) * 2 : 1 + scatter(i, 3) * 1.8),
      bright,
      drift: n(9 + scatter(i, 4) * 14),
      delay: n(-scatter(i, 5) * 20),
      x: n((scatter(i, 6) - 0.5) * 44),
      y: n(-14 - scatter(i, 7) * 40),
      twinkle: n(2.5 + scatter(i, 8) * 4.5),
    }
  })
}

const BANDS = Array.from({ length: MAX_BANDS }, (_, band) => makeBand(band))

/** Slow gold motes and a faint haze. Fills its `relative` parent, behind the content. */
export function GoldDust() {
  const ref = useRef<HTMLDivElement>(null)
  const [bands, setBands] = useState(1)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) =>
      setBands(Math.min(MAX_BANDS, Math.max(1, Math.ceil(entry.contentRect.height / BAND_HEIGHT))))
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={ref} aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {BANDS.slice(0, bands).map((specks, band) => (
        <div key={band} className="absolute inset-x-0" style={{ top: band * BAND_HEIGHT, height: BAND_HEIGHT }}>
          <div className="mystic-haze absolute inset-0" />
          {specks.map((s, i) => (
            <span
              key={i}
              className="gold-mote absolute"
              style={
                {
                  left: `${s.left}%`,
                  top: `${s.top}%`,
                  width: s.size,
                  height: s.size,
                  animationDuration: `${s.drift}s`,
                  animationDelay: `${s.delay}s`,
                  '--mote-x': `${s.x}px`,
                  '--mote-y': `${s.y}px`,
                } as React.CSSProperties
              }
            >
              <span
                className={s.bright ? 'gold-speck gold-speck-bright' : 'gold-speck'}
                style={{ animationDuration: `${s.twinkle}s`, animationDelay: `${s.delay}s` }}
              />
            </span>
          ))}
        </div>
      ))}
    </div>
  )
}
