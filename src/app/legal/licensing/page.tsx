import { Metadata } from 'next'
import { BeatLicenseTerms } from '@/components/beats/BeatLicenseTerms'
import { Container } from '@/components/ui/Container'
import { Section } from '@/components/ui/Section'
import { buildPageMetadata } from '@/lib/seo/metadata'
import { SEO_PAGES } from '@/lib/seo/pages'

export const metadata: Metadata = buildPageMetadata(SEO_PAGES.legalLicensing)

export default function LicensingPage() {
  return (
    <Container bordered className="pt-32 pb-20">
      <Section reveal>
        <h1 className="text-4xl md:text-5xl font-display uppercase tracking-normal text-gold mb-12">
          Licensing
        </h1>
        <div className="max-w-2xl space-y-8 text-zinc-400 leading-relaxed">
          <div>
            <h2 className="text-lg font-semibold text-gold mb-3">Sound & Sample Packs</h2>
            <p>All drum and percussion samples are royalty-free for use in commercial and non-commercial productions. Melody layers are royalty-free for up to 1,000,000 streams or until a major placement is secured.</p>
            <p className="mt-3">Sounds may not be resold, redistributed, or repackaged as standalone sample packs or libraries.</p>
          </div>
          <div id="beats" className="scroll-mt-32">
            <h2 className="text-lg font-semibold text-gold mb-3">Beats</h2>
            <BeatLicenseTerms />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gold mb-3">Digital Products & Tools</h2>
            <p>Digital tools and plugins are licensed per-user. One purchase grants a single-user license for personal and commercial use across unlimited projects.</p>
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gold mb-3">Content & Media</h2>
            <p>All visual, written, and audio content on this site is the property of ISIATA unless otherwise noted. Unauthorized reproduction or distribution is prohibited.</p>
          </div>
          <p className="text-xs text-zinc-600 pt-8 border-t border-[#d8aa67]/15">
            For licensing inquiries beyond standard terms, reach out via the contact page.
          </p>
        </div>
      </Section>
    </Container>
  )
}
