'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Container } from '@/components/ui/Container'
import { BUSINESS_HREF, SERVICES_HREF, TEARDOWN } from '@/lib/services/content'

export function ServicesSubnav() {
  const pathname = usePathname() ?? ''
  // Only the pages below Work with me need a way back.
  if (pathname === SERVICES_HREF) return null

  return (
    <Container bordered className="relative z-20 pt-28 md:pt-32">
      <nav aria-label="Services" className="flex flex-wrap items-center justify-between gap-4">
        <Link href={BUSINESS_HREF} className="inline-flex items-center gap-2 text-sm text-zinc-400 transition-colors hover:text-white">
          <iconify-icon icon="solar:arrow-left-linear" width="16" height="16" />
          Work with me
        </Link>
        <a
          href={TEARDOWN.href}
          className="inline-flex items-center gap-2 rounded-full border border-[#d8aa67]/40 px-4 py-2 text-[10px] uppercase tracking-widest text-[#f0dfc8] transition-colors hover:border-[#d8aa67]/75 hover:bg-[#b7792a]/10"
        >
          <iconify-icon icon="solar:calendar-linear" width="14" height="14" />
          {TEARDOWN.label} · {TEARDOWN.price}
        </a>
      </nav>
    </Container>
  )
}
