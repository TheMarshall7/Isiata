import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: 'Page not found', robots: { index: false } }

export default function NotFound() {
  return (
    <div className="flex min-h-[80svh] items-center justify-center px-6 py-32">
      <div className="max-w-md text-center">
        <h1 className="mb-4 font-display text-3xl uppercase text-gold md:text-4xl">Nothing here</h1>
        <p className="mb-8 text-base leading-relaxed text-[#d5c8b8]">This page moved, or it never existed. The rest of the world is still here.</p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link href="/" className="btn-primary">
            Go home
          </Link>
          <Link href="/sound" className="btn-secondary">
            Listen
          </Link>
        </div>
      </div>
    </div>
  )
}
