import { fitTitle } from '@/components/beats/fit-title'
import type { Metadata } from 'next'
import Link from 'next/link'
import { Container } from '@/components/ui/Container'
import { BEATS_HREF, BEATS_SUCCESS_HREF, LICENSES } from '@/lib/beats/beats'
import { getPaidBeatOrder, type BeatOrder } from '@/lib/beats/orders'
import { CONTACT_INQUIRY_EMAIL } from '@/lib/contact/offerings'
import { buildPageMetadata } from '@/lib/seo/metadata'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = buildPageMetadata({
  title: 'Your beat',
  description: 'Download your licensed beat.',
  path: BEATS_SUCCESS_HREF,
  noIndex: true,
})

export default async function BeatSuccessPage(props: { searchParams: Promise<{ session_id?: string }> }) {
  const searchParams = await props.searchParams;
  let order: BeatOrder | null = null
  let unreachable = false
  try {
    order = await getPaidBeatOrder(searchParams.session_id)
  } catch {
    unreachable = true
  }
  const help = `mailto:${CONTACT_INQUIRY_EMAIL}?subject=${encodeURIComponent('Help with my beat order')}`

  return (
    <Container className="flex min-h-[100svh] items-center justify-center py-32">
      <div className="mx-auto w-full max-w-2xl text-center [container-type:inline-size]">
        <h1 className="font-display uppercase leading-tight text-gold" style={fitTitle(order?.beat.title ?? '', 'clamp(2.25rem, 7vw, 3.75rem)')}>
          {order ? `${order.beat.title} is ready` : unreachable ? 'I can’t check your order yet' : 'I can’t find that order'}
        </h1>
        <p className="mx-auto mt-6 max-w-md text-base leading-relaxed text-[#b8a890]">
          {order
            ? `${LICENSES[order.license].name}, paid in full. Save your files somewhere safe, and keep this page’s link so you can download them again.`
            : unreachable
              ? 'If you paid, your purchase is safe. The payment service is not answering right now. Refresh this page in a few minutes.'
              : 'If you just paid, wait a minute and refresh. If it still does not show, email me with your receipt and I will send your files.'}
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          {order?.fileUrl && (
            <a href={`/api/beats/download?session_id=${encodeURIComponent(searchParams.session_id!)}`} className="btn-primary">
              Download your files
              <iconify-icon icon="solar:download-minimalistic-linear" width="16" height="16" />
            </a>
          )}
          <a href={help} className={order?.fileUrl ? 'btn-secondary' : 'btn-primary'}>
            Email me
          </a>
          <Link href={BEATS_HREF} className="btn-secondary">
            Back to beats
          </Link>
        </div>
      </div>
    </Container>
  )
}
