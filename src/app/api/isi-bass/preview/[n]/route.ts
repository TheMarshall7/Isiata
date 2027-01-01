import { NextRequest, NextResponse } from 'next/server'
import { ISI_BASS_PREVIEWS } from '@/lib/tools/isi-bass-previews'

export const runtime = 'nodejs'

/**
 * Four short, low-rate previews of the ISIATA 808s. They are not files in /public, there is
 * no URL that can be opened or saved from the address bar, and the page itself plays them
 * through the Web Audio API. Nothing stops someone recording their own speakers, but the
 * full samples are never on the site, and these are 4 seconds of mono at 22 kHz.
 */
export async function GET(request: NextRequest, props: { params: Promise<{ n: string }> }) {
  const params = await props.params;
  const index = Number(params.n) - 1
  const clip = Number.isInteger(index) ? ISI_BASS_PREVIEWS[index] : undefined
  if (!clip) return new NextResponse('Not found', { status: 404 })

  // Only the page's own script may ask for a clip: not the address bar, not another site.
  const site = request.headers.get('sec-fetch-site')
  if (site !== 'same-origin') return new NextResponse('Forbidden', { status: 403 })

  return new NextResponse(Buffer.from(clip, 'base64'), {
    headers: {
      'Content-Type': 'audio/mpeg',
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
