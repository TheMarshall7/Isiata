'use client'

import { usePathname } from 'next/navigation'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { FunnelHeader } from '@/components/systems/FunnelHeader'
import { BackgroundEffects } from '@/components/layout/BackgroundEffects'
import { ScrollbarVisibility } from '@/components/layout/ScrollbarVisibility'
import { SYSTEMS_FUNNEL_SLUGS } from '@/lib/systems/tiers'

const TRAINER_PREFIX = '/tools/training/ear-trainer'
const CHECKOUT_ORDER_PREFIX = '/tools/checkout/order'

function isSystemsFunnel(pathname: string | null) {
  if (!pathname?.startsWith('/systems/')) return false
  const slug = pathname.slice('/systems/'.length).split('/')[0]
  return SYSTEMS_FUNNEL_SLUGS.includes(slug)
}

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isTrainer = pathname?.startsWith(TRAINER_PREFIX)
  const isCheckoutOrder = pathname?.startsWith(CHECKOUT_ORDER_PREFIX)
  const isFunnel = isSystemsFunnel(pathname)

  // Unreleased campaign has its own chrome and no links to the rest of the site
  const isUnlisted = pathname?.startsWith('/fne-preview')

  if (isTrainer || isCheckoutOrder || isUnlisted) {
    return <>{children}</>
  }

  // The page social bios point to: just the links, no menu or footer.
  if (pathname === '/links') {
    return (
      <>
        <BackgroundEffects />
        <main className="relative z-10">{children}</main>
      </>
    )
  }

  // Plugin, bundle and subscription checkouts bring their own slim bar, so nothing pulls the buyer away.
  if (pathname && /^\/tools\/plugins\/.+\/checkout$/.test(pathname)) {
    return (
      <>
        <BackgroundEffects />
        <main className="relative z-10">{children}</main>
      </>
    )
  }

  return (
    <>
      <ScrollbarVisibility />
      <BackgroundEffects />
      {isFunnel ? <FunnelHeader /> : <Header />}
      <main className="relative z-10">{children}</main>
      {!isFunnel && <Footer />}
    </>
  )
}
