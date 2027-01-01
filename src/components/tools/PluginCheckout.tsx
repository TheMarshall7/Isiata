'use client'

import { useEffect, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { Price } from '@/components/ui/Price'
import { PluginNotifyButton } from '@/components/tools/PluginNotifyButton'
import type { BillingKind, SubscriptionPlan } from '@/lib/tools/plugin-checkout'

export type CheckoutSummary = {
  kind: BillingKind
  /** Product slug (plugin or bundle). Unused for the subscription. */
  slug: string
  /** Subscription plan, when kind is 'subscription' */
  plan?: SubscriptionPlan
  available: boolean
  eyebrow: string
  name: string
  tagline: string
  heroSrc?: string
  heroAlt: string
  price: string
  priceNote?: string
  /** Names of what the buyer gets */
  included: string[]
  includedLabel: string
  notifySource: string
  notifyLabel?: string
  backHref: string
  backLabel: string
}

const primaryButtonClass =
  'inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-[#d8aa67]/75 bg-black/20 px-7 text-[11px] font-medium uppercase tracking-[0.24em] text-[#f0dfc8] backdrop-blur-sm transition-all duration-300 hover:border-[#f0c681] hover:bg-[#b7792a]/10 hover:shadow-[0_0_28px_rgba(211,157,83,0.18)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50'

export function PluginCheckout({
  summary,
  planSwitcher,
}: {
  summary: CheckoutSummary
  planSwitcher?: ReactNode
}) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [cancelled, setCancelled] = useState(false)

  useEffect(() => {
    setCancelled(new URLSearchParams(window.location.search).has('cancelled'))
    // Coming back from Stripe with the browser's back button can restore the page mid-click.
    const wake = (event: PageTransitionEvent) => {
      if (event.persisted) setBusy(false)
    }
    window.addEventListener('pageshow', wake)
    return () => window.removeEventListener('pageshow', wake)
  }, [])

  async function startPayment() {
    if (busy) return
    setError(null)
    setBusy(true)
    try {
      const response = await fetch('/api/plugins/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: summary.kind,
          slug: summary.slug,
          plan: summary.plan,
        }),
      })
      const data = (await response.json().catch(() => ({}))) as { url?: string; error?: string }
      if (!response.ok || !data.url) {
        setError(data.error || 'Checkout is unavailable right now.')
        setBusy(false)
        return
      }
      window.location.assign(data.url)
    } catch {
      setError('Network error. Please try again.')
      setBusy(false)
    }
  }

  const recurring = summary.kind === 'subscription'

  return (
    <div className="pb-20">
      <div className="border-b border-white/10">
        <div className="relative mx-auto flex h-16 max-w-6xl items-center px-5 sm:px-6">
          <Link
            href={summary.backHref}
            aria-label={summary.backLabel}
            className="inline-flex min-h-11 items-center gap-2 text-sm text-zinc-400 transition-colors hover:text-white"
          >
            <iconify-icon icon="solar:arrow-left-linear" width="16" height="16" />
            <span className="hidden sm:inline">{summary.backLabel}</span>
            <span className="sm:hidden">Back</span>
          </Link>
          <span className="pointer-events-none absolute left-1/2 -translate-x-1/2 font-display text-xl tracking-widest text-white">
            ISIATA
          </span>
        </div>
      </div>

      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-5 pt-8 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 lg:pt-14">
        {/* Payment card: first on a phone, on the right on a wide screen */}
        <section aria-label="Your order" className="lg:sticky lg:top-8 lg:order-2 lg:self-start">
          <div className="border border-[#d8aa67]/25 bg-black/40 p-5 backdrop-blur-sm sm:p-8">
            {summary.heroSrc ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={summary.heroSrc}
                alt={summary.heroAlt}
                className="mb-5 w-full border border-[#d8aa67]/25 lg:hidden"
              />
            ) : null}

            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl uppercase tracking-normal text-gold sm:text-3xl">{summary.name}</h1>
                <p className="mt-1 text-sm text-zinc-400">{summary.eyebrow}</p>
              </div>
              <span className="shrink-0 text-2xl text-white sm:text-3xl">
                <Price value={summary.price} />
              </span>
            </div>
            {summary.priceNote ? <p className="mt-3 text-sm leading-relaxed text-zinc-400">{summary.priceNote}</p> : null}

            {planSwitcher ? <div className="mt-5">{planSwitcher}</div> : null}

            <div className="my-5 border-t border-[#d8aa67]/15" />

            {summary.available ? (
              <div className="space-y-4">
                {cancelled && !error ? (
                  <p role="status" className="border border-[#d8aa67]/20 bg-[#b7792a]/5 px-4 py-3 text-sm text-[#ece3d7]">
                    You left the payment page, so nothing was charged. Your order is still here.
                  </p>
                ) : null}
                {error ? (
                  <p role="alert" className="border border-red-500/30 bg-red-500/5 px-4 py-3 text-sm text-red-300">
                    {error}
                  </p>
                ) : null}

                <button type="button" onClick={startPayment} disabled={busy} className={primaryButtonClass}>
                  {busy ? 'Opening secure checkout' : 'Continue to payment'}
                  {busy ? null : <iconify-icon icon="solar:arrow-right-linear" width="16" height="16" />}
                </button>

                <p className="flex items-center justify-center gap-2 text-center text-xs text-zinc-400">
                  <iconify-icon icon="solar:lock-keyhole-linear" width="14" height="14" className="shrink-0" />
                  Payment is handled by Stripe. I never see your card details.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                <p className="border border-[#d8aa67]/20 bg-[#b7792a]/5 px-4 py-3 text-sm leading-relaxed text-[#ece3d7]">
                  Not on sale yet. Leave your email and I will tell you the moment {summary.name} is available.
                </p>
                <div className="[&>button]:w-full">
                  <PluginNotifyButton
                    productName={summary.name}
                    source={summary.notifySource}
                    label={summary.notifyLabel ?? 'Notify me on launch'}
                  />
                </div>
              </div>
            )}

            <ul className="mt-6 space-y-3 border-t border-[#d8aa67]/15 pt-5 text-sm text-zinc-300">
              {[
                ['solar:letter-linear', 'Your serial and download arrive by email'],
                ['solar:monitor-linear', 'Windows 10 or 11, 64-bit. VST3 and standalone'],
                ['solar:key-linear', 'Use it on up to 3 computers'],
                recurring
                  ? ['solar:calendar-linear', 'Cancel any time']
                  : ['solar:verified-check-linear', 'Pay once. No subscription'],
              ].map(([icon, label]) => (
                <li key={label} className="flex items-start gap-3">
                  <iconify-icon icon={icon} width="17" height="17" className="mt-0.5 shrink-0 text-[#d8aa67]" />
                  {label}
                </li>
              ))}
            </ul>

            <p className="mt-6 text-xs leading-relaxed text-zinc-400">
              Prices in USD. Any taxes are shown before you pay. Digital sales are final, but if something is broken,
              email me and I will fix it. By paying you agree to the{' '}
              <Link href="/legal/terms" className="text-zinc-200 underline underline-offset-4 hover:text-white">
                terms
              </Link>{' '}
              and{' '}
              <Link href="/legal/licensing" className="text-zinc-200 underline underline-offset-4 hover:text-white">
                licensing
              </Link>
              .
            </p>
          </div>
        </section>

        <section className="lg:order-1">
          {summary.heroSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={summary.heroSrc}
              alt=""
              className="mb-8 hidden w-full border border-[#d8aa67]/25 lg:block"
            />
          ) : null}
          <p className="mb-10 text-lg leading-relaxed text-[#ece3d7] md:text-xl">{summary.tagline}</p>

          <h2 className="mb-4 text-sm font-medium text-zinc-200">{summary.includedLabel}</h2>
          <ul className="mb-12 grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2">
            {summary.included.map((item) => (
              <li key={item} className="flex items-start gap-3 border-t border-[#d8aa67]/15 pt-3 text-sm text-zinc-300">
                <iconify-icon icon="solar:check-circle-linear" width="16" height="16" className="mt-0.5 shrink-0 text-[#d8aa67]" />
                {item}
              </li>
            ))}
          </ul>

          <h2 className="mb-4 text-sm font-medium text-zinc-200">What happens after you pay</h2>
          <ol className="space-y-4 text-sm leading-relaxed text-zinc-300">
            {[
              'You get an email with your serial and a private download link.',
              'Download it, install it and open it in your DAW.',
              'Press Activate and paste your serial. That is it.',
            ].map((step, index) => (
              <li key={step} className="flex gap-4">
                <span className="w-4 shrink-0 text-[#d8aa67]">{index + 1}</span>
                {step}
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  )
}
