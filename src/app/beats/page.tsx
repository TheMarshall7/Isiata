import type { Metadata } from 'next'
import { BeatsExperience } from '@/components/beats/BeatsExperience'
import { EmailCapture } from '@/components/forms/EmailCapture'
import { BEATS } from '@/lib/beats/beats'
import { getLicensesOnSale } from '@/lib/beats/orders'
import { buildPageMetadata } from '@/lib/seo/metadata'
import { SEO_PAGES } from '@/lib/seo/pages'

export const metadata: Metadata = buildPageMetadata(SEO_PAGES.beats)

export default function BeatsPage() {
  const beats = BEATS.filter((beat) => !beat.sold)

  if (!beats.length) {
    return (
      <section className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden bg-black px-6 py-32 text-center">
        <img
          aria-hidden
          src="/brand/overlays/world-hero.webp"
          alt=""
          className="liquid-flow pointer-events-none absolute inset-0 h-full w-full object-cover opacity-80"
        />
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.8),transparent_75%)]" />
        <div className="relative flex w-full max-w-3xl flex-col items-center">
          <h1 className="gradient-text-gold font-display text-3xl uppercase leading-tight md:text-5xl">Beats by ISIATA</h1>
          <p className="mb-10 mt-6 max-w-md text-lg leading-relaxed text-[#d5c8b8]">
            The first collection is on its way. Leave your email to hear it before anyone else.
          </p>
          <EmailCapture source="beats" placeholder="EMAIL" buttonLabel="Enter" className="w-full max-w-md items-center" />
        </div>
      </section>
    )
  }

  const onSale = Object.fromEntries(beats.map((beat) => [beat.slug, getLicensesOnSale(beat)]))
  return <BeatsExperience beats={beats} onSale={onSale} />
}
