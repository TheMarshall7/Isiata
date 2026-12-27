'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { analytics } from '@/lib/analytics'
import { BEAT_TERMS_VERSION, LICENSES, LICENSE_IDS, formatUsd, isLicenseOffered, licenseIncludes, type Beat, type LicenseId } from '@/lib/beats/beats'
import { CONTACT_INQUIRY_EMAIL } from '@/lib/contact/offerings'
import { cn } from '@/lib/utils'
import { LicenseCertificate } from './LicenseCertificate'

type Props = {
  beat: Beat
  license: LicenseId
  onLicense: (license: LicenseId) => void
  /** Licenses with a working checkout. The rest go through email. */
  onSale: LicenseId[]
  onClose: () => void
}

export function LicenseDialog({ beat, license, onLicense, onSale, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const [artist, setArtist] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const chosen = LICENSES[license]
  const canPay = onSale.includes(license)

  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    document.documentElement.style.overflow = 'hidden'
    return () => {
      document.documentElement.style.overflow = ''
      dialog?.close()
    }
  }, [])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    analytics.purchaseClick(`${beat.slug}-${license}`, `${beat.title} (${chosen.name})`, String(chosen.price), 'beats')

    if (!canPay) {
      const subject = `${chosen.name}: ${beat.title}`
      const body = `I'd like to license "${beat.title}" (${chosen.name}, ${formatUsd(chosen.price)}).\n\nArtist name: ${artist.trim()}\nI have read and agree to the license terms (version ${BEAT_TERMS_VERSION}).\n`
      window.location.href = `mailto:${CONTACT_INQUIRY_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
      return
    }

    setBusy(true)
    setError('')
    try {
      const res = await fetch('/api/beats/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ beat: beat.slug, license, artist, terms: BEAT_TERMS_VERSION }),
      })
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string }
      if (res.ok && data.url) {
        window.location.href = data.url
        return
      }
      setError(data.error || 'Could not start checkout. Try again in a moment.')
      setBusy(false)
    } catch {
      setError('Could not reach checkout. Check your connection and try again.')
      setBusy(false)
    }
  }

  return (
    <dialog
      ref={ref}
      aria-label={`License ${beat.title}`}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-auto max-h-[100dvh] w-full max-w-6xl overflow-y-auto overscroll-contain bg-transparent p-0 text-white backdrop:bg-black/80 backdrop:backdrop-blur-md sm:px-5 sm:py-8"
    >
      <div className="menu-fade relative grid border border-[#d8aa67]/25 bg-[#080706] lg:grid-cols-[1.25fr_1fr]">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-[#080706]/80 text-[#d5c8b8] transition-colors hover:text-white"
        >
          <iconify-icon icon="solar:close-circle-linear" width="26" height="26" />
        </button>

        <div className="flex items-center p-5 pt-16 sm:p-8 sm:pt-16 lg:p-10">
          <LicenseCertificate beat={beat} license={license} artist={artist} />
        </div>

        <form onSubmit={submit} className="flex flex-col justify-center p-5 pt-0 sm:p-8 sm:pt-0 lg:p-10 lg:pl-2">
          <fieldset>
            <legend className="mb-5 font-display text-2xl uppercase text-[#f3ede3]">Choose a license</legend>
            <div className="divide-y divide-[#d8aa67]/20 border-y border-[#d8aa67]/20">
              {LICENSE_IDS.map((id) => {
                const option = LICENSES[id]
                const active = id === license
                const offered = isLicenseOffered(beat, id)
                return (
                  <label key={id} className={cn('group block py-4', !offered && 'opacity-60')}>
                    <span className="flex items-center gap-4">
                      <input
                        type="radio"
                        name="license"
                        value={id}
                        checked={active}
                        disabled={!offered}
                        onChange={() => {
                          onLicense(id)
                          setError('')
                        }}
                        className="peer sr-only"
                      />
                      <span
                        aria-hidden
                        className={cn(
                          'h-2.5 w-2.5 shrink-0 rotate-45 border border-[#d8aa67] transition-all duration-500 peer-focus-visible:ring-2 peer-focus-visible:ring-white',
                          active && 'bg-[#f0c681] shadow-[0_0_14px_2px_rgba(240,198,129,0.6)]'
                        )}
                      />
                      <span className={cn('flex-1 text-lg transition-colors', active ? 'text-white' : 'text-[#b8a890]', offered && !active && 'group-hover:text-white')}>
                        {option.name}
                      </span>
                      <span className={cn('font-display text-xl tabular-nums transition-colors', active ? '!text-[#f0c681]' : '!text-[#b8a890]')}>
                        {offered ? formatUsd(option.price) : <span className="font-sans text-sm">Not available</span>}
                      </span>
                    </span>
                    <span
                      className={cn(
                        'grid transition-[grid-template-rows,opacity] duration-500',
                        active ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                      )}
                      aria-hidden={!active}
                    >
                      <span className="overflow-hidden pl-[1.65rem] text-sm leading-relaxed text-[#b8a890]">
                        <span className="block pt-2">{licenseIncludes(beat, id).join('. ')}.</span>
                      </span>
                    </span>
                  </label>
                )
              })}
            </div>
          </fieldset>

          <label htmlFor="beat-artist" className="mt-6 text-sm text-[#d5c8b8]">
            Artist name
          </label>
          <input
            id="beat-artist"
            value={artist}
            onChange={(e) => setArtist(e.target.value)}
            required
            maxLength={80}
            autoComplete="off"
            className="mt-2 min-h-12 border border-[#d8aa67]/35 bg-black/40 px-4 text-base text-white outline-none transition-colors focus:border-[#f0c681]"
          />

          <label className="mt-5 flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-[#d5c8b8]">
            <input type="checkbox" required className="mt-1 h-4 w-4 shrink-0 accent-[#d8aa67]" />
            <span>
              I have read and agree to the{' '}
              <Link href="/legal/licensing#beats" target="_blank" className="text-[#f0c681] underline underline-offset-4 hover:text-white">
                license terms
              </Link>
              . ISIATA keeps ownership of the beat and 50% of the songwriting and publishing.
            </span>
          </label>

          {error && (
            <p role="alert" className="mt-4 text-sm text-[#f0a35e]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="cta-sheen mt-6 inline-flex min-h-14 items-center justify-center gap-3 rounded-full bg-[linear-gradient(100deg,#c8924b,#f3d9a4_48%,#d8aa67)] px-7 text-base font-bold text-[#1a1006] transition-[filter] duration-500 hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f0c681] disabled:opacity-60"
          >
            {busy ? 'Opening checkout' : canPay ? `Pay ${formatUsd(chosen.price)}` : `Request by email, ${formatUsd(chosen.price)}`}
          </button>
          <p className="mt-4 text-sm leading-relaxed text-[#9a8b74]">
            {canPay
              ? 'Pay securely through Stripe. Your files are ready to download right after.'
              : 'This opens an email to me with the details filled in.'}
          </p>
        </form>
      </div>
    </dialog>
  )
}
