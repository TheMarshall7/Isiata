'use client'

import { useEffect, useRef, useState } from 'react'
import { Container } from '@/components/ui/Container'
import { LICENSES, LICENSE_IDS, formatUsd, isLicenseOffered, licenseIncludes, type Beat, type LicenseId } from '@/lib/beats/beats'
import { cn } from '@/lib/utils'
import { BeatBackdrop } from './BeatBackdrop'
import { BeatCollection } from './BeatCollection'
import { BeatNeighbour, BeatSculpture } from './BeatSculpture'
import { BeatStars } from './BeatStars'
import { LicenseDialog } from './LicenseDialog'
import { fitTitle } from './fit-title'
import { METALS } from './sculpture-gl'
import { useBeatPlayer } from './useBeatPlayer'
import { useSwipe } from './useSwipe'

const GOLD_BUTTON =
  'cta-sheen inline-flex min-h-12 items-center justify-center rounded-full bg-[linear-gradient(100deg,#c8924b,#f3d9a4_48%,#d8aa67)] px-7 text-sm font-bold text-[#1a1006] transition-[filter] duration-500 hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f0c681]'

/** The hero takes on the colors of the beat on show. globals.css fades between them. */
function stageColors({ palette, metal }: Beat) {
  const gold = '240, 198, 129'
  const [a, b, c] = palette?.specks ?? [gold, gold, gold]
  return {
    '--stage-base': `rgb(${palette?.base ?? '0, 0, 0'})`,
    '--stage-glow': `rgba(${palette?.glow ?? METALS[metal].css}, ${palette ? 0.22 : 0.13})`,
    '--stage-accent': `rgb(${palette?.ring ?? gold})`,
    '--dust-a': `rgb(${a})`,
    '--dust-b': `rgb(${b})`,
    '--dust-c': `rgb(${c})`,
  } as React.CSSProperties
}

type Props = { beats: Beat[]; onSale: Record<string, LicenseId[]> }

export function BeatsExperience({ beats, onSale }: Props) {
  const player = useBeatPlayer(beats)
  const { beat, index, status, progress, select, toggle } = player
  const [license, setLicense] = useState<LicenseId>('lease')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [stageVisible, setStageVisible] = useState(true)
  const stageRef = useRef<HTMLElement>(null)
  /** The beat that arrived by sliding in. It skips the fade that other changes get. */
  const [slidTo, setSlidTo] = useState<string | null>(null)

  // Links like /beats?beat=night-drive open on that beat.
  useEffect(() => {
    const i = beats.findIndex((b) => b.slug === new URLSearchParams(window.location.search).get('beat'))
    if (i > 0) select(i, false)
  }, [beats, select])

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setStageVisible(entry.isIntersecting), { threshold: 0.25 })
    observer.observe(stageRef.current!)
    return () => observer.disconnect()
  }, [])

  const playing = status === 'playing' || status === 'loading'
  const neighbour = (by: number) => beats[(index + by + beats.length) % beats.length]
  const step = (by: number) => select(index + by, playing)
  const swipe = useSwipe((by) => {
    setSlidTo(neighbour(by).slug)
    step(by)
  }, beats.length > 1)
  const slid = slidTo === beat.slug
  const openLicense = (id: LicenseId) => {
    setLicense(id)
    setDialogOpen(true)
  }
  const showBar = !stageVisible && status !== 'idle'

  return (
    <>
      <section ref={stageRef} {...swipe.handlers} aria-label="Now showing" style={stageColors(beat)} className="beat-stage relative [touch-action:pan-y_pinch-zoom] flex min-h-[100svh] flex-col overflow-hidden bg-black pb-5 pt-[5.25rem] md:pt-[5.5rem]">
        <BeatBackdrop player={player} active={stageVisible} />
        <BeatStars player={player} active={stageVisible} />

        <div className="relative flex flex-1 flex-col items-center justify-center px-5 text-center">
          <h1 className="text-sm text-[#d8c3a4]">Beats by ISIATA</h1>

          <div className="mt-2 flex w-full max-w-5xl items-center justify-between gap-4">
            {[-1, 1].map((by) => (
              <button
                key={by}
                type="button"
                onClick={() => step(by)}
                aria-label={`${by < 0 ? 'Previous' : 'Next'} beat: ${neighbour(by).title}`}
                className={cn(
                  'group hidden w-44 items-center gap-4 text-[#c4b59c] transition-colors duration-500 hover:text-[#f7dfae] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-8 focus-visible:outline-[#f0c681] lg:flex',
                  by > 0 && 'order-3 flex-row-reverse',
                  // With two beats, both arrows would name the same one.
                  beats.length < (by < 0 ? 3 : 2) && 'lg:invisible'
                )}
              >
                <iconify-icon icon={by < 0 ? 'solar:arrow-left-linear' : 'solar:arrow-right-linear'} width="26" height="26" />
                <span className={cn('font-display text-base uppercase leading-tight', by < 0 ? 'text-left' : 'text-right')}>
                  {neighbour(by).title}
                </span>
              </button>
            ))}
            <div data-swipe-track className="relative order-2 mx-auto w-[min(84vw,46svh,500px)] min-w-[230px]">
              <BeatSculpture player={player} arrived={slid} />
              {beats.length > 1 && ([-1, 1] as const).map((side) => <BeatNeighbour key={side} side={side} beat={neighbour(side)} />)}
            </div>
          </div>

          <div data-swipe-fade className="mt-3 w-full">
            <div key={beat.slug} className={cn('w-full [container-type:inline-size]', !slid && 'animate-world-in')} aria-live="polite">
              <h2 className="gradient-text-gold mx-auto max-w-5xl font-display uppercase leading-[1] [overflow-wrap:anywhere]"
                style={fitTitle(beat.title, 'clamp(1.75rem, min(5vw, 7.5svh), 3.75rem)')}
              >
                {beat.title}
              </h2>
              <p className="mt-2 text-sm text-[#b8a890] md:text-base">
                {beat.bpm} BPM, {beat.key}
              </p>
              <p className="mt-1 text-xs text-[#8f8371]">{beat.genre}</p>
            </div>
          </div>

          <div className="mt-4 flex items-center gap-3">
            {beats.length > 1 && (
              <button type="button" onClick={(e) => swipe.slide(e.currentTarget, -1)} aria-label="Previous beat" className="flex h-14 w-14 items-center justify-center text-[#d8c3a4] lg:hidden">
                <iconify-icon icon="solar:arrow-left-linear" width="26" height="26" />
              </button>
            )}
            <button type="button" onClick={() => openLicense('lease')} className="stage-glass cta-sheen inline-flex min-h-12 items-center justify-center rounded-full px-7 text-sm font-bold">
              License from {formatUsd(LICENSES.lease.price)}
            </button>
            {beats.length > 1 && (
              <button type="button" onClick={(e) => swipe.slide(e.currentTarget, 1)} aria-label="Next beat" className="flex h-14 w-14 items-center justify-center text-[#d8c3a4] lg:hidden">
                <iconify-icon icon="solar:arrow-right-linear" width="26" height="26" />
              </button>
            )}
          </div>

          {beats.length > 1 && (
            <div aria-hidden className="mt-2 flex gap-2 lg:hidden">
              {beats.map((b, i) => (
                <span
                  key={b.slug}
                  className={cn('h-1.5 rounded-full bg-[var(--stage-accent)] transition-all duration-300', i === index ? 'w-5' : 'w-1.5 opacity-35')}
                />
              ))}
            </div>
          )}

          {status === 'error' && (
            <p role="alert" className="mt-4 text-sm text-[#f0a35e]">
              This preview did not load. Check your connection and press play again.
            </p>
          )}
          {beat.sample && (
            <p className="mt-3 text-xs text-[#c4b59c]">Placeholder beat. Only shows on your computer, never on the live site.</p>
          )}
        </div>
      </section>

      <BeatCollection
        player={player}
        onLicense={(i) => {
          if (i !== index) select(i, false)
          openLicense('lease')
        }}
      />

      <section className="relative overflow-hidden bg-black pb-20 pt-4 md:pb-20">
        <Container>
          <div className="mb-8 max-w-2xl md:mb-10">
            <h2 className="font-display text-2xl uppercase text-[#f3ede3] md:text-3xl">Choose your license</h2>
            <p className="mt-4 text-base leading-relaxed text-[#b8a890]">Every beat is priced the same. Pick how far you want to take it.</p>
            <p className="mt-4 border-l-2 border-[#d8aa67] pl-4 text-base leading-relaxed text-[#f0dfc8]">
              On every license, I keep 50% of the songwriting and publishing.
            </p>
          </div>

          <div className="grid gap-px border border-[#d8aa67]/20 bg-[#d8aa67]/20 lg:grid-cols-[1fr_1fr_1.35fr]">
            {LICENSE_IDS.map((id) => {
              const option = LICENSES[id]
              const exclusive = id === 'exclusive'
              const offered = isLicenseOffered(beat, id)
              return (
                <div key={id} className="relative isolate flex flex-col overflow-hidden bg-[#060505] p-6 md:p-8">
                  {exclusive && (
                    <div aria-hidden className="absolute inset-0 -z-10">
                      <img src="/brand/overlays/world-sound.webp" alt="" className="liquid-flow h-full w-full object-cover brightness-150" />
                      <div className="absolute inset-0 bg-[linear-gradient(100deg,rgba(6,5,5,0.9)_25%,rgba(6,5,5,0.1)_95%)]" />
                    </div>
                  )}
                  <h3 className="text-xl text-[#f3ede3]">{option.name}</h3>
                  <p className={cn('mt-4 font-display tabular-nums leading-none !text-[#f0c681]', exclusive ? 'text-3xl md:text-4xl' : 'text-3xl')}>
                    {formatUsd(option.price)}
                  </p>
                  <p className="mt-3 text-sm text-[#f0dfc8]">+ 50% songwriting and publishing to ISIATA</p>
                  <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#cdbfa9]">{option.summary}</p>
                  <ul className="mb-7 mt-5 space-y-2.5 text-sm text-[#cdbfa9]">
                    {licenseIncludes(beat, id).map((line) => (
                      <li key={line} className="flex items-center gap-3">
                        <span aria-hidden className="h-1.5 w-1.5 shrink-0 rotate-45 bg-[#d8aa67]" />
                        {line}
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    disabled={!offered}
                    onClick={() => openLicense(id)}
                    className={cn(
                      'mt-auto self-start text-left disabled:pointer-events-none disabled:opacity-60',
                      exclusive
                        ? GOLD_BUTTON
                        : 'min-h-12 rounded-full border border-[#d8aa67]/55 px-7 text-sm text-[#f0dfc8] transition-colors duration-500 hover:border-[#f0c681] hover:bg-[#f0c681] hover:text-black focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#f0c681]'
                    )}
                  >
                    {!offered ? `Not available for ${beat.title}` : exclusive ? `Take ${beat.title} exclusively` : `Choose ${option.name.toLowerCase()}`}
                  </button>
                </div>
              )
            })}
          </div>
        </Container>
      </section>

      {/* Follows you down the page once something has played. */}
      <div
        inert={showBar ? undefined : ('' as unknown as boolean)}
        className={cn(
          'fixed inset-x-0 bottom-0 z-40 border-t border-[#d8aa67]/30 bg-[#080706]/90 backdrop-blur-xl transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]',
          showBar ? 'translate-y-0' : 'translate-y-full'
        )}
      >
        <div aria-hidden className="absolute inset-x-0 top-[-1px] h-[2px] origin-left bg-[#f0c681]" style={{ transform: `scaleX(${progress})` }} />
        <Container className="flex items-center gap-4 py-3">
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? `Pause ${beat.title}` : `Play ${beat.title}`}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#f0c681] text-black"
          >
            <iconify-icon icon={playing ? 'solar:pause-bold' : 'solar:play-bold'} width="18" height="18" style={{ color: '#000' }} />
          </button>
          <div className="min-w-0 flex-1 [container-type:inline-size]">
            <p className="-ml-[0.15em] truncate font-display uppercase text-[#f3ede3]" style={fitTitle(beat.title, '1.125rem')}>
              {beat.title}
            </p>
            <p className="truncate text-sm text-[#c4b59c]">
              {beat.bpm} BPM, {beat.key}
            </p>
          </div>
          <button type="button" onClick={() => openLicense('lease')} className={cn(GOLD_BUTTON, 'shrink-0')}>
            License
          </button>
        </Container>
      </div>

      {dialogOpen && (
        <LicenseDialog
          beat={beat}
          license={license}
          onLicense={setLicense}
          onSale={onSale[beat.slug] ?? []}
          onClose={() => setDialogOpen(false)}
        />
      )}
    </>
  )
}
