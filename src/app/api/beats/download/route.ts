import { NextRequest, NextResponse } from 'next/server'
import { getPaidBeatOrder, type BeatOrder } from '@/lib/beats/orders'

export const runtime = 'nodejs'

/** Sends a buyer to their files. The checkout session ID is the proof of purchase. */
export async function GET(request: NextRequest) {
  let order: BeatOrder | null
  try {
    order = await getPaidBeatOrder(request.nextUrl.searchParams.get('session_id'))
  } catch {
    return new NextResponse('I could not check your order just now. Your purchase is safe. Please try this link again in a few minutes.', {
      status: 503,
      headers: { 'Retry-After': '120' },
    })
  }
  if (!order?.fileUrl) {
    return new NextResponse('I could not find a paid order for this link. Reply to your receipt and I will sort it out.', {
      status: 404,
    })
  }
  return NextResponse.redirect(order.fileUrl, { status: 302, headers: { 'Cache-Control': 'private, no-store' } })
}
