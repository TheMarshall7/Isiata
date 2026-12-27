import 'server-only'
import Stripe from 'stripe'
import { getStripeSecretKey } from '@/lib/tools/tsukuyomi-checkout'
import { LICENSE_IDS, getBeat, isLicenseId, isLicenseOffered, type Beat, type LicenseId } from './beats'

/**
 * Selling and delivering beats.
 *
 * Each beat goes on sale once its private download links are set in the environment:
 *
 *   BEAT_FILE_<SLUG>_LEASE   WAV and MP3
 *   BEAT_FILE_<SLUG>_STEMS   WAV, MP3 and stems
 *   BEAT_FILE_<SLUG>_EXCLUSIVE   The same files with the exclusive license
 *
 * Until then the page offers an email request in place of the pay button. The links are only
 * handed out by /api/beats/download, after Stripe confirms the payment.
 */

export const BEAT_ORDER_PRODUCT = 'isiata-beats'

export function getBeatFileUrl(beat: Beat, license: LicenseId): string | undefined {
  const slug = beat.slug.toUpperCase().replace(/-/g, '_')
  return process.env[`BEAT_FILE_${slug}_${license.toUpperCase()}`]?.trim() || undefined
}

export function getLicensesOnSale(beat: Beat): LicenseId[] {
  if (beat.sold || !getStripeSecretKey()) return []
  return LICENSE_IDS.filter((id) => isLicenseOffered(beat, id) && getBeatFileUrl(beat, id))
}

/** True once someone has paid for the exclusive, even if the catalogue has not been updated yet. */
export async function isExclusiveSold(stripe: Stripe, beat: Beat): Promise<boolean> {
  const { data } = await stripe.paymentIntents.search({
    query: `metadata['product']:'${BEAT_ORDER_PRODUCT}' AND metadata['beat']:'${beat.slug}' AND metadata['license']:'exclusive' AND status:'succeeded'`,
    limit: 10,
    expand: ['data.latest_charge'],
  })
  return data.some((intent) => !(intent.latest_charge as Stripe.Charge | null)?.refunded)
}

export type BeatOrder = { beat: Beat; license: LicenseId; fileUrl?: string }

/**
 * Looks the order up in Stripe. Returns null unless it is a paid, unrefunded beat order.
 * Throws when Stripe cannot be reached, so a real buyer is never told their order does not exist.
 */
export async function getPaidBeatOrder(sessionId: unknown): Promise<BeatOrder | null> {
  const secretKey = getStripeSecretKey()
  if (!secretKey || typeof sessionId !== 'string' || !sessionId.startsWith('cs_')) return null

  try {
    const session = await new Stripe(secretKey).checkout.sessions.retrieve(sessionId, {
      expand: ['payment_intent.latest_charge'],
    })
    const { product, beat: slug, license } = session.metadata ?? {}
    const beat = getBeat(slug)
    if (product !== BEAT_ORDER_PRODUCT || session.payment_status !== 'paid') return null
    if (!beat || !isLicenseId(license)) return null

    const intent = session.payment_intent as Stripe.PaymentIntent | null
    if ((intent?.latest_charge as Stripe.Charge | null)?.refunded) return null

    return { beat, license, fileUrl: getBeatFileUrl(beat, license) }
  } catch (error) {
    console.error('[Beats] Could not look up order', error)
    // Stripe answered: there is no such order.
    if (error instanceof Stripe.errors.StripeInvalidRequestError) return null
    throw error
  }
}
