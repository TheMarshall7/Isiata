'use client'

import { useParallax } from '@/hooks/useParallax'

/** Wide frame on desktop, the portrait veins on phones. */
function LiquidLayer({ className }: { className: string }) {
  return (
    <picture>
      <source media="(max-width: 767px)" srcSet="/brand/overlays/world-sound.webp" />
      <img src="/brand/overlays/world-hero.webp" alt="" className={className} />
    </picture>
  )
}

export function WorldHero() {
  const liquidRef = useParallax({ factor: 0.25 })

  return (
    <section>
      <div className="relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-black px-6 py-32 text-center">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div ref={liquidRef} className="absolute inset-0">
            <LiquidLayer className="liquid-flow absolute inset-0 h-full w-full object-cover md:object-fill mix-blend-screen" />
            {/* Mirrored second pass drifting the other way, so the gold appears to move. */}
            <div className="absolute inset-0 -scale-x-100 mix-blend-screen">
              <LiquidLayer className="liquid-glint absolute inset-0 h-full w-full object-cover md:object-fill" />
            </div>
          </div>
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.55)_0%,rgba(0,0,0,0.15)_40%,transparent_68%)] md:bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.7)_0%,rgba(0,0,0,0.3)_40%,transparent_68%)]" />
          <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/70 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-black to-transparent" />
        </div>

        <div className="relative flex max-w-5xl flex-col items-center">
          <p className="mb-6 font-spaced text-[10px] uppercase tracking-[0.4em] text-[#d8c3a4]">ISIATA · World Building</p>
          <h1
            className="font-display text-3xl font-normal uppercase leading-[1.15] tracking-[0.08em] text-[#ece3d7] gradient-text-gold sm:text-6xl sm:tracking-[0.14em] lg:text-7xl"
          >
            We build your artist world
          </h1>
          <div className="mt-8 flex w-full max-w-md items-center gap-3">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#d8aa67]/60" />
            <span className="h-1.5 w-1.5 rotate-45 bg-[#d8aa67]" />
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#d8aa67]/60" />
          </div>
          <p className="mt-8 max-w-xl text-base font-light leading-[1.8] text-[#d5c8b8] md:text-lg">
            Sound, design and business, created as one. Shaped around who you are and where you are going.
          </p>
          <a href="#worlds" className="btn-primary cta-sheen mt-10">
            Enter your world
            <iconify-icon icon="solar:arrow-down-linear" width="16" height="16" />
          </a>
        </div>
      </div>
    </section>
  )
}
