'use client'

import { useEffect } from 'react'

/** Shown when the layout itself fails, so it cannot rely on the site's styles or fonts. */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error('[site error]', error)
  }, [error])

  const button = { padding: '12px 24px', borderRadius: 999, border: '1px solid #d8aa67', background: 'transparent', color: '#f0dfc8', font: 'inherit', cursor: 'pointer', textDecoration: 'none' } as const

  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#020202', color: '#ece3d7', fontFamily: 'system-ui, sans-serif', textAlign: 'center', padding: 24 }}>
        <div role="alert" style={{ maxWidth: 420 }}>
          <h1 style={{ fontSize: 28, fontWeight: 400 }}>Something broke</h1>
          <p style={{ lineHeight: 1.6, marginBottom: 32 }}>The site did not load properly. Try again in a moment.</p>
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center' }}>
            <button type="button" onClick={reset} style={button}>
              Try again
            </button>
            <a href="/" style={button}>
              Go home
            </a>
          </div>
        </div>
      </body>
    </html>
  )
}
