import type { Metadata } from 'next'
import Link from 'next/link'
import { GoldDust } from '@/components/services/GoldDust'
import { BusinessOffers } from '@/components/services/BusinessOffers'
import { JourneyShowcase } from '@/components/services/Showcases'
import { WorldBuilder } from '@/components/services/WorldBuilder'
import { WorldHero } from '@/components/services/WorldHero'
import { Container } from '@/components/ui/Container'
import { CONTACT_BOOKING_HREF } from '@/lib/contact/offerings'
import { SONG_JOURNEYS } from '@/lib/services/worlds'
import { buildPageMetadata } from '@/lib/seo/metadata'
import { SEO_PAGES } from '@/lib/seo/pages'

export const metadata: Metadata = buildPageMetadata(SEO_PAGES.services)

export default function ServicesPage() {
  return (
    <div className="bg-black">
      <WorldHero />

      <section id="hear" className="relative py-16 md:py-16">
        <Container className="relative">
          <div className="mx-auto max-w-3xl">
            <h2 className="mb-4 text-center font-display text-3xl uppercase text-[#f3ede3] md:text-4xl">Hear the work first</h2>
            <p className="mx-auto mb-8 max-w-xl text-center text-base leading-relaxed text-[#d5c8b8]">
              JOZY. sent me a voice memo. This is what the same chorus became.
            </p>
            <JourneyShowcase journeys={SONG_JOURNEYS.slice(1, 2)} />
          </div>
        </Container>
      </section>

      <section id="worlds" className="relative scroll-mt-24 py-16 md:py-16">
        <GoldDust />
        <Container className="relative">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <h2 className="mb-4 font-display text-3xl uppercase tracking-normal text-[#f3ede3] md:text-4xl">Choose your world</h2>
            <p className="text-sm font-light leading-relaxed text-[#b8a890]">
              Start anywhere. Turn the wheel to see what I can make for you.
            </p>
          </div>
          <WorldBuilder />
        </Container>
      </section>

      <BusinessOffers />

      <section className="relative overflow-hidden py-16 text-center md:py-24">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <img
            src="/brand/overlays/world-hero.webp"
            alt=""
            className="h-full w-full rotate-180 object-cover opacity-70 mix-blend-screen md:object-fill"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black via-transparent to-background" />
        </div>
        <Container className="relative">
          <h2 className="mb-5 font-display text-3xl uppercase tracking-normal text-gold md:text-4xl">Built around you</h2>
          <p className="mx-auto mb-8 max-w-xl text-sm font-light leading-relaxed text-[#d5c8b8] md:text-base">
            No two worlds are the same. Tell me what you are making and we can shape the right build together on a call.
          </p>
          <Link href={CONTACT_BOOKING_HREF} className="btn-primary cta-sheen">
            Book a call
            <iconify-icon icon="solar:calendar-linear" width="18" height="18" />
          </Link>
        </Container>
      </section>
    </div>
  )
}
