import { NextRequest, NextResponse } from 'next/server'
import { GHL_NEWSLETTER_WEBHOOK_URL, NEWSLETTER_LEAD_NOTIFY_EMAIL } from '@/lib/constants'
import { formatNewsletterSource } from '@/lib/form-source-labels'
import { fetchWithTimeout } from '@/lib/fetch-with-timeout'

const FORMSUBMIT_URL = 'https://formsubmit.co'

type NewsletterPayload = {
  email: string
  name: string
  first_name: string
  last_name: string
  source: string
  timestamp: string
}

async function sendGhlWebhook(payload: NewsletterPayload) {
  if (!GHL_NEWSLETTER_WEBHOOK_URL) {
    throw new Error('No GHL_NEWSLETTER_WEBHOOK_URL set in lib/constants.ts')
  }

  const webhookRes = await fetchWithTimeout(GHL_NEWSLETTER_WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!webhookRes.ok) {
    throw new Error(`Webhook error ${webhookRes.status}: ${await webhookRes.text()}`)
  }
}

async function sendFormsubmitNotification(payload: NewsletterPayload) {
  const sourceLabel = formatNewsletterSource(payload.source)
  const formBody = new URLSearchParams({
    name: payload.name,
    email: payload.email,
    _subject: `[ISIATA Mailing List] ${sourceLabel}`,
    message: [
      `Source: ${sourceLabel}`,
      '',
      'New mailing list signup',
      '',
      `Email: ${payload.email}`,
      `Name: ${payload.name}`,
      `First name: ${payload.first_name}`,
      `Last name: ${payload.last_name}`,
      `Source slug: ${payload.source}`,
      `Time: ${payload.timestamp}`,
    ].join('\n'),
    _captcha: 'false',
  })

  const res = await fetchWithTimeout(`${FORMSUBMIT_URL}/${encodeURIComponent(NEWSLETTER_LEAD_NOTIFY_EMAIL)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: formBody.toString(),
  })

  if (!res.ok) {
    throw new Error(`Formsubmit error ${res.status}: ${await res.text()}`)
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, name, source } = body

    if (typeof email !== 'string' || !email.includes('@')) {
      return NextResponse.json(
        { error: 'Invalid email address' },
        { status: 400 }
      )
    }

    const fullName = (name || '').trim()
    const [firstName, ...lastParts] = fullName.split(/\s+/)
    const lastName = lastParts.join(' ') || fullName

    const payload: NewsletterPayload = {
      email,
      name: fullName || email,
      first_name: firstName || fullName || '',
      last_name: lastName || '',
      source: source || 'website_footer',
      timestamp: new Date().toISOString(),
    }

    const results = await Promise.allSettled([
      sendGhlWebhook(payload),
      sendFormsubmitNotification(payload),
    ])

    results.forEach((result, i) => {
      if (result.status === 'rejected') {
        console.error(`[Newsletter] ${i === 0 ? 'GHL list' : 'Email notification'} failed:`, result.reason)
      }
    })

    // One channel is enough to keep the signup. If both failed, the visitor needs to know.
    if (results.every((result) => result.status === 'rejected')) {
      return NextResponse.json(
        { error: 'That did not go through. Please try again in a minute.' },
        { status: 502 }
      )
    }

    return NextResponse.json(
      { success: true, message: 'Successfully subscribed' },
      { status: 200 }
    )
  } catch (error) {
    console.error('Newsletter signup error:', error)
    return NextResponse.json(
      { error: 'Failed to subscribe' },
      { status: 500 }
    )
  }
}
