import type { Metadata } from 'next'
import { GoldDust } from '@/components/services/GoldDust'
import { WorldBuilder } from '@/components/services/WorldBuilder'
import { WorldHero } from '@/components/services/WorldHero'
import { Container } from '@/components/ui/Container'
import { CONTACT_INQUIRY_EMAIL } from '@/lib/contact/offerings'
import { buildPageMetadata } from '@/lib/seo/metadata'
import { SEO_PAGES } from '@/lib/seo/pages'

export const metadata: Metadata = buildPageMetadata(SEO_PAGES.services)

const CALL_HREF = `mailto:${CONTACT_INQUIRY_EMAIL}?subject=${encodeURIComponent('Build my artist world: book a call')}`

export default function ServicesPage() {
  return (
    <div className="bg-black">
      <WorldHero />

      <section id="worlds" className="relative scroll-mt-24 py-16 md:py-24">
        <GoldDust />
        <Container className="relative">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <h2 className="mb-4 font-display text-3xl uppercase tracking-normal text-[#f3ede3] md:text-5xl">Choose your world</h2>
            <p className="text-sm font-light leading-relaxed text-[#b8a890]">
              Start anywhere. Turn the wheel to see what we can make for you.
            </p>
          </div>
          <WorldBuilder />
        </Container>
      </section>

      <section className="relative overflow-hidden py-24 text-center md:py-36">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <img
            src="/brand/overlays/world-hero.webp"
            alt=""
            className="h-full w-full rotate-180 object-cover opacity-70 mix-blend-screen md:object-fill"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black via-transparent to-background" />
        </div>
        <Container className="relative">
          <h2 className="mb-5 font-display text-3xl uppercase tracking-normal text-gold md:text-5xl">Built around you</h2>
          <p className="mx-auto mb-8 max-w-xl text-sm font-light leading-relaxed text-[#d5c8b8] md:text-base">
            No two worlds are the same. Tell us what you are making and we will shape the right build together on a call.
          </p>
          <a href={CALL_HREF} className="btn-primary cta-sheen">
            Book a call
            <iconify-icon icon="solar:calendar-linear" width="18" height="18" />
          </a>
        </Container>
      </section>
    </div>
  )
}
