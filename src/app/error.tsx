'use client'

import { useEffect } from 'react'

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error('[page error]', error)
  }, [error])

  return (
    <div className="flex min-h-[80svh] items-center justify-center px-6 py-32">
      <div role="alert" className="max-w-md text-center">
        <h1 className="mb-4 font-display text-3xl uppercase text-gold md:text-4xl">Something broke</h1>
        <p className="mb-8 text-base leading-relaxed text-[#d5c8b8]">This page did not load properly. Try again, or head home and come back to it.</p>
        <div className="flex flex-wrap justify-center gap-4">
          <button type="button" onClick={reset} className="btn-primary">
            Try again
          </button>
          {/* A full reload, so a broken page state is cleared. */}
          <a href="/" className="btn-secondary">
            Go home
          </a>
        </div>
        {error.digest && <p className="mt-8 text-xs text-zinc-500">Error code: {error.digest}</p>}
      </div>
    </div>
  )
}
