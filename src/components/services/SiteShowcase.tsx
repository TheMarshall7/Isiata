'use client'

import { useEffect, useRef, useState } from 'react'
import type { ClientSite } from '@/lib/services/worlds'
import { cn } from '@/lib/utils'

/**
 * A live website drawn at a real screen size and scaled to fit, so its hero looks the way
 * visitors see it. It ignores the pointer until asked, so scrolling this page never gets stuck.
 */
function SitePreview({ site }: { site: ClientSite }) {
  const frameRef = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  const [browsing, setBrowsing] = useState(false)

  useEffect(() => {
    const el = frameRef.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const phone = width > 0 && width < 560
  const screen = phone ? { width: 390, height: 700 } : { width: 1280, height: 780 }
  const scale = width / screen.width

  return (
    <article className="overflow-hidden rounded-lg border border-[#d8aa67]/30 bg-black">
      <div className="flex flex-col gap-4 border-b border-white/10 p-5 md:flex-row md:items-center md:justify-between">
        <div>
          <h3 className="font-display text-2xl uppercase tracking-normal text-gold">{site.name}</h3>
          <p className="mt-1 text-xs text-zinc-500">{site.url.replace(/^https:\/\/(www\.)?|\/$/g, '')}</p>
        </div>
        <ul className="flex flex-wrap gap-2" aria-label={`What we made for ${site.name}`}>
          {site.work.map((item) => (
            <li key={item} className="rounded-full border border-[#d8aa67]/40 bg-[#d8aa67]/10 px-3 py-1 text-[10px] uppercase tracking-widest text-[#f0dfc8]">
              {item}
            </li>
          ))}
        </ul>
      </div>

      <div
        ref={frameRef}
        className="relative w-full overflow-hidden bg-black"
        style={{ height: width ? screen.height * scale : undefined, aspectRatio: width ? undefined : '1280 / 780' }}
        onMouseLeave={() => setBrowsing(false)}
      >
        {width > 0 && (
          <iframe
            src={site.url}
            title={`${site.name} website`}
            loading="lazy"
            sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-forms"
            tabIndex={browsing ? 0 : -1}
            className={cn('absolute left-0 top-0 origin-top-left border-0', !browsing && 'pointer-events-none')}
            style={{ width: screen.width, height: screen.height, transform: `scale(${scale})` }}
          />
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 border-t border-white/10 p-4">
        <button type="button" aria-pressed={browsing} onClick={() => setBrowsing((b) => !b)} className="btn-secondary">
          {browsing ? 'Done scrolling' : 'Scroll through the site'}
          <iconify-icon icon={browsing ? 'solar:check-circle-linear' : 'solar:mouse-minimalistic-linear'} width="16" height="16" />
        </button>
        <a href={site.url} target="_blank" rel="noopener noreferrer" className="btn-secondary">
          Open the site
          <iconify-icon icon="solar:arrow-right-up-linear" width="16" height="16" />
        </a>
      </div>
    </article>
  )
}

export function SiteShowcase({ sites }: { sites: ClientSite[] }) {
  return (
    <div className="space-y-8">
      {sites.map((site) => (
        <SitePreview key={site.url} site={site} />
      ))}
    </div>
  )
}
