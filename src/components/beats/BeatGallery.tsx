'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { LICENSES, beatCoverSrc, formatUsd, type Beat } from '@/lib/beats/beats'
import { cn } from '@/lib/utils'
import { fitTitle } from './fit-title'
import { METALS, createSculpture, shapeOf } from './sculpture-gl'
import type { BeatPlayer } from './useBeatPlayer'

// At this moment every form faces the viewer at a slight angle.
const STILL_TIME = 12.6
const RENDER_SIZE = 720
/** How much of the drawing to keep. The outer part is left empty for the ring on the main stage. */
const CROP = 0.8

type Piece = { beat: Beat; canvas: HTMLCanvasElement; time: number; drawn: boolean; visible: boolean }

/**
 * Every piece shares one hidden WebGL canvas and is copied into its own frame. Pieces hold still
 * until they are hovered or playing, so a wall of fifty costs about the same as one.
 */
function useGalleryRenderer(player: BeatPlayer) {
  const pieces = useRef(new Map<string, Piece>())
  const hovered = useRef<string | null>(null)
  const playing = useRef<string | null>(null)
  playing.current = player.status === 'playing' ? player.beat.slug : null
  const observer = useRef<IntersectionObserver | null>(null)
  const reduced = usePrefersReducedMotion()
  const [flat, setFlat] = useState(false)
  const { levels } = player

  useEffect(() => {
    const source = document.createElement('canvas')
    source.width = source.height = RENDER_SIZE
    const draw = createSculpture(source)
    if (!draw) {
      setFlat(true)
      return
    }

    const paint = (piece: Piece, bass: number, high: number) => {
      const shape = shapeOf(piece.beat)
      draw({ time: piece.time, bass, high, morph: 0, from: shape, to: shape, tilt: [0, 0] })
      const g = piece.canvas.getContext('2d')
      if (!g) return
      const size = piece.canvas.width
      const inset = (RENDER_SIZE * (1 - CROP)) / 2
      g.clearRect(0, 0, size, size)
      g.drawImage(source, inset, inset, RENDER_SIZE * CROP, RENDER_SIZE * CROP, 0, 0, size, size)
      piece.drawn = true
    }

    let raf = 0
    let last = performance.now()
    let bass = 0
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min(now - last, 50) / 1000
      last = now
      const level = levels()
      bass += (level.bass - bass) * (level.bass > bass ? 0.45 : 0.12)

      let stills = 2 // new pieces drawn per frame, so a long list never stalls the page
      pieces.current.forEach((piece, slug) => {
        if (!piece.visible) return
        const isPlaying = playing.current === slug
        if (!reduced && (isPlaying || hovered.current === slug)) {
          piece.time += dt * (isPlaying ? 1 + bass * 1.6 : 1)
          paint(piece, isPlaying ? bass : 0, isPlaying ? level.high : 0)
        } else if (!piece.drawn && stills-- > 0) paint(piece, 0, 0)
      })
    }

    const seen = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          const piece = pieces.current.get((entry.target as HTMLElement).dataset.slug!)
          if (piece) piece.visible = entry.isIntersecting
        }),
      { rootMargin: '200px' }
    )
    observer.current = seen
    pieces.current.forEach((piece) => {
      piece.drawn = false
      seen.observe(piece.canvas)
    })
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      seen.disconnect()
      observer.current = null
      source.getContext('webgl')?.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }, [levels, reduced])

  const register = useCallback((beat: Beat, canvas: HTMLCanvasElement) => {
    const piece = { beat, canvas, time: STILL_TIME, drawn: false, visible: false }
    pieces.current.set(beat.slug, piece)
    observer.current?.observe(canvas)
    return () => {
      observer.current?.unobserve(canvas)
      if (pieces.current.get(beat.slug) === piece) pieces.current.delete(beat.slug)
    }
  }, [])

  const hover = useCallback((slug: string | null) => {
    hovered.current = slug
  }, [])

  return { register, hover, flat }
}

type CardProps = {
  beat: Beat
  active: boolean
  playing: boolean
  loading: boolean
  progress: number
  flat: boolean
  wide: boolean
  register: (beat: Beat, canvas: HTMLCanvasElement) => () => void
  onHover: (slug: string | null) => void
  onPlay: () => void
  onLicense: () => void
}

function GalleryCard({ beat, active, playing, loading, progress, flat, wide, register, onHover, onPlay, onLicense }: CardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const rgb = METALS[beat.metal].css

  const cover = beatCoverSrc(beat)

  useEffect(() => (canvasRef.current ? register(beat, canvasRef.current) : undefined), [beat, register])

  return (
    <li className="animate-world-in group relative" onPointerEnter={() => onHover(beat.slug)} onPointerLeave={() => onHover(null)}>
      <button
        type="button"
        onClick={onPlay}
        onFocus={() => onHover(beat.slug)}
        onBlur={() => onHover(null)}
        aria-label={`${playing ? 'Pause' : 'Play'} ${beat.title}`}
        className={cn(
          // The same frame as the EP cover: a thin gold line, then a black mat around the art.
          'relative block aspect-[4/5] w-full border bg-black p-1.5 transition-colors duration-500 md:p-2.5 focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#f0c681]',
          active ? 'border-[#f0c681]/80' : 'border-[#d8aa67]/40 group-hover:border-[#d8aa67]/80',
          wide && 'md:aspect-[3/2]'
        )}
      >
        <span className="relative block h-full w-full overflow-hidden bg-[#070605]">
          {/* A lit wall behind the piece and its glow on the floor. */}
          <span
            aria-hidden
            className={cn('absolute inset-0 transition-opacity duration-700 group-hover:opacity-100', active ? 'opacity-100' : 'opacity-60')}
            style={{
              background: `radial-gradient(ellipse 75% 60% at 50% 40%, rgba(${rgb}, 0.17), transparent 100%), radial-gradient(ellipse 42% 5% at 50% 89%, rgba(${rgb}, 0.32), transparent 100%)`,
            }}
          />
          {flat && !cover && (
            <span aria-hidden className="absolute left-1/4 top-[28%] aspect-square w-1/2 rounded-full" style={{ background: `radial-gradient(circle at 35% 25%, #fff6dc, rgb(${rgb}) 35%, #1a1006 95%)` }} />
          )}
          {cover ? (
            <img
              src={cover}
              alt=""
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
            />
          ) : (
            <canvas
              ref={canvasRef}
              data-slug={beat.slug}
              width={RENDER_SIZE * CROP}
              height={RENDER_SIZE * CROP}
              aria-hidden
              className={cn(
                'absolute inset-x-0 top-[8%] mx-auto aspect-square w-full transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105',
                // The fade stops a playing beat's glow from ending in a hard edge.
                wide && 'md:top-[4%] md:h-[84%] md:w-auto md:[mask-image:linear-gradient(90deg,transparent,#000_14%,#000_86%,transparent)]'
              )}
            />
          )}
          <span
            aria-hidden
            className={cn(
              'absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full border transition-all duration-500 md:bottom-4 md:right-4',
              active ? 'border-[#f0c681] bg-[#f0c681]' : 'border-[#d8aa67]/50 bg-black/60 group-hover:border-[#f0c681]'
            )}
          >
            <iconify-icon
              icon={loading ? 'svg-spinners:180-ring' : playing ? 'solar:pause-bold' : 'solar:play-bold'}
              width="16"
              height="16"
              style={{ color: active ? '#000' : '#f0dfc8' }}
            />
          </span>
          <span aria-hidden className="absolute inset-x-0 bottom-0 h-[3px] origin-left bg-[#f0c681]" style={{ transform: `scaleX(${active ? progress : 0})` }} />
        </span>
      </button>

      <div className="mt-3 flex flex-col gap-3">
        <div className="min-w-0 [container-type:inline-size]">
          <h3 className={cn('-ml-[0.15em] font-display uppercase leading-tight', active && '!text-[#f0c681]')} style={fitTitle(beat.title, '1.0625rem')}>
            {beat.title}
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[#c4b59c]">
            {beat.bpm} BPM, {beat.key}
          </p>
          <p className="mt-0.5 text-xs text-[#8f8371]">{beat.genre}</p>
        </div>
        <button
          type="button"
          onClick={onLicense}
          aria-label={`License ${beat.title}, from ${formatUsd(LICENSES.lease.price)}`}
          className="min-h-11 shrink-0 self-start rounded-full border border-[#d8aa67]/45 px-5 text-sm text-[#f0dfc8] transition-colors duration-500 hover:border-[#f0c681] hover:bg-[#f0c681] hover:text-black focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#f0c681]"
        >
          From {formatUsd(LICENSES.lease.price)}
        </button>
      </div>
    </li>
  )
}

/** `wide` gives one or two beats the full width instead of leaving empty columns. */
type Props = { beats: Beat[]; wide: boolean; player: BeatPlayer; onPlay: (beat: Beat) => void; onLicense: (beat: Beat) => void }

export function BeatGallery({ beats, wide, player, onPlay, onLicense }: Props) {
  const { register, hover, flat } = useGalleryRenderer(player)
  const { status, progress } = player

  return (
    <ul className={cn('grid grid-cols-2 gap-x-4 gap-y-9 md:gap-x-5 md:gap-y-10', !wide && 'md:grid-cols-3', beats.length > 3 && 'xl:grid-cols-4')}>
      {beats.map((beat) => {
        const active = beat.slug === player.beat.slug && status !== 'idle'
        return (
          <GalleryCard
            key={beat.slug}
            beat={beat}
            active={active}
            playing={active && (status === 'playing' || status === 'loading')}
            loading={active && status === 'loading'}
            progress={active ? progress : 0}
            flat={flat}
            wide={wide}
            register={register}
            onHover={hover}
            onPlay={() => onPlay(beat)}
            onLicense={() => onLicense(beat)}
          />
        )
      })}
    </ul>
  )
}
