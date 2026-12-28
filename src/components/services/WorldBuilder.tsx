'use client'

import { useEffect, useRef, useState } from 'react'
import { TransformationStudio } from '@/components/mix-master/TransformationStudio'
import { FontShowcase, GalleryShowcase, JourneyShowcase } from '@/components/services/Showcases'
import { SiteShowcase } from '@/components/services/SiteShowcase'
import { WorldWheel } from '@/components/services/WorldWheel'
import { CONTACT_INQUIRY_EMAIL } from '@/lib/contact/offerings'
import { MASTERING_EXAMPLES, MIX_MASTER_EXAMPLES } from '@/lib/mix-master/page-content'
import { CLIENT_SITES, FONT_EXAMPLES, SONG_JOURNEYS, WORLDS, type World, type StepGroup, type WorldExample, type WorldId, type WorldOffer } from '@/lib/services/worlds'
import { cn } from '@/lib/utils'

function Examples({ offer }: { offer: WorldOffer }) {
  if (!offer.examples.length) return null

  const label = (ex: WorldExample) => (
    <span className="block p-4">
      <span className="block text-sm text-[#f0dfc8]">{ex.title}</span>
      {ex.caption && <span className="block text-xs text-zinc-500">{ex.caption}</span>}
    </span>
  )

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {offer.examples.map((ex) =>
        ex.kind === 'link' ? (
          <a key={ex.href} href={ex.href} target="_blank" rel="noopener noreferrer" className="border border-white/10 bg-black/60 hover:border-[#d8aa67]/50">
            {label(ex)}
          </a>
        ) : (
          <figure key={ex.src} className="border border-white/10 bg-black/60">
            {ex.kind === 'image' ? (
              <a href={ex.src} target="_blank" rel="noopener noreferrer">
                <img src={ex.src} alt={ex.title} className="aspect-[4/3] w-full object-cover" />
              </a>
            ) : (
              <audio controls preload="none" src={ex.src} className="w-full p-4 pb-0" />
            )}
            <figcaption>{label(ex)}</figcaption>
          </figure>
        )
      )}
    </div>
  )
}

const SHOWCASE_TITLES = {
  journey: 'From vocal idea to full production',
  mix: 'Hear the difference',
  master: 'Master: before and after',
  fonts: 'Fonts I have made',
  gallery: 'Identity work',
  sites: 'Artists I have built for',
}

function Showcase({ offer }: { offer: WorldOffer }) {
  switch (offer.showcase) {
    case 'journey':
      return <JourneyShowcase journeys={SONG_JOURNEYS} />
    case 'mix':
      return <TransformationStudio examples={MIX_MASTER_EXAMPLES} />
    case 'master':
      return <TransformationStudio examples={MASTERING_EXAMPLES} />
    case 'gallery':
      return <GalleryShowcase examples={offer.examples} />
    case 'sites':
      return <SiteShowcase sites={CLIENT_SITES} />
    case 'fonts':
      return <FontShowcase fonts={FONT_EXAMPLES} />
    default:
      return <Examples offer={offer} />
  }
}

/** The example area stays off the page until there is something real to show. */
function hasExamples(offer: WorldOffer) {
  if (offer.showcase === 'master') return MASTERING_EXAMPLES.length > 0
  return Boolean(offer.showcase) || offer.examples.length > 0
}

/** Compact rows on a phone, cards side by side on a wide screen. */
function Steps({ group, numbered = false }: { group: StepGroup; numbered?: boolean }) {
  return (
    <div className="mt-10">
      <p className="mb-4 text-center font-spaced text-[10px] uppercase tracking-[0.28em] text-[#d8c3a4]">{group.title}</p>
      <ol className={cn('grid grid-cols-1 gap-3', group.steps.length === 5 ? 'lg:grid-cols-5' : 'sm:grid-cols-2 lg:grid-cols-4')}>
        {group.steps.map((step, i) => (
          <li
            key={step.title}
            className="flex items-start gap-4 border border-[#d8aa67]/25 bg-black/70 p-5 lg:flex-col lg:items-center lg:gap-3 lg:text-center"
          >
            <iconify-icon icon={step.icon} width="26" height="26" className="shrink-0 text-[#f0c681]" />
            <span>
              <span className="block font-display text-base uppercase tracking-normal text-[#f0dfc8]">
                {numbered && <span className="mr-2 text-[#d8aa67]/65">{i + 1}</span>}
                {step.title}
              </span>
              <span className="mt-2 block text-sm font-light leading-relaxed text-zinc-300">{step.body}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}

function WorldPanel({ world }: { world: World }) {
  const [offerId, setOfferId] = useState(world.offers[0].id)
  const offer = world.offers.find((o) => o.id === offerId) ?? world.offers[0]
  const topic = world.offers.length > 1 ? `${world.name} · ${offer.name}` : world.name
  const subject = encodeURIComponent(`My world: ${topic}`)

  return (
    <div className="animate-world-in relative overflow-hidden rounded-lg border border-[#d8aa67]/20">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <img src={world.overlay} alt="" className="h-full w-full object-cover object-top opacity-20 mix-blend-screen" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/25 to-black/40" />
      </div>

      <div className="relative p-5 sm:p-8 md:p-12">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="mb-4 font-display text-3xl uppercase tracking-normal text-gold sm:text-4xl md:text-5xl">{world.name}</h2>
          <p className="text-sm font-light leading-relaxed text-[#d5c8b8] md:text-base">{world.line}</p>
        </div>

        {world.offers.length > 1 && (
          <div
            className={cn('mt-10 grid grid-cols-1 gap-3', world.offers.length > 2 ? 'sm:grid-cols-3' : 'sm:grid-cols-2')}
            role="tablist"
            aria-label={`${world.name} offers`}
          >
            {world.offers.map((o) => {
              const selected = o.id === offer.id
              return (
                <button
                  key={o.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setOfferId(o.id)}
                  className={cn(
                    'flex items-center justify-center gap-3 rounded-full border px-5 py-4 text-[11px] uppercase tracking-[0.2em] transition-all duration-300',
                    selected
                      ? 'border-[#f0c681] bg-[#d8aa67] font-bold text-black shadow-[0_0_32px_rgba(240,198,129,0.3)]'
                      : 'border-[#d8aa67]/30 bg-black/70 text-[#f0dfc8] hover:border-[#d8aa67]/70'
                  )}
                >
                  <iconify-icon icon={o.icon} width="18" height="18" />
                  {o.name}
                </button>
              )
            })}
          </div>
        )}

        <div key={offer.id} role={world.offers.length > 1 ? 'tabpanel' : undefined} className="animate-world-in mt-10">
          <p className="mx-auto max-w-2xl text-center text-lg font-light leading-relaxed text-[#f0dfc8] md:text-xl">{offer.line}</p>
          {offer.parts && <Steps group={offer.parts} />}
          <ul className="mt-6 flex flex-wrap justify-center gap-2">
            {offer.includes.map((item) => (
              <li key={item} className="border border-white/10 bg-black/60 px-4 py-2 text-xs font-light text-zinc-300">
                {item}
              </li>
            ))}
          </ul>

          {offer.flow && <Steps group={offer.flow} numbered />}

          {hasExamples(offer) && <div className="mt-10">
            <p className="mb-4 text-center font-spaced text-[10px] uppercase tracking-[0.28em] text-[#d8c3a4]">
              {offer.showcase ? SHOWCASE_TITLES[offer.showcase] : 'Examples'}
            </p>
            <Showcase offer={offer} />
            {offer.showcase && offer.showcase !== 'gallery' && offer.examples.length > 0 && <Examples offer={offer} />}
          </div>}

          <div className="mt-10 text-center">
            <a href={`mailto:${CONTACT_INQUIRY_EMAIL}?subject=${subject}`} className="btn-primary cta-sheen">
              Talk to me about {offer.name}
              <iconify-icon icon="solar:arrow-right-linear" width="18" height="18" />
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}

export function WorldBuilder() {
  const [active, setActive] = useState<WorldId | null>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const scrollNext = useRef(false)
  const world = WORLDS.find((w) => w.id === active)

  // Links such as /services#design open straight into that world.
  useEffect(() => {
    const fromHash = () => {
      const found = WORLDS.find((w) => `#${w.id}` === window.location.hash)
      if (!found) return
      scrollNext.current = true
      setActive(found.id)
    }
    fromHash()
    window.addEventListener('hashchange', fromHash)
    return () => window.removeEventListener('hashchange', fromHash)
  }, [])

  useEffect(() => {
    if (!scrollNext.current || !active) return
    scrollNext.current = false
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    panelRef.current?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' })
  }, [active])

  const pick = (id: WorldId) => {
    scrollNext.current = true
    setActive(id)
    window.history.replaceState(null, '', `#${id}`)
  }

  return (
    <div>
      <WorldWheel active={active} onPick={pick} />
      <p className="mt-6 text-center text-[10px] uppercase tracking-[0.28em] text-zinc-500" aria-live="polite">
        {world ? `${world.name} selected` : 'Select Sound, Design or Business'}
      </p>
      <div ref={panelRef} className="scroll-mt-28">
        {world && (
          <div className="mt-12">
            <WorldPanel key={world.id} world={world} />
          </div>
        )}
      </div>
    </div>
  )
}
