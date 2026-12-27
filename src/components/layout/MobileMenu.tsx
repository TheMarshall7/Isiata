'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { NAV_LINKS, SITE_CONFIG } from '@/lib/constants'
import { useEffect } from 'react'

/** The phone menu has room for Contact too. */
const MENU_LINKS = [...NAV_LINKS, { href: '/contact', label: 'Contact' }]

const SOCIAL = [
  { href: SITE_CONFIG.links.soundcloud, label: 'SoundCloud', icon: 'mdi:soundcloud' },
  { href: SITE_CONFIG.links.tiktok, label: 'TikTok', icon: 'ic:baseline-tiktok' },
  { href: SITE_CONFIG.links.instagram, label: 'Instagram', icon: 'mdi:instagram' },
  { href: SITE_CONFIG.links.youtube, label: 'YouTube', icon: 'mdi:youtube' },
] as const

/** Repeatable scatter for the gold specks. */
function scatter(i: number, salt: number) {
  const v = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453
  return v - Math.floor(v)
}

const SPECKS = Array.from({ length: 46 }, (_, i) => {
  const delay = `${(-scatter(i, 5) * 14).toFixed(2)}s`
  const size = `${(i % 7 === 1 ? 3.5 + scatter(i, 3) * 2 : 1.2 + scatter(i, 3) * 2).toFixed(2)}px`
  return {
    wrap: {
      left: `${(((i + scatter(i, 1)) / 46) * 100).toFixed(2)}%`,
      top: `${(((i * 17) % 46) * 2 + scatter(i, 2) * 8).toFixed(2)}%`,
      width: size,
      height: size,
      animationDuration: `${(6 + scatter(i, 4) * 8).toFixed(2)}s`,
      animationDelay: delay,
      '--mote-x': `${((scatter(i, 6) - 0.5) * 120).toFixed(1)}px`,
      '--mote-y': `${(-50 - scatter(i, 7) * 110).toFixed(1)}px`,
    } as React.CSSProperties,
    twinkle: { animationDuration: `${(2.5 + scatter(i, 8) * 4).toFixed(2)}s`, animationDelay: delay },
  }
})

/** Liquid gold, drifting slowly, with specks over it. */
function MenuAtmosphere() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <img
        src="/brand/overlays/world-sound.webp"
        alt=""
        className="liquid-flow absolute inset-0 h-full w-full object-cover opacity-80 mix-blend-screen"
      />
      {/* A mirrored second pass fading in and out makes the gold seem to move. */}
      <div className="absolute inset-0 -scale-x-100 mix-blend-screen">
        <img src="/brand/overlays/world-sound.webp" alt="" className="liquid-glint absolute inset-0 h-full w-full object-cover" />
      </div>
      <div className="mystic-haze absolute inset-0" />
      {/* Keeps the links easy to read. */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_48%_at_center,rgba(0,0,0,0.72),transparent_100%)]" />
      {SPECKS.map((speck, i) => (
        <span key={i} className="gold-mote hero-mote absolute" style={speck.wrap}>
          <span className="gold-speck" style={speck.twinkle} />
        </span>
      ))}
    </div>
  )
}

interface MobileMenuProps {
  isOpen: boolean
  onClose: () => void
}

export function MobileMenu({ isOpen, onClose }: MobileMenuProps) {
  const pathname = usePathname()

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isOpen])

  if (!isOpen) return null

  const rise = (step: number) => ({ animation: `menu-rise 0.7s cubic-bezier(0.2, 0.8, 0.2, 1) both ${120 + step * 70}ms` })

  return (
    <div className="menu-fade fixed inset-0 z-50 md:hidden">
      <div className="fixed inset-0 bg-black/95 backdrop-blur-xl" onClick={onClose} />
      <MenuAtmosphere />

      <div className="relative z-10 h-full flex flex-col items-center justify-center p-8">
        <button
          onClick={onClose}
          className="absolute top-8 right-8 text-gold transition-transform duration-300 active:rotate-90"
          aria-label="Close menu"
        >
          <iconify-icon icon="solar:close-circle-linear" width="32" height="32" />
        </button>

        <nav className="flex flex-col items-center gap-5">
          {MENU_LINKS.map((link, index) => {
            const active = pathname === link.href
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={onClose}
                aria-current={active ? 'page' : undefined}
                className={`flex flex-col items-center gap-3 text-3xl font-medium transition-colors [text-shadow:0_2px_14px_rgba(0,0,0,0.9)] hover:text-gold-light ${active ? 'text-[#f0c681]' : 'text-[#f3ede3]'}`}
                style={rise(index)}
              >
                {link.label}
                {active && <span aria-hidden className="h-1.5 w-1.5 rotate-45 bg-[#f0c681] shadow-[0_0_12px_3px_rgba(240,198,129,0.7)]" />}
              </Link>
            )
          })}
        </nav>

        <div className="mt-9 flex w-full max-w-[14rem] items-center gap-3" style={rise(MENU_LINKS.length)}>
          <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#d8aa67]/70" />
          <span className="h-1 w-1 rotate-45 bg-[#d8aa67]" />
          <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#d8aa67]/70" />
        </div>

        <div className="mt-8 flex items-center gap-7" style={rise(MENU_LINKS.length + 1)}>
          {SOCIAL.map((item) => (
            <a
              key={item.label}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={item.label}
              className="text-[#d5c8b8] transition-colors hover:text-[#ece3d7]"
            >
              <iconify-icon icon={item.icon} width="26" height="26" />
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}
