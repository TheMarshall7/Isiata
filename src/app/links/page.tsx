import type { Metadata } from 'next'
import Link from 'next/link'
import { EmailCapture } from '@/components/forms/EmailCapture'
import { BEATS_HREF } from '@/lib/beats/beats'
import { SITE_CONFIG } from '@/lib/constants'
import { CONTACT_BOOKING_HREF } from '@/lib/contact/offerings'
import { buildPageMetadata } from '@/lib/seo/metadata'
import { SEO_PAGES } from '@/lib/seo/pages'
import { TWO_TALES } from '@/lib/sound/releases'
import { DRUM_BUNDLE, DRUM_BUNDLE_HREF, DRUM_BUNDLE_PRICE } from '@/lib/tools/drum-bundle'

export const metadata: Metadata = buildPageMetadata(SEO_PAGES.links)

/** The page every social bio points to. Edit, reorder or add links here. */
const GROUPS: { title: string; links: { href: string; label: string; note: string; image?: string; icon?: string }[] }[] = [
  {
    title: 'Listen',
    links: [
      { href: TWO_TALES.spotify, label: TWO_TALES.title, note: 'Play it on Spotify', image: TWO_TALES.cover },
      { href: '/sound', label: 'All music', note: 'Songs, the EP and visuals', icon: 'solar:music-notes-linear' },
      { href: BEATS_HREF, label: 'Beats', note: 'Hear them, then license from $50', icon: 'solar:soundwave-linear' },
    ],
  },
  {
    title: 'Make music',
    links: [
      { href: DRUM_BUNDLE_HREF, label: DRUM_BUNDLE.title, note: `${DRUM_BUNDLE.totalSounds} sounds · ${DRUM_BUNDLE_PRICE.display}`, image: DRUM_BUNDLE.image },
      { href: '/tools/training/ear-trainer', label: 'Ear Mastery', note: 'Free ear training', icon: 'solar:headphones-round-sound-linear' },
      { href: '/tools/toolbox', label: 'Producer Toolbox', note: 'Free tools for your sessions', icon: 'solar:widget-5-linear' },
    ],
  },
  {
    title: 'Work with me',
    links: [
      { href: '/services', label: 'Build your world', note: 'Sound, design and business', icon: 'solar:planet-linear' },
      { href: CONTACT_BOOKING_HREF, label: 'Book a call', note: 'Pick a time that suits you', icon: 'solar:calendar-linear' },
    ],
  },
]

const SOCIALS = [
  { href: SITE_CONFIG.links.instagram, label: 'Instagram', icon: 'mdi:instagram' },
  { href: SITE_CONFIG.links.tiktok, label: 'TikTok', icon: 'ic:baseline-tiktok' },
  { href: SITE_CONFIG.links.youtube, label: 'YouTube', icon: 'mdi:youtube' },
  { href: SITE_CONFIG.links.soundcloud, label: 'SoundCloud', icon: 'mdi:soundcloud' },
]

export default function LinksPage() {
  return (
    <div className="mx-auto w-full max-w-md px-5 pb-16 pt-12">
      <header className="mb-10 flex flex-col items-center text-center">
        <img src="/links/portrait.webp" alt="Isiata" width={112} height={112} className="mb-5 h-28 w-28 rounded-full border border-[#d8aa67]/60 object-cover" />
        <h1 className="font-display text-3xl uppercase text-gold">Isiata</h1>
        <p className="mt-3 text-base leading-relaxed text-[#d5c8b8]">I make music, instruments and artist worlds.</p>
        <ul className="mt-5 flex gap-2">
          {SOCIALS.map((s) => (
            <li key={s.label}>
              <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} className="flex h-11 w-11 items-center justify-center text-[#f0dfc8] transition-colors hover:text-[#f0c681]">
                <iconify-icon icon={s.icon} width="22" height="22" />
              </a>
            </li>
          ))}
        </ul>
      </header>

      <nav aria-label="Links" className="space-y-9">
        {GROUPS.map((group) => (
          <section key={group.title}>
            <h2 className="mb-3 text-base text-[#d8aa67]">{group.title}</h2>
            <ul className="divide-y divide-[#d8aa67]/15 border-y border-[#d8aa67]/25">
              {group.links.map((link) => {
                const body = (
                  <>
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden">
                      {link.image ? (
                        <img src={link.image} alt="" className="h-full w-full object-contain" />
                      ) : (
                        <iconify-icon icon={link.icon!} width="24" height="24" className="text-[#f0c681]" />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-lg leading-snug text-[#f3ede3]">{link.label}</span>
                      <span className="block text-sm text-[#b8a890]">{link.note}</span>
                    </span>
                    <iconify-icon icon="solar:arrow-right-linear" width="18" height="18" className="shrink-0 text-[#d8aa67] transition-transform group-hover:translate-x-1" />
                  </>
                )
                const row = 'group flex min-h-[4.5rem] items-center gap-4 py-3 transition-colors hover:bg-[#b7792a]/10'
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
        <p className="mb-5 text-sm leading-relaxed text-[#b8a890]">{SITE_CONFIG.signupPromise}</p>
        <EmailCapture source="links" buttonLabel="Enter" className="items-center" />
      </section>

      <p className="mt-12 text-center">
        <Link href="/" className="text-sm text-[#d5c8b8] underline underline-offset-4 hover:text-white">
          Enter isiata.com
        </Link>
      </p>
    </div>
  )
}
