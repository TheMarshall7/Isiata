import type { Metadata } from 'next'
import Link from 'next/link'
import { EmailCapture } from '@/components/forms/EmailCapture'
import { LiquidGold } from '@/components/layout/LiquidGold'
import { InlineIcon, type InlineIconName } from '@/components/ui/InlineIcon'
import { BEATS_HREF } from '@/lib/beats/beats'
import { SITE_CONFIG } from '@/lib/constants'
import { CONTACT_BOOKING_HREF } from '@/lib/contact/offerings'
import { buildPageMetadata } from '@/lib/seo/metadata'
import { SEO_PAGES } from '@/lib/seo/pages'
import { TWO_TALES } from '@/lib/sound/releases'
import { DRUM_BUNDLE, DRUM_BUNDLE_HREF, DRUM_BUNDLE_PRICE } from '@/lib/tools/drum-bundle'

export const metadata: Metadata = buildPageMetadata(SEO_PAGES.links)

/** The page every social bio points to. Edit, reorder or add links here. */
const GROUPS: { title: string; links: { href: string; label: string; note: string; image?: string; icon?: InlineIconName }[] }[] = [
  {
    title: 'Listen',
    links: [
      { href: TWO_TALES.spotify, label: TWO_TALES.title, note: 'Play it on Spotify', image: '/links/two-tales.webp' },
      { href: '/sound', label: 'All music', note: 'Songs, the EP and visuals', icon: 'solar:music-notes-linear' },
      { href: BEATS_HREF, label: 'Beats', note: 'Listen to my beats', icon: 'solar:soundwave-linear' },
    ],
  },
  {
    title: 'Make music',
    links: [
      { href: DRUM_BUNDLE_HREF, label: DRUM_BUNDLE.title, note: `${DRUM_BUNDLE.totalSounds} sounds · ${DRUM_BUNDLE_PRICE.display}`, image: '/links/tsukuyomi-drums.webp' },
      { href: '/tools/plugins/isi-bass', label: 'ISI Bass', note: 'Bass plugin · Coming soon', image: '/links/isi-bass.webp' },
      { href: '/tools/plugins/isynth-7', label: 'Isynth 7', note: 'FM synth plugin · Coming soon', image: '/links/isynth-7.webp' },
      { href: '/tools/training/ear-trainer', label: 'Ear Mastery', note: 'Free ear training', icon: 'solar:headphones-round-sound-linear' },
      { href: '/tools/toolbox', label: 'Producer Toolbox', note: 'Free tools for your sessions', icon: 'solar:widget-5-linear' },
    ],
  },
  {
    title: 'Work with me',
    links: [
      { href: '/services#sound', label: 'Get your song produced, mixed or mastered', note: 'Hear what I do, then book', icon: 'solar:music-note-slider-2-linear' },
      { href: '/services', label: 'Build your world', note: 'Character, story, design, website and business', icon: 'solar:planet-linear' },
      { href: CONTACT_BOOKING_HREF, label: 'Book a call', note: 'Pick a time that suits you', icon: 'solar:calendar-linear' },
    ],
  },
]

const SOCIALS: { href: string; label: string; icon: InlineIconName }[] = [
  { href: SITE_CONFIG.links.instagram, label: 'Instagram', icon: 'mdi:instagram' },
  { href: SITE_CONFIG.links.tiktok, label: 'TikTok', icon: 'ic:baseline-tiktok' },
  { href: SITE_CONFIG.links.youtube, label: 'YouTube', icon: 'mdi:youtube' },
  { href: SITE_CONFIG.links.soundcloud, label: 'SoundCloud', icon: 'mdi:soundcloud' },
]

export default function LinksPage() {
  return (
    <div className="relative isolate min-h-screen [text-shadow:0_2px_14px_rgba(0,0,0,0.9)]">
      {/* The phone menu's background. It stays put while the links scroll over it. */}
      <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-[100lvh] bg-black">
        <LiquidGold />
      </div>
      <div className="mx-auto w-full max-w-md px-5 pb-16 pt-12">
        <header className="mb-10 flex flex-col items-center text-center">
          <img src="/links/portrait.webp" alt="Isiata" width={112} height={112} className="mb-5 h-28 w-28 rounded-full border border-[#f0c681] object-cover shadow-[0_0_48px_rgba(240,198,129,0.35)]" />
          <h1 className="font-display text-3xl uppercase text-gold">Isiata</h1>
          <p className="mt-3 text-balance text-base leading-relaxed text-[#d5c8b8]">I make music, plugins, artist worlds and systems.</p>
          <ul className="mt-5 flex gap-2">
            {SOCIALS.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} className="flex h-11 w-11 items-center justify-center text-[#f0dfc8] transition-colors hover:text-[#f0c681]">
                  <InlineIcon icon={s.icon} size={22} />
                </a>
              </li>
            ))}
          </ul>
        </header>

        <nav aria-label="Links" className="space-y-9">
          {GROUPS.map((group) => (
            <section key={group.title}>
              <h2 className="mb-3 text-lg text-[#f0c681]">{group.title}</h2>
              <ul className="divide-y divide-[#d8aa67]/20 border border-[#d8aa67]/40 bg-black/65">
                {group.links.map((link) => {
                  const body = (
                    <>
                      <span className="flex h-12 w-14 shrink-0 items-center justify-center overflow-hidden">
                        {link.image ? (
                          <img src={link.image} alt="" className="h-full w-full object-contain" />
                        ) : (
                          <InlineIcon icon={link.icon!} size={24} color="#f0c681" />
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-lg leading-snug text-[#f3ede3]">{link.label}</span>
                        <span className="block text-balance text-sm text-[#d5c8b8]">{link.note}</span>
                      </span>
                      <span className="flex shrink-0 transition-transform group-hover:translate-x-1">
                        <InlineIcon icon="solar:arrow-right-linear" size={18} color="#d8aa67" />
                      </span>
                    </>
                  )
                  const row = 'group flex min-h-[4.5rem] items-center gap-4 px-4 py-3 transition-colors hover:bg-[#d8aa67]/10'
                  return (
                    <li key={link.href}>
                      {link.href.startsWith('http') ? (
                        <a href={link.href} target="_blank" rel="noopener noreferrer" className={row}>
                          {body}
                        </a>
                      ) : (
                        <Link href={link.href} className={row}>
                          {body}
                        </Link>
                      )}
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
        </nav>

        <section className="mt-12 text-center">
          <h2 className="mb-2 text-lg text-[#f3ede3]">Stay close</h2>
          <p className="mb-5 text-sm leading-relaxed text-[#d5c8b8]">{SITE_CONFIG.signupPromise}</p>
          <EmailCapture source="links" buttonLabel="Enter" className="items-center" />
        </section>

        <Link
          href="/"
          className="group mt-10 flex min-h-[3.5rem] w-full items-center justify-center gap-3 rounded-full border border-[#d8aa67]/75 bg-black/40 px-8 text-lg text-[#f0dfc8] transition-colors duration-300 hover:border-[#f0c681] hover:bg-[#b7792a]/15"
        >
          Visit my website
          <span className="flex shrink-0 transition-transform group-hover:translate-x-1">
            <InlineIcon icon="solar:arrow-right-linear" size={20} color="#f0c681" />
          </span>
        </Link>
      </div>
    </div>
  )
}
