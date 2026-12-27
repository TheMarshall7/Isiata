import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { BEAT_TERMS_VERSION, BEATS_HREF, BEATS_SUCCESS_HREF, LICENSES, getBeat, isLicenseId, isLicenseOffered } from '@/lib/beats/beats'
import { BEAT_ORDER_PRODUCT, getLicensesOnSale, isExclusiveSold } from '@/lib/beats/orders'
import { absoluteUrl } from '@/lib/seo/site'
import { getStripeSecretKey } from '@/lib/tools/tsukuyomi-checkout'

export const runtime = 'nodejs'

const SOLD = 'This beat was just sold exclusively, so it can no longer be licensed.'

export async function POST(request: NextRequest) {
  let body: { beat?: unknown; license?: unknown; artist?: unknown; terms?: unknown } = {}
  try {
    body = (await request.json()) ?? {}
  } catch {
    return NextResponse.json({ error: 'Invalid checkout request.' }, { status: 400 })
  }

  const beat = getBeat(body.beat)
  if (!beat || !isLicenseId(body.license)) {
    return NextResponse.json({ error: 'That beat or license does not exist.' }, { status: 400 })
  }
  if (beat.sold) return NextResponse.json({ error: SOLD }, { status: 409 })

  if (!isLicenseOffered(beat, body.license)) {
    return NextResponse.json({ error: `Stems are not available for ${beat.title}.` }, { status: 400 })
  }

  const secretKey = getStripeSecretKey()
  if (!secretKey || !getLicensesOnSale(beat).includes(body.license)) {
    return NextResponse.json({ error: 'This license is not on sale here yet. Email me to get it.' }, { status: 403 })
  }

  const license = LICENSES[body.license]
  const artist = typeof body.artist === 'string' ? body.artist.trim().slice(0, 80) : ''
  if (!artist) return NextResponse.json({ error: 'Add the artist name for the license.' }, { status: 400 })

  if (body.terms !== BEAT_TERMS_VERSION) {
    return NextResponse.json({ error: 'Refresh the page, then read and accept the license terms.' }, { status: 400 })
  }

  const metadata = { product: BEAT_ORDER_PRODUCT, beat: beat.slug, title: beat.title, license: license.id, artist, terms: BEAT_TERMS_VERSION }

  try {
    const stripe = new Stripe(secretKey)
    if (await isExclusiveSold(stripe, beat)) return NextResponse.json({ error: SOLD }, { status: 409 })

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: 'usd',
            unit_amount: license.price * 100,
            product_data: { name: `${beat.title} (${license.name})`, description: `Licensed to ${artist}` },
          },
        },
      ],
      // Short window, so an open checkout cannot outlive an exclusive sale by much. Stripe's minimum is 30 minutes.
      expires_at: Math.floor(Date.now() / 1000) + 31 * 60,
      success_url: `${absoluteUrl(BEATS_SUCCESS_HREF)}?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: absoluteUrl(`${BEATS_HREF}?beat=${beat.slug}`),
      metadata,
      payment_intent_data: { metadata },
    })

    if (!session.url) return NextResponse.json({ error: 'Could not start checkout.' }, { status: 502 })
    return NextResponse.json({ url: session.url })
  } catch (error) {
    console.error('[Beats checkout] Stripe error', error)
    return NextResponse.json({ error: 'Could not start checkout. Try again in a moment.' }, { status: 502 })
  }
}
