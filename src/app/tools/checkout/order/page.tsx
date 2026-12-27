'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { EmbedFrame } from '@/components/ui/EmbedFrame'
import { GHL_ORDER_FORM_URL } from '@/lib/constants'
import { DRUM_BUNDLE_HREF } from '@/lib/tools/drum-bundle'

export default function OrderPage() {
  const router = useRouter()

  const handleLeaveClick = () => {
    const message = 'You are about to leave the product page / checkout. Are you sure?'
    if (window.confirm(message)) {
      router.push('/')
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Back + ISIATA bar */}
      <div className="border-b border-white/10 bg-background shrink-0">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <Link
            href={DRUM_BUNDLE_HREF}
            className="inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-white transition-colors"
          >
            <iconify-icon icon="solar:arrow-left-linear" width="16" height="16" />
            <span>
              Back<span className="hidden md:inline"> to Tsukuyomi Drum Bundle</span>
            </span>
          </Link>

          <button
            type="button"
            onClick={handleLeaveClick}
            className="absolute left-1/2 -translate-x-1/2 font-display text-xl tracking-widest text-white hover:text-zinc-300 transition-colors cursor-pointer"
          >
            ISIATA
          </button>

          <a
            href={GHL_ORDER_FORM_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Checkout not showing? Open it in a new tab"
            className="inline-flex items-center gap-2 text-sm text-zinc-500 transition-colors hover:text-white"
          >
            <span className="hidden md:inline">Not showing? Open in a new tab</span>
            <iconify-icon icon="solar:arrow-right-up-linear" width="18" height="18" />
          </a>
        </div>
      </div>

      {/* GHL payment embed — dark surround; form itself is hosted by GoHighLevel */}
      <div className="flex-1 w-full bg-background">
        <EmbedFrame
          src={GHL_ORDER_FORM_URL}
          title="Checkout"
          allow="payment"
          loadingText="Loading the secure checkout…"
          className="h-[calc(100svh-3.5rem)]"
        />
      </div>
    </div>
  )
}
