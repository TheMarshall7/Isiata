'use client'

import { useEffect, useRef } from 'react'
import { TWO_TALES } from '@/lib/sound/releases'

/** Repeatable scatter, so the server and browser draw the same specks. */
function scatter(i: number, salt: number) {
  const v = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453
  return Number((v - Math.floor(v)).toFixed(4))
}

/**
 * A few slow gold motes. `edges` keeps them to the sides of the screen, for the
 * layer that sits in front of the photo, so none drift across the face.
 */
function Specks({ count, seed, edges = false }: { count: number; seed: number; edges?: boolean }) {
  return (
    <>
      {Array.from({ length: count }, (_, index) => {
        const i = index + seed
        const across = ((index + scatter(i, 1)) / count) * 100
        const left = edges ? (index % 2 ? scatter(i, 1) * 16 : 84 + scatter(i, 1) * 16) : across
        const size = (edges ? 2 : 1.2) + scatter(i, 3) * 2.2
        const delay = `${(-scatter(i, 5) * 20).toFixed(2)}s`
        return (
          <span
            key={i}
            className="gold-mote hero-mote absolute"
            style={
              {
                left: `${left.toFixed(2)}%`,
                top: `${(8 + scatter(i, 2) * 80).toFixed(2)}%`,
                width: `${size.toFixed(2)}px`,
                height: `${size.toFixed(2)}px`,
                animationDuration: `${(6 + scatter(i, 4) * 7).toFixed(2)}s`,
                animationDelay: delay,
                '--mote-x': `${((scatter(i, 6) - 0.5) * 220).toFixed(1)}px`,
                '--mote-y': `${(-80 - scatter(i, 7) * 160).toFixed(1)}px`,
              } as React.CSSProperties
            }
          >
            <span className="gold-speck" style={{ animationDuration: `${(3.5 + scatter(i, 8) * 5).toFixed(2)}s`, animationDelay: delay }} />
          </span>
        )
      })}
    </>
  )
}

/**
 * Sets --px / --py (pointer, -1 to 1) and --scroll (pixels) on the hero. The name and
 * specks read them; the photo and cut-out stay locked together so no ghost edge shows.
 */
function useHeroMotion() {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const target = { x: 0, y: 0 }
    const now = { x: 0, y: 0 }
    let frame = 0

    const tick = () => {
      now.x += (target.x - now.x) * 0.06
      now.y += (target.y - now.y) * 0.06
      el.style.setProperty('--px', now.x.toFixed(4))
      el.style.setProperty('--py', now.y.toFixed(4))
      el.style.setProperty('--scroll', `${Math.min(window.scrollY, el.offsetHeight)}px`)
      const moving = Math.abs(target.x - now.x) + Math.abs(target.y - now.y) > 0.002
      frame = moving ? requestAnimationFrame(tick) : 0
    }
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(tick)
    }
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      target.x = (e.clientX / window.innerWidth) * 2 - 1
      target.y = (e.clientY / window.innerHeight) * 2 - 1
      wake()
    }

    window.addEventListener('pointermove', onPointer, { passive: true })
    window.addEventListener('scroll', wake, { passive: true })
    wake()
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', onPointer)
      window.removeEventListener('scroll', wake)
    }
  }, [])

  return ref
}

/**
 * Magazine-cover hero: photo, then the name, then a cut-out of the same photo on top.
 * All three share one "stage" with the photo's proportions, so the name stays behind
 * the head at every screen size.
 */
export function HeroNameBehind() {
  const ref = useHeroMotion()
  /*
   * The original hero framing: the photo covers a box 124% as tall as the screen that
   * starts 12% above it, cropped at --crop (and sat --nudge lower on larger screens).
   */
  const width = 'max(100cqw, 82.76cqh)'
  const height = `calc(${width} * 1.4983)`
  const top = `calc(-12cqh + (124cqh - ${height}) * var(--crop) + var(--nudge))`
  /** Distance from the top of the stage down to the top of the screen. */
  const above = `(0px - ${top})`

  return (
    <section
      ref={ref}
      className="relative -mt-10 h-[calc(100svh+2.5rem)] w-full overflow-hidden bg-black [--crop:0.44] [--nudge:0px] md:[--nudge:12.8px] lg:[--crop:0.52]"
    >
      <div className="hero-zoom-in absolute inset-0" style={{ containerType: 'size' }}>
        <div
          className="absolute left-1/2"
          style={{ width, height, top, transform: 'translateX(-50%)' }}
        >
          <img src="/home/hero.webp" alt="" fetchPriority="high" className="absolute inset-0 h-full w-full" />

          {/* Centred on a height of the screen. Drifts against the pointer and sinks on scroll. */}
          <div
            className="absolute left-1/2 w-[100cqw] [--name-center:35.5cqh] md:[--name-center:50cqh]"
            style={{
              top: `calc(var(--name-center) + ${above} - 9.3cqw)`,
              transform:
                'translate3d(calc(-50% + var(--px, 0) * -18px), calc(var(--py, 0) * -8px + var(--scroll, 0px) * 0.28), 0)',
              filter: 'drop-shadow(0 2px 18px rgba(0,0,0,0.55))',
            }}
          >
            <h1
              className="hero-name whitespace-nowrap text-center font-display font-normal uppercase leading-none"
              style={{ fontSize: '18.6cqw', letterSpacing: 0 }}
            >
              Isiata
            </h1>
            {/* One title to each side of the head, tucked behind it like the name. */}
            <p className="hero-rise-late flex items-start justify-between px-[2.5cqw] font-spaced text-[6px] uppercase leading-loose tracking-[0.02em] text-[#f0dfc8]/40 [text-shadow:0_0_3px_rgba(0,0,0,0.95),0_0_7px_rgba(0,0,0,0.9)] md:text-[#f0dfc8]/60 md:[text-shadow:0_0_6px_rgba(0,0,0,0.95),0_0_14px_rgba(0,0,0,0.8)] md:mt-[0.6cqw] md:px-[5cqw] md:text-[max(10px,0.85cqw)] md:tracking-[0.42em]">
              <span className="w-min text-left md:w-auto">Creative Technologist</span>
              <span className="w-min text-right md:w-auto">Artist and Engineer</span>
            </p>
          </div>

          {/* Dust between the name and the person: it passes behind the head. */}
          <div
            aria-hidden
            className="pointer-events-none absolute left-1/2 h-[100cqh] w-[100cqw]"
            style={{
              top: `calc(${above})`,
              transform: 'translate3d(calc(-50% + var(--px, 0) * 10px), calc(var(--py, 0) * 6px), 0)',
            }}
          >
            <Specks count={46} seed={0} />
            {/* Larger screens have room for more. */}
            <div className="absolute inset-0 hidden md:block">
              <Specks count={44} seed={400} />
            </div>
          </div>

          <img src="/home/hero-cutout.webp" alt="Isiata" fetchPriority="high" className="absolute inset-0 h-full w-full" />
        </div>
      </div>

      {/* Fades that keep the navigation and the bottom row readable. */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-black/55 via-black/25 to-transparent md:h-44" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-background via-background/70 to-transparent" />

      {/* A handful of softer, nearer motes at the sides only. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-70 blur-[0.6px]"
        style={{ transform: 'translate3d(calc(var(--px, 0) * 24px), calc(var(--py, 0) * 14px), 0)' }}
      >
        <Specks count={12} seed={200} edges />
        <div className="absolute inset-0 hidden md:block">
          <Specks count={10} seed={600} edges />
        </div>
      </div>

      {/* The original single and scroll cue. */}
      <div className="absolute inset-0 z-10 pointer-events-none [&_a]:pointer-events-auto">
      <div className="absolute inset-x-4 bottom-6 flex items-center gap-3 md:contents">
      <a
        href={TWO_TALES.spotify}
        target="_blank"
        rel="noopener noreferrer"
        className="hero-rise flex min-w-0 flex-1 items-center gap-3 group md:absolute md:inset-x-auto md:bottom-24 md:left-10 md:max-w-[28rem] md:flex-none md:gap-8 md:pr-4"
      >
        <div className="relative aspect-square w-16 h-16 md:w-20 md:h-20 shrink-0 overflow-hidden border border-[#d8aa67]/25 bg-black depth-shadow">
          <img
            src={TWO_TALES.cover}
            alt={TWO_TALES.title}
            className="w-full h-full object-contain"
          />
        </div>
        <div className="min-w-0">
          <p className="text-[10px] font-spaced uppercase tracking-wide text-[#d5c8b8] mb-0.5">Single</p>
          <p className="font-display uppercase tracking-normal text-gold text-sm sm:text-lg md:text-xl truncate">
            {TWO_TALES.title}
          </p>
        </div>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#d8aa67]/75 bg-black/20 transition-all duration-300 group-hover:border-[#f0c681] group-hover:bg-[#b7792a]/10 group-hover:shadow-[0_0_28px_rgba(211,157,83,0.18)]">
          <iconify-icon icon="mdi:spotify" width="18" height="18" className="text-gold" />
        </span>
      </a>

      <div className="hero-rise-late shrink-0 md:absolute md:bottom-12 md:right-10">
        <div className="flex flex-col items-center gap-2">
          <span className="text-xs font-spaced text-gold uppercase tracking-wide">Scroll</span>
          <span className="scroll-float inline-flex" aria-hidden>
            <svg
              width="14"
              height="22"
              viewBox="0 0 14 22"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="text-gold"
            >
              {/* Hollow teardrop — gold ring like the cursor (outer minus inner) */}
              <path
                fill="currentColor"
                fillRule="evenodd"
                d="M7 22C7 22 1.5 14.8 1.5 8.6a5.5 5.5 0 1 1 11 0C12.5 14.8 7 22 7 22z M7 20.2C7 20.2 3.1 14.5 3.1 8.9a3.9 3.9 0 1 1 7.8 0C10.9 14.5 7 20.2 7 20.2z"
              />
            </svg>
          </span>
        </div>
      </div>
      </div>
      </div>
    </section>
  )
}
