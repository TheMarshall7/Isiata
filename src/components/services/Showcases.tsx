'use client'

import { useEffect, useRef, useState } from 'react'
import type { FontExample, SongJourney, WorldExample } from '@/lib/services/worlds'
import { cn } from '@/lib/utils'
import { AUDIO_FAILED, playAudio } from '@/lib/play-audio'

const slotClass = 'flex flex-col items-center justify-center gap-3 border border-dashed border-[#d8aa67]/25 bg-black/50 p-6 text-center'
const slotText = 'text-[10px] uppercase tracking-widest text-zinc-500'

export function EmptySlot({ icon, label, className }: { icon: string; label: string; className?: string }) {
  return (
    <div className={cn(slotClass, className)}>
      <iconify-icon icon={icon} width="26" height="26" className="text-[#d8aa67]/60" />
      <span className={slotText}>{label}</span>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Brand boards                                                        */
/* ------------------------------------------------------------------ */

/** One board at a time, shown whole, with thumbnails to move between them. */
export function GalleryShowcase({ examples }: { examples: WorldExample[] }) {
  const images = examples.flatMap((e) => (e.kind === 'image' ? [e] : []))
  const [index, setIndex] = useState(0)
  const image = images[index]
  if (!image) return null

  const step = (by: number) => setIndex((i) => (i + by + images.length) % images.length)
  const arrow = 'absolute top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#d8aa67]/50 bg-black/75 text-[#f0dfc8] transition-colors hover:bg-[#d8aa67] hover:text-black'

  return (
    <div>
      <figure className="border border-[#d8aa67]/25 bg-black">
        <div className="relative flex aspect-video items-center justify-center">
          <a
            href={image.src}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${image.title} full size`}
            className="flex h-full w-full cursor-zoom-in items-center justify-center"
          >
            <img key={image.src} src={image.src} alt={`${image.caption ?? ''} ${image.title}`.trim()} className="animate-world-in max-h-full w-full object-contain" />
          </a>
          <button type="button" aria-label="Previous image" onClick={() => step(-1)} className={cn(arrow, 'left-3')}>
            <iconify-icon icon="solar:arrow-left-linear" width="18" height="18" />
          </button>
          <button type="button" aria-label="Next image" onClick={() => step(1)} className={cn(arrow, 'right-3')}>
            <iconify-icon icon="solar:arrow-right-linear" width="18" height="18" />
          </button>
        </div>
        <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 px-4 py-3" aria-live="polite">
          <span className="text-sm text-[#f0dfc8]">
            {image.title}
            {image.caption && <span className="text-zinc-500"> · {image.caption}</span>}
          </span>
          <span className={slotText}>Tap the image to see it full size</span>
        </figcaption>
      </figure>

      <div className="mt-3 grid grid-cols-3 gap-3">
        {images.map((thumb, i) => (
          <button
            key={thumb.src}
            type="button"
            aria-pressed={i === index}
            aria-label={`Show ${thumb.title}`}
            onClick={() => setIndex(i)}
            className={cn('border bg-black transition-all', i === index ? 'border-[#f0c681]' : 'border-white/10 opacity-50 hover:opacity-100')}
          >
            <img src={thumb.src} alt="" className="aspect-video w-full object-contain" />
          </button>
        ))}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Fonts                                                               */
/* ------------------------------------------------------------------ */

/** Every wordmark, picture or live type, is shown in the same frame so they read at one size. */
const wordmarkFrame = 'flex h-48 items-center justify-center p-4 sm:h-72 md:h-[22rem] md:p-8'
const wordmarkBox = 'h-full w-full max-w-[44rem]'

/** The ISIATA families, each carrying its own built-in letter spacing. */
const VARIANTS = [
  { name: 'Wide', className: 'font-display' },
  { name: 'Spaced', className: 'font-spaced' },
  { name: 'Mono', className: 'font-mono' },
]

/**
 * The live font at its exact spacing. The view box is fitted to the drawn letters,
 * so the word scales evenly into the frame and is never stretched.
 */
function LiveWordmark({ text, className }: { text: string; className: string }) {
  const ref = useRef<SVGTextElement>(null)
  const [viewBox, setViewBox] = useState('0 0 1000 200')

  useEffect(() => {
    let cancelled = false
    const fit = () => {
      const el = ref.current
      if (cancelled || !el) return
      const box = el.getBBox()
      if (box.width) setViewBox(`${box.x} ${box.y} ${box.width} ${box.height}`)
    }
    fit()
    // Measure again once the family has finished downloading.
    const el = ref.current
    if (el) document.fonts.load(`100px ${getComputedStyle(el).fontFamily}`, text).then(fit, fit)
    return () => {
      cancelled = true
    }
  }, [text, className])

  return (
    <svg viewBox={viewBox} className={wordmarkBox} role="img" aria-label={text}>
      <text ref={ref} x="0" y="0" className={cn('fill-white uppercase', className)} style={{ fontSize: 100, letterSpacing: 0 }}>
        {text}
      </text>
    </svg>
  )
}

export function FontShowcase({ fonts }: { fonts: FontExample[] }) {
  const [index, setIndex] = useState(0)
  const [text, setText] = useState('')
  const [variant, setVariant] = useState(VARIANTS[0])
  const font = fonts[index]

  return (
    <div>
      <div className="mb-4 flex flex-wrap justify-center gap-2" role="group" aria-label="Choose a font">
        {fonts.map((f, i) => (
          <button
            key={f.name}
            type="button"
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
            className={cn(
              'rounded-full border px-6 py-2.5 text-xs uppercase tracking-[0.2em] transition-colors',
              i === index ? 'border-[#f0c681] bg-[#d8aa67] font-bold text-black' : 'border-[#d8aa67]/30 bg-black/70 text-[#f0dfc8] hover:border-[#d8aa67]/70'
            )}
          >
            {f.name}
          </button>
        ))}
      </div>

      <div key={font.name} className="animate-world-in border border-[#d8aa67]/25 bg-black/70">
        {font.image ? (
          <a href={font.image} target="_blank" rel="noopener noreferrer">
            <div className={wordmarkFrame}>
              <img src={font.image} alt={`${font.name} typeface`} className={cn(wordmarkBox, 'object-contain mix-blend-screen')} />
            </div>
          </a>
        ) : font.live ? (
          <div className="pb-10 text-center md:pb-14">
            <div className={wordmarkFrame}>
              <LiveWordmark text={text || font.name} className={variant.className} />
            </div>
            <div className="mb-8 flex justify-center gap-2" role="group" aria-label="Choose a spacing style">
              {VARIANTS.map((v) => (
                <button
                  key={v.name}
                  type="button"
                  aria-pressed={v.name === variant.name}
                  onClick={() => setVariant(v)}
                  className={cn(
                    'rounded-full border px-4 py-1.5 text-[10px] uppercase tracking-[0.2em] transition-colors',
                    v.name === variant.name ? 'border-[#f0c681] text-[#f0dfc8]' : 'border-white/10 text-zinc-500 hover:text-zinc-300'
                  )}
                >
                  {v.name}
                </button>
              ))}
            </div>
            <p
              className={cn('break-words px-5 text-sm uppercase leading-loose text-[#d5c8b8] md:text-base', variant.className)}
              style={{ letterSpacing: 0 }}
            >
              ABCDEFGHIJKLMNOPQRSTUVWXYZ
              <br />
              0123456789 . , ! ? &amp;
            </p>
            <label className="mx-auto mt-8 block max-w-sm">
              <span className={slotText}>Type something</span>
              <input
                type="text"
                value={text}
                maxLength={24}
                onChange={(e) => setText(e.target.value)}
                placeholder="Your artist name"
                className="mt-2 w-full rounded-full border border-[#d8aa67]/35 bg-black px-5 py-3 text-center text-sm text-[#f0dfc8] outline-none placeholder:text-zinc-600 focus:border-[#f0c681]"
              />
            </label>
          </div>
        ) : (
          <EmptySlot icon="solar:text-field-linear" label={`${font.name} font`} className="min-h-[18rem] border-0" />
        )}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Vocal idea to full production                                        */
/* ------------------------------------------------------------------ */

function formatTime(s: number) {
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
}

function Journey({ journey }: { journey: SongJourney }) {
  const players = useRef<(HTMLAudioElement | null)[]>([])
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [position, setPosition] = useState(0)
  const [durations, setDurations] = useState<number[]>([])
  const duration = durations[index] ?? 0
  const stage = journey.stages[index]
  const [failed, setFailed] = useState(false)

  const saveDuration = (i: number, value: number) =>
    setDurations((d) => {
      if (d[i] === value) return d
      const next = [...d]
      next[i] = value
      return next
    })

  // Follow the audio clock while playing, for a smooth progress bar.
  useEffect(() => {
    if (!playing) return
    let frame = requestAnimationFrame(function tick() {
      setPosition(players.current[index]?.currentTime ?? 0)
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [playing, index])

  useEffect(() => {
    const list = players.current
    return () => list.forEach((el) => el?.pause())
  }, [])

  const start = (el: HTMLAudioElement) => {
    setFailed(false)
    // After a failed load the file has to be asked for again.
    if (el.error) el.load()
    return playAudio(el, () => {
      setPlaying(false)
      setFailed(true)
    }).then((ok) => ok && setPlaying(true))
  }

  const toggle = () => {
    const el = players.current[index]
    if (!el) return
    if (playing) {
      el.pause()
      setPlaying(false)
    } else void start(el)
  }

  /** Tapping a stage plays it. Matched clips carry on from the same spot; others start from the top. */
  const switchTo = (next: number) => {
    if (next === index) return toggle()
    const from = players.current[index]
    const to = players.current[next]
    if (!to) return
    from?.pause()
    to.currentTime = journey.synced ? (from?.currentTime ?? 0) : 0
    setPosition(to.currentTime)
    setIndex(next)
    setFailed(false)
    void start(to)
  }

  const seek = (fraction: number) => {
    const el = players.current[index]
    if (!el || !duration) return
    el.currentTime = Math.max(0, Math.min(0.999, fraction)) * duration
    setPosition(el.currentTime)
  }

  const progress = duration ? (position / duration) * 100 : 0

  return (
    <div className="border border-[#d8aa67]/25 bg-black/70 p-5 text-center md:p-8">
      <img src={journey.image} alt="" className="mx-auto mb-3 h-20 w-20 rounded-full border border-[#d8aa67]/50 object-cover" />
      <p className="mb-5 text-sm text-[#f0dfc8]">{journey.title}</p>

      <div
        className={cn('grid gap-2', journey.stages.length > 2 ? 'grid-cols-3' : 'grid-cols-2')}
        role="group"
        aria-label="Choose a stage of the song"
      >
        {journey.stages.map((s, i) => (
          <button
            key={s.label}
            type="button"
            aria-pressed={i === index}
            onClick={() => switchTo(i)}
            className={cn(
              'flex min-w-0 flex-col items-center gap-2 border px-1.5 py-4 transition-all duration-300 sm:p-5',
              i === index ? 'border-[#f0c681] bg-[#b7792a]/15 text-[#f0dfc8]' : 'border-white/10 text-zinc-500 hover:border-[#d8aa67]/50 hover:text-zinc-300'
            )}
          >
            <span className="text-[10px] tracking-widest">{String(i + 1).padStart(2, '0')}</span>
            <iconify-icon icon={i === index && playing ? 'solar:pause-bold' : s.icon} width="26" height="26" className={i === index ? 'text-[#f0c681]' : undefined} />
            <span className="text-sm leading-tight sm:font-display sm:text-base sm:uppercase sm:tracking-normal">{s.label}</span>
          </button>
        ))}
      </div>

      <p className="my-5 text-xs font-light text-[#b8a890]" aria-live="polite">
        {failed ? AUDIO_FAILED : stage.note}
      </p>

      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? 'Pause' : `Play ${stage.label.toLowerCase()}`}
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#d8aa67] text-black transition-colors hover:bg-[#f0c681]"
        >
          <iconify-icon icon={playing ? 'solar:pause-bold' : 'solar:play-bold'} width="24" height="24" />
        </button>
        <div className="min-w-0 flex-1">
          <div
            className="progress-ink-track"
            role="slider"
            tabIndex={0}
            aria-label="Seek"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress)}
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect()
              seek((e.clientX - rect.left) / rect.width)
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') seek(progress / 100 + 0.05)
              if (e.key === 'ArrowLeft') seek(progress / 100 - 0.05)
            }}
          >
            <div className="progress-ink-fill" style={{ width: `${progress}%` }} />
          </div>
          <div className="mt-1 flex justify-between text-xs tabular-nums text-[#d8aa67]/70">
            <span>{formatTime(position)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>
      </div>
      {journey.synced && <p className={cn(slotText, 'mt-4')}>Switch any time: the song keeps its place</p>}

      {journey.stages.map((s, i) => (
        <audio
          key={s.src}
          ref={(el) => {
            players.current[i] = el
            // The metadata can arrive before React attaches its listener.
            if (el && el.duration) saveDuration(i, el.duration)
          }}
          src={s.src}
          preload="metadata"
          onLoadedMetadata={(e) => saveDuration(i, e.currentTarget.duration)}
          // Only one song on the page plays at a time.
          onPause={() => i === index && setPlaying(false)}
          onPlay={(e) => document.querySelectorAll('audio').forEach((a) => a !== e.currentTarget && a.pause())}
          onEnded={(e) => {
            e.currentTarget.currentTime = 0
            setPlaying(false)
            setPosition(0)
          }}
        />
      ))}
    </div>
  )
}

export function JourneyShowcase({ journeys }: { journeys: SongJourney[] }) {
  return (
    <div className="space-y-6">
      {journeys.map((j) => (
        <Journey key={j.title} journey={j} />
      ))}
    </div>
  )
}
