'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { NAV_LINKS, SITE_CONFIG } from '@/lib/constants'
import { useEffect } from 'react'
import { LiquidGold } from '@/components/layout/LiquidGold'

/** The phone menu has room for Contact too. */
const MENU_LINKS = [...NAV_LINKS, { href: '/contact', label: 'Contact' }]

const SOCIAL = [
  { href: SITE_CONFIG.links.soundcloud, label: 'SoundCloud', icon: 'mdi:soundcloud' },
  { href: SITE_CONFIG.links.tiktok, label: 'TikTok', icon: 'ic:baseline-tiktok' },
  { href: SITE_CONFIG.links.instagram, label: 'Instagram', icon: 'mdi:instagram' },
  { href: SITE_CONFIG.links.youtube, label: 'YouTube', icon: 'mdi:youtube' },
] as const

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
      <LiquidGold />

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
