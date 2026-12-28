'use client'

import type { CSSProperties } from 'react'
import { Container } from '@/components/ui/Container'
import { Section } from '@/components/ui/Section'
import Link from 'next/link'
import { HeroNameBehind } from '@/components/home/HeroNameBehind'
import { StayCloseSection } from '@/components/home/StayCloseSection'
import { TheyMightBeMadSection } from '@/components/sound/TheyMightBeMadSection'
import { DrumBundleFeaturedSection } from '@/components/tools/DrumBundleFeaturedSection'
import { JourneyShowcase } from '@/components/services/Showcases'
import { getGarmentBySlug } from '@/lib/garments/catalog'
import { SONG_JOURNEYS } from '@/lib/services/worlds'
import { TWO_TALES_COVER } from '@/lib/sound/releases'

const WORK_LINES = [
  { href: '/services#sound', name: 'Sound', line: 'I produce, mix and master your record.' },
  { href: '/services#design', name: 'Design', line: 'I build your world: character, story, look, sound and entry.' },
  { href: '/services#offers', name: 'Business', line: 'I build your website, your automations, your lead magnets and full artist systems.' },
]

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
    image: '/tools/sample-packs-hero.webp',
    imageAlt: 'Sample packs',
  },
] as const

export default function HomePage() {
  return (
    <>
      <HeroNameBehind />

      {/* Hear it happen */}
      <Container bordered className="border-t border-[#d8aa67]/15 py-16 md:py-20">
        <div className="mx-auto max-w-3xl">
          <h2 className="mb-3 text-center font-display text-2xl uppercase text-[#f3ede3] md:text-3xl">Hear a song transform</h2>
          <p className="mx-auto mb-8 max-w-xl text-center text-base leading-relaxed text-[#d5c8b8]">
            It starts as a voice. Tap each stage to hear what I build around it.
          </p>
          <JourneyShowcase journeys={SONG_JOURNEYS.slice(0, 1)} />
        </div>
      </Container>

      <DrumBundleFeaturedSection />

      {/* Work with me */}
      <Section reveal>
        <Container bordered className="border-t border-[#d8aa67]/15 py-20 md:py-20">
          <h2 className="mb-10 font-display text-3xl uppercase text-[#f3ede3] md:text-4xl">Work with me</h2>
          <ul className="border-t border-[#d8aa67]/25">
            {WORK_LINES.map((item) => (
              <li key={item.name}>
                <Link
                  href={item.href}
                  className="group grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-1 border-b border-[#d8aa67]/25 py-6 md:grid-cols-[14rem_1fr_auto]"
                >
                  <span className="font-display text-xl uppercase text-gold transition-colors group-hover:text-[#f0c681] md:text-2xl">{item.name}</span>
                  <span className="col-start-1 text-base leading-relaxed text-[#d5c8b8] md:col-start-2">{item.line}</span>
                  <iconify-icon
                    icon="solar:arrow-right-linear"
                    width="20"
                    height="20"
                    className="col-start-2 row-span-2 row-start-1 text-[#d8aa67] transition-transform group-hover:translate-x-1 md:col-start-3 md:row-span-1"
                  />
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/contact/booking" className="btn-primary mt-10">
            Book a call
            <iconify-icon icon="solar:calendar-linear" width="18" height="18" />
          </Link>
        </Container>
      </Section>

      <TheyMightBeMadSection />

      <Section reveal>
        <Container bordered className="relative overflow-hidden border-t border-[#d8aa67]/15 px-0">
          <div aria-hidden className="pointer-events-none absolute inset-0">
            <img
              src="/brand/overlays/molten-gold-marble-frame.webp"
              alt=""
              className="h-full w-full object-fill opacity-80 mix-blend-screen"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-background via-transparent to-background" />
          </div>
          <div className="relative flex flex-col items-center px-4 py-16 text-center sm:px-8 sm:py-20 md:py-20">

            <div className="relative z-10 flex w-full flex-col items-center">
              <p
                className="text-shine-in max-w-full font-display text-2xl font-normal uppercase leading-[1.15] tracking-[0.08em] text-[#ece3d7] gradient-text-gold sm:text-3xl sm:tracking-[0.18em] md:text-4xl md:tracking-[0.22em]"
                style={{ '--shine-delay': '0.25s' } as CSSProperties}
              >
                Transforming
              </p>
              <div className="mt-8 flex w-full max-w-3xl items-center gap-3 sm:gap-4">
                <span className="h-px min-w-4 flex-1 bg-gradient-to-r from-transparent to-[#d8aa67]/40" />
                <p className="min-w-0 text-center text-xs uppercase leading-relaxed tracking-[0.14em] text-[#d5c8b8] sm:shrink-0 sm:tracking-[0.32em]">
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
        <Container bordered className="rule-draw relative border-t border-[#d8aa67]/15 py-16">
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
                  <h3 className="mb-3 text-3xl font-display font-normal uppercase tracking-normal text-[#ECE3D7] transition-all duration-500 group-hover:tracking-wider md:text-3xl">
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

      {/* Short story */}
      <Section reveal>
        <Container bordered className="border-t border-[#d8aa67]/15 py-20 md:py-20">
          <div className="grid items-center gap-10 md:grid-cols-[0.8fr_1.2fr] md:gap-16">
            <div className="aspect-[4/5] overflow-hidden border border-[#d8aa67]/25 bg-black">
              <img src="/home/hero.webp" alt="Portrait of Isiata" loading="lazy" className="h-full w-full object-cover object-[50%_60%]" />
            </div>
            <div>
              <h2 className="mb-6 font-display text-3xl uppercase text-[#f3ede3] md:text-4xl">My story</h2>
              <div className="max-w-xl space-y-5 text-lg leading-relaxed text-[#d5c8b8]">
                <p>I was taught what reality was supposed to be. I refused to believe the surface was the whole story.</p>
                <p>So I went looking. Through music, consciousness, technology, and the unseen, I discovered a world far larger than I had imagined.</p>
              </div>
              <Link href="/about" className="btn-secondary mt-8">
                Read the story
                <iconify-icon icon="solar:arrow-right-linear" width="16" height="16" />
              </Link>
            </div>
          </div>
        </Container>
      </Section>

      <StayCloseSection />
    </>
  )
}
