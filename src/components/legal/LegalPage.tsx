import type { ReactNode } from 'react'
import { Container } from '@/components/ui/Container'

export type LegalSection = { title: string; body: ReactNode[] }

/** Shared layout for Terms and Privacy. A string or element is a paragraph. */
export function LegalPage({ title, updated, intro, sections }: { title: string; updated: string; intro: string; sections: LegalSection[] }) {
  return (
    <Container bordered className="pb-20 pt-32 md:pt-36">
      <h1 className="mb-4 font-display text-3xl uppercase text-gold md:text-5xl">{title}</h1>
      <p className="mb-10 text-sm text-zinc-500">Last updated {updated}</p>
      <div className="max-w-2xl space-y-10 text-base leading-relaxed text-[#cdbfa9]">
        <p>{intro}</p>
        {sections.map((section) => (
          <section key={section.title}>
            <h2 className="mb-3 text-lg font-semibold text-gold">{section.title}</h2>
            <div className="space-y-3">
              {section.body.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>
          </section>
        ))}
      </div>
    </Container>
  )
}

export const legalLink = 'text-[#f0c681] underline underline-offset-4 hover:text-white'
