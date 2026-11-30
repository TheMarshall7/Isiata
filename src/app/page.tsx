'use client'

import type { CSSProperties } from 'react'
import { Container } from '@/components/ui/Container'
import { Section } from '@/components/ui/Section'
import { HeroNameBehind } from '@/components/home/HeroNameBehind'
import { StayCloseSection } from '@/components/home/StayCloseSection'
import { TheyMightBeMadSection } from '@/components/sound/TheyMightBeMadSection'
import { DrumBundleFeaturedSection } from '@/components/tools/DrumBundleFeaturedSection'
import { getGarmentBySlug } from '@/lib/garments/catalog'
import { TWO_TALES_COVER } from '@/lib/sound/releases'

const FEATURED_CARDS = [
  {
    href: '/sound',
    title: 'Music',
    desc: 'Sound that innovates and pushes the genre.',
    image: TWO_TALES_COVER,
    imageAlt: 'Two Tales',
  },
  {
    href: '/objects',
    title: 'Garments',
    desc: 'Wear a piece of the story.',
    image: getGarmentBySlug('they-might-be-mad-champion-jacket')!.image,
    imageAlt: 'They Might Be Mad Champion Jacket',
  },
  {
    href: '/tools',
    title: 'Tools',
    desc: 'Artifacts to guide and assist.',
    image: '/tools/sample-packs-hero.png',
    imageAlt: 'Sample packs',
  },
] as const

export default function HomePage() {
  return (
    <>
      <HeroNameBehind />

      <DrumBundleFeaturedSection />

      <TheyMightBeMadSection />

      <Section reveal>
        <Container bordered className="relative overflow-hidden border-t border-[#d8aa67]/15 px-0">
          <div aria-hidden className="pointer-events-none absolute inset-0">
            <img
              src="/brand/overlays/molten-gold-marble-frame.png"
              alt=""
              className="h-full w-full object-fill opacity-80 mix-blend-screen"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background" />
          </div>
          <div className="relative flex flex-col items-center px-4 py-16 text-center sm:px-8 sm:py-20 md:py-28">

            <div className="relative z-10 flex w-full flex-col items-center">
              <p
                className="text-shine-in max-w-full font-display text-2xl font-normal uppercase leading-[1.15] tracking-[0.08em] text-[#ece3d7] gradient-text-gold sm:text-4xl sm:tracking-[0.18em] md:text-5xl md:tracking-[0.22em]"
                style={{ '--shine-delay': '0.25s' } as CSSProperties}
              >
                Transforming
              </p>
              <div className="mt-8 flex w-full max-w-3xl items-center gap-3 sm:gap-4">
                <span className="h-px min-w-4 flex-1 bg-gradient-to-r from-transparent to-[#d8aa67]/40" />
                <p className="min-w-0 text-center text-[10px] uppercase leading-relaxed tracking-[0.14em] text-[#9a8b74] sm:shrink-0 sm:tracking-[0.32em]">
                  <span
                    className="text-shine-in"
                    style={{ '--shine-delay': '1.05s' } as CSSProperties}
                  >
                    The unseen into experiences you can feel
                  </span>
                </p>
                <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#d8aa67]/40" />
              </div>
            </div>
          </div>
        </Container>
      </Section>

      {/* Featured Items */}
      <Section reveal>
        <Container bordered className="rule-draw relative border-t border-[#d8aa67]/15 py-24">
          <div className="relative z-10 grid grid-cols-1 gap-8 lg:grid-cols-3">
            {FEATURED_CARDS.map((card) => (
              <a
                key={card.href}
                href={card.href}
                className="group flashlight-card hover-glow hover-depth relative flex aspect-[4/5] flex-col overflow-hidden border border-[#d8aa67]/20 bg-transparent"
                onMouseMove={(e) => {
                  const el = e.currentTarget
                  const rect = el.getBoundingClientRect()
                  el.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`)
                  el.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`)
                }}
              >
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 opacity-[0.07] mix-blend-screen"
                  style={{
                    backgroundImage:
                      "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='a'%3E%3CfeTurbulence baseFrequency='.75' stitchTiles='stitch' type='fractalNoise'/%3E%3CfeColorMatrix type='matrix' values='0 0 0 0 0.85 0 0 0 0 0.68 0 0 0 0 0.38 0 0 0 0.55 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23a)'/%3E%3C/svg%3E\")",
                  }}
                />

                <div className="absolute inset-0 bg-gradient-to-br from-[rgba(216,170,103,0.06)] via-transparent to-transparent opacity-0 transition-opacity duration-700 group-hover:opacity-100" />

                <div className="hover-zoom relative flex-[1] min-h-0 flex items-center justify-center p-3 md:p-4">
                  <img
                    src={card.image}
                    alt={card.imageAlt}
                    className="w-full h-full max-w-full max-h-full object-contain"
                  />
                </div>

                <div className="relative z-10 shrink-0 text-center px-6 pb-6 md:pb-8 pt-2">
                  <h3 className="mb-3 text-3xl font-display font-normal uppercase tracking-normal text-[#ECE3D7] transition-all duration-500 group-hover:tracking-wider md:text-4xl">
                    {card.title}
                  </h3>
                  <p className="text-base text-zinc-400 group-hover:text-zinc-300 transition-colors duration-500">
                    {card.desc}
                  </p>
                </div>

                <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              </a>
            ))}
          </div>
        </Container>
      </Section>

      <StayCloseSection />
    </>
  )
}
