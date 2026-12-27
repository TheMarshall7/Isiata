'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

/**
 * An outside page inside the site (calendar, checkout). Browsers do not report when
 * one fails, so if it has not loaded after a while this offers another way in.
 */
export function EmbedFrame({ src, title, allow, loadingText, className }: { src: string; title: string; allow?: string; loadingText: string; className?: string }) {
  const frame = useRef<HTMLIFrameElement>(null)
  const [state, setState] = useState<'loading' | 'slow' | 'ready'>('loading')

  useEffect(() => {
    // Added here so a fast load cannot finish before the listener exists.
    const el = frame.current
    if (!el) return
    const onLoad = () => setState('ready')
    el.addEventListener('load', onLoad)
    el.src = src
    const timer = setTimeout(() => setState((s) => (s === 'loading' ? 'slow' : s)), 12_000)
    return () => {
      clearTimeout(timer)
      el.removeEventListener('load', onLoad)
    }
  }, [src])

  return (
    <div className={cn('relative w-full overflow-hidden', className)}>
      <iframe ref={frame} title={title} allow={allow} className={cn('block h-full w-full border-0', state !== 'ready' && 'opacity-0')} />
      {state !== 'ready' && (
        <div role="status" className="absolute inset-x-0 top-0 flex flex-col items-center gap-5 px-6 pt-24 text-center">
          <p className="max-w-sm text-base leading-relaxed text-[#d5c8b8]">
            {state === 'loading' ? loadingText : 'This is taking longer than it should. Try opening it in a new tab.'}
          </p>
          {state === 'slow' && (
            <a href={src} target="_blank" rel="noopener noreferrer" className="btn-primary">
              Open in a new tab
            </a>
          )}
        </div>
      )}
      <noscript>
        <a href={src}>{title}</a>
      </noscript>
    </div>
  )
}
