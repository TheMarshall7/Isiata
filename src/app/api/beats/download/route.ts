import { NextRequest, NextResponse } from 'next/server'
import { getPaidBeatOrder } from '@/lib/beats/orders'

export const runtime = 'nodejs'

/** Sends a buyer to their files. The checkout session ID is the proof of purchase. */
export async function GET(request: NextRequest) {
  const order = await getPaidBeatOrder(request.nextUrl.searchParams.get('session_id'))
  if (!order?.fileUrl) {
    return new NextResponse('We could not find a paid order for this link. Reply to your receipt and we will sort it out.', {
      status: 404,
    })
  }
  return NextResponse.redirect(order.fileUrl, { status: 302, headers: { 'Cache-Control': 'private, no-store' } })
}
