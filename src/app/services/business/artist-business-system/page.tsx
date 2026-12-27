import type { Metadata } from 'next'
import Link from 'next/link'
import { Container } from '@/components/ui/Container'
import { Section } from '@/components/ui/Section'
import { BrandOverlay } from '@/components/ui/BrandOverlay'
import { ApplicationForm } from '@/components/artist-business/ApplicationForm'
import { InvestmentCard, StickyAuditBar } from '@/components/artist-business/OfferInteractives'
import { RevenueCalculatorFold } from '@/components/artist-business/RevenueCalculator'
import { Testimonials } from '@/components/artist-business/Testimonials'
import { buildPageMetadata } from '@/lib/seo/metadata'
import { SEO_PAGES } from '@/lib/seo/pages'
import {
  ARTISTS_APPLY_LABEL,
  ARTISTS_BOOKING_HREF,
  ARTISTS_COPY,
  ARTISTS_HERO_CTA_LABEL,
} from '@/lib/artists/page-content'

export const metadata: Metadata = buildPageMetadata(SEO_PAGES.systems)

const sectionBorder = 'py-14 md:py-20 border-t border-[#d8aa67]/15'
const h2 = 'text-2xl md:text-3xl font-display uppercase tracking-normal text-gold mb-5 max-w-4xl leading-[1.15]'
const bodyText = 'text-base text-[#d5c8b8] leading-[1.8] max-w-2xl'

function CtaButton({ label, variant = 'primary' }: { label: string; variant?: 'primary' | 'secondary' }) {
  return (
    <Link href={ARTISTS_BOOKING_HREF} className={variant === 'primary' ? 'btn-primary cta-sheen' : 'btn-secondary'}>
      {label}
      <iconify-icon icon="solar:arrow-right-linear" width="16" height="16" />
    </Link>
  )
}

export default function SystemsPage() {
  const c = ARTISTS_COPY

  return (
    <>
      {/* Hero */}
      <div id="abs-hero" className="relative overflow-hidden">
        <div aria-hidden className="abs-hero-glow pointer-events-none absolute inset-0" />
        <Container bordered className="relative pt-10 md:pt-16 pb-16 md:pb-24">
          <Section reveal>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#d8aa67]/30 bg-black/30 px-3 py-1.5 mb-8">
              <span className="h-1.5 w-1.5 rounded-full bg-[#d8aa67] animate-pulse" />
              <span className="text-[11px] uppercase tracking-widest text-[#f0dfc8]">{c.hero.eyebrow}</span>
            </div>
            <h1 className="page-hero-title mb-8 font-display uppercase tracking-normal text-gold max-w-5xl">
              {c.hero.title}
            </h1>
            <p className="max-w-2xl text-lg leading-[1.8] text-[#d5c8b8]">{c.hero.lede}</p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <CtaButton label={ARTISTS_HERO_CTA_LABEL} />
              <a href="#included" className="btn-secondary">
                See what you get
                <iconify-icon icon="solar:arrow-down-linear" width="16" height="16" />
              </a>
            </div>
          </Section>
        </Container>
      </div>

      {/* What I do */}
      <Container bordered className={sectionBorder}>
        <Section reveal>
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
            <div>
              <h2 className={h2}>{c.solution.title}</h2>
              <p className={bodyText}>{c.solution.body}</p>
            </div>
            <ul className="divide-y divide-[#d8aa67]/15 border-y border-[#d8aa67]/25">
              {c.solution.split.map((line) => (
                <li key={line} className="py-4 text-base text-[#f0dfc8]">
                  {line}
                </li>
              ))}
            </ul>
          </div>
        </Section>
      </Container>

      {/* Proof */}
      <div className="abs-section-indigo">
        <Container bordered className={sectionBorder}>
          <Section reveal>
            <h2 className={`${h2} mb-8`}>Artists I have worked with</h2>
            <Testimonials />
          </Section>
        </Container>
      </div>

      {/* What you get, and the price */}
      <div id="included" className="scroll-mt-20">
        <Container bordered className={sectionBorder}>
          <Section reveal>
            <h2 className={h2}>{c.investment.title}</h2>
            <p className={`${bodyText} mb-8`}>{c.investment.lead}</p>
            <InvestmentCard ctaLabel={ARTISTS_HERO_CTA_LABEL} />
            <RevenueCalculatorFold label="See what it could return with your own numbers" />
          </Section>
        </Container>
      </div>

      {/* How the build runs */}
      <div className="abs-section-indigo">
        <Container bordered className={sectionBorder}>
          <Section reveal>
            <h2 className={h2}>{c.implementation.title}</h2>
            <ol className="mt-8 divide-y divide-[#d8aa67]/15 border-y border-[#d8aa67]/25">
              {c.implementation.weeks.map((week) => (
                <li key={week.id} className="grid gap-1 py-5 md:grid-cols-[9rem_16rem_1fr] md:gap-6">
                  <span className="text-sm text-[#d8aa67]">{week.label}</span>
                  <span className="text-base font-medium text-[#f3ede3]">{week.title}</span>
                  <span className="text-base leading-relaxed text-[#cdbfa9]">{week.body}</span>
                </li>
              ))}
            </ol>
            <p className="mt-5 max-w-2xl text-sm text-zinc-500">{c.implementation.note}</p>
          </Section>
        </Container>
      </div>

      {/* Who it is for, then the application */}
      <div id="abs-closing" className="relative overflow-hidden">
        <BrandOverlay variant={3} opacity={0.25} />
        <Container bordered className={`relative z-10 ${sectionBorder}`}>
          <Section reveal>
            <div className="mx-auto max-w-3xl">
              <h2 className={h2}>{c.fit.title}</h2>
              <p className={bodyText}>{c.fit.body}</p>
              <p className="mb-10 mt-4 max-w-2xl text-base text-[#f3ede3]">{c.fit.notFor}</p>
              <div id="apply" className="scroll-mt-24">
              <div className="abs-panel abs-frame relative overflow-hidden p-6 md:p-10 text-left shadow-[0_0_80px_-20px_rgba(216,170,103,0.35)] backdrop-blur-md">
                <div className="mb-8 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
                  <div>
                    <h3 className="text-2xl font-display uppercase tracking-normal text-gold mb-3">{c.closing.heading}</h3>
                    <p className="text-sm text-zinc-400 leading-[1.8] max-w-lg">{c.closing.body}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {[1, 2, 3].map((slot) => (
                      <span key={slot} className="h-3 w-3 rotate-45 border border-[#d8aa67]/70 bg-[#d8aa67]/20" />
                    ))}
                    <span className="ml-1 text-[10px] uppercase tracking-widest text-[#f0dfc8]">{c.closing.capacity}</span>
                  </div>
                </div>
                <ApplicationForm ctaLabel={ARTISTS_APPLY_LABEL} />
              </div>
              </div>
              <p className="mt-10 text-xs leading-relaxed text-zinc-500">{c.closing.disclaimer}</p>
            </div>
          </Section>
        </Container>
      </div>

      <StickyAuditBar label="Apply" />
    </>
  )
}
