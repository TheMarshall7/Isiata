import type { CSSProperties } from 'react'
import Link from 'next/link'
import { Container } from '@/components/ui/Container'
import { Section } from '@/components/ui/Section'
import { PageTitle } from '@/components/ui/PageTitle'
import { CONTACT_BOOKING_HREF, CONTACT_INQUIRY_HREF } from '@/lib/contact/offerings'

export default function ContactPage() {
  return (
    <>
      <Container bordered className="flex min-h-[100svh] flex-col justify-center pt-24 pb-12 md:pt-28 md:pb-16">
        <Section reveal className="w-full">
          <div className="hero-pair">
            <div className="min-w-0">
              <div data-reveal style={{ '--d': 0 } as CSSProperties}>
                <PageTitle
                  text="Contact"
                  className="page-hero-title mb-8 font-display uppercase tracking-normal text-gold"
                  speed={120}
                />
              </div>

              <div data-reveal style={{ '--d': 2 } as CSSProperties} className="max-w-2xl space-y-5 text-lg leading-relaxed text-gold md:text-xl">
                <p>Send me a message, or pick a time to talk.</p>
                <p className="text-[#d5c8b8]">
                  Not sure what you need yet? See{' '}
                  <Link href="/services" className="text-[#f0c681] underline underline-offset-4 hover:text-white">
                    how I work with artists
                  </Link>
                  .
                </p>
              </div>

              <div data-reveal style={{ '--d': 3 } as CSSProperties} className="mt-8 flex flex-wrap gap-4 md:mt-10">
                <Link href={CONTACT_BOOKING_HREF} className="btn-primary">
                  Book a call
                  <iconify-icon icon="solar:calendar-linear" width="16" height="16" />
                </Link>
                <a href={CONTACT_INQUIRY_HREF} className="btn-secondary">
                  Send an email
                  <iconify-icon icon="solar:letter-linear" width="16" height="16" />
                </a>
              </div>
            </div>

            <div
              style={{ '--d': 1 } as CSSProperties}
              className="reveal-media relative mx-auto flex aspect-[3/4] w-full max-h-[min(68svh,38rem)] max-w-[min(100%,28rem)] items-center justify-center overflow-hidden border border-[#d8aa67]/25 bg-black p-10 sm:p-14 lg:mx-0 lg:ml-auto"
            >
              <div aria-hidden className="pointer-events-none absolute inset-0">
                <img
                  src="/brand/overlays/overlay-6.webp"
                  alt=""
                  className="reveal-media-img h-full w-full object-cover object-center opacity-90 mix-blend-screen"
                />
              </div>
              <img
                src="/brand/isiata-logo-contact.webp"
                alt="ISIATA"
                className="relative z-10 h-auto w-full max-w-[200px] object-contain sm:max-w-[260px]"
              />
            </div>
          </div>
        </Section>
      </Container>

    </>
  )
}
