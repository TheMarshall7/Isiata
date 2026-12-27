import { EmbedFrame } from '@/components/ui/EmbedFrame'
import { CALENDAR_EMBED_URL } from '@/lib/constants'
import { CONTACT_INQUIRY_HREF } from '@/lib/contact/offerings'

/**
 * GHL calendar, as a plain iframe only. Do not load form_embed.js: it hides booking
 * iframes until a postMessage handshake that often fails outside GHL page builders.
 */
export function CalendarEmbed() {
  const link = 'text-[#f0c681] underline underline-offset-4 hover:text-white'
  return (
    <div>
      <EmbedFrame
        src={CALENDAR_EMBED_URL}
        title="Book a call"
        allow="clipboard-read; clipboard-write"
        loadingText="Loading the calendar…"
        className="h-[1100px] rounded-lg border border-white/10 bg-surface-raised/20"
      />
      <p className="mt-4 text-sm text-[#d5c8b8]">
        Calendar not working?{' '}
        <a href={CALENDAR_EMBED_URL} target="_blank" rel="noopener noreferrer" className={link}>
          Open it in a new tab
        </a>{' '}
        or{' '}
        <a href={CONTACT_INQUIRY_HREF} className={link}>
          email me
        </a>
        .
      </p>
    </div>
  )
}
