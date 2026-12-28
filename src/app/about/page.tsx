import { Metadata } from 'next'
import Link from 'next/link'
import { StayCloseSection } from '@/components/home/StayCloseSection'
import { Container } from '@/components/ui/Container'
import { Section } from '@/components/ui/Section'
import { SITE_CONFIG } from '@/lib/constants'
import { buildPageMetadata } from '@/lib/seo/metadata'
import { SEO_PAGES } from '@/lib/seo/pages'

export const metadata: Metadata = buildPageMetadata(SEO_PAGES.about)

const NEXT = [
  { href: '/sound', label: 'Listen', line: 'Singles and the THEY MIGHT BE MAD EP.' },
  { href: '/objects', label: 'Garments', line: 'Every piece I have released so far.' },
  { href: '/services', label: 'Work with me', line: 'Sound, design and business for artists.' },
  { href: '/contact', label: 'Contact', line: 'Send me a message or book a call.' },
]

export default function AboutPage() {
  return (
    <>
      <Container bordered className="pb-20 pt-32 md:pb-20 md:pt-40">
        <div className="grid items-start gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div className="aspect-[4/5] overflow-hidden border border-[#d8aa67]/25 bg-black">
            <img src="/home/hero.webp" alt="Portrait of Isiata" className="h-full w-full object-cover object-[50%_60%]" />
          </div>
          <div>
            <h1 className="mb-8 font-display text-3xl uppercase text-gold md:text-5xl">Story</h1>
            <div className="max-w-2xl space-y-7 text-lg leading-[1.75] text-gold/90 sm:text-xl">
              <p>{SITE_CONFIG.intro}</p>
              <p>I was taught what reality was supposed to be. I refused to believe the surface was the whole story.</p>
              <p>
                So I went looking. Through music, consciousness, technology, and the unseen, I discovered a world far
                larger than I had imagined.
              </p>
              <p>
                But the deeper I go, the more I confront a contradiction: the danger of being controlled by the very
                forces I set out to escape.
              </p>
              <p>
                I&apos;m not trying to become all-knowing. I&apos;m trying to become more conscious. To turn what I
                discover into art, build things that expand what&apos;s possible, and help others question what
                they&apos;ve been taught to believe.
              </p>
              <p className="text-[#f0c681]">Create and transform.</p>
            </div>
          </div>
        </div>
      </Container>

      <Container bordered className="border-t border-[#d8aa67]/15 py-16 md:py-20">
        <Section reveal>
          <ul className="grid gap-px border border-[#d8aa67]/20 bg-[#d8aa67]/20 sm:grid-cols-2">
            {NEXT.map((item) => (
              <li key={item.href} className="bg-background">
                <Link href={item.href} className="group block h-full p-7 transition-colors hover:bg-[#d8aa67]/[0.06]">
                  <span className="mb-2 block font-display text-xl uppercase text-gold group-hover:text-[#f0c681]">{item.label}</span>
                  <span className="block text-base text-[#d5c8b8]">{item.line}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      </Container>

      <StayCloseSection source="about" />
    </>
  )
}
