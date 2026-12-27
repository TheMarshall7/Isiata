import { Metadata } from 'next'
import { LegalPage, legalLink, type LegalSection } from '@/components/legal/LegalPage'
import { CONTACT_INQUIRY_EMAIL, CONTACT_INQUIRY_HREF } from '@/lib/contact/offerings'
import { buildPageMetadata } from '@/lib/seo/metadata'
import { SEO_PAGES } from '@/lib/seo/pages'

export const metadata: Metadata = buildPageMetadata(SEO_PAGES.legalPrivacy)

const SECTIONS: LegalSection[] = [
  {
    title: 'What I collect',
    body: [
      'When you join the list or ask to be told about a release: your email, your name if you give it, and which page you signed up on.',
      'When you apply for a build: your name, email, phone if you give it, links, and your answers about your music, audience and income.',
      'When you book a call: the details you enter in the calendar.',
      'When you buy: your order, name and email, and any other contact details the checkout asks for. Card details go to the payment provider, not to me.',
      'When you visit: basic technical information, such as your IP address and browser, which hosting services record to keep the site running and secure.',
    ],
  },
  {
    title: 'How I use it',
    body: [
      'To deliver what you bought, reply to you, run bookings and projects, send the updates you asked for, and fix or improve the site.',
      'I do not sell your information, and I do not give it to others for their own marketing.',
    ],
  },
  {
    title: 'Services that handle it for me',
    body: [
      'GoHighLevel (LeadConnector) holds my contact list and runs my emails, booking calendar and some checkouts. FormSubmit emails me when someone joins the list. Stripe and FastPayDirect process payments. Vercel and Cloudflare host and protect the site.',
      'Some images, audio and icons load from Google Cloud and Iconify, which receive your IP address when they do. Each of these services has its own privacy policy, and they may process information in other countries.',
    ],
  },
  {
    title: 'Analytics',
    body: [
      'I may use Google Analytics to see which pages people visit and which buttons they use. It sets cookies and shares usage information with Google. You can block it with your browser settings or Google’s opt-out add-on.',
    ],
  },
  {
    title: 'What is saved in your browser',
    body: [
      'Some tools, such as Ear Mastery, save your progress and settings in your own browser. Clearing your browser data removes them. The calendar, checkout and other embedded services may set their own cookies.',
    ],
  },
  {
    title: 'Emails',
    body: ['Every marketing email has an unsubscribe link. You can also ask me to take you off the list. I may still email you about something you bought or booked.'],
  },
  {
    title: 'How long I keep it',
    body: ['I keep list details until you unsubscribe or ask me to delete them. I keep order and project records for as long as I need them for support, accounting and legal reasons.'],
  },
  {
    title: 'Your choices',
    body: [
      <>
        You can ask to see, correct or delete the information I hold about you by emailing{' '}
        <a href={CONTACT_INQUIRY_HREF} className={legalLink}>
          {CONTACT_INQUIRY_EMAIL}
        </a>
        . Depending on where you live, the law may give you more rights, and I will respect them.
      </>,
    ],
  },
  {
    title: 'Children',
    body: ['This site is not aimed at children under 13, and I do not knowingly collect their information. If you think a child has sent me theirs, email me and I will delete it.'],
  },
  {
    title: 'Changes',
    body: ['If this policy changes, I will update it here and change the date at the top.'],
  },
]

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy"
      updated="December 27, 2026"
      intro="This explains what I collect when you use isiata.com, why, and who helps me handle it."
      sections={SECTIONS}
    />
  )
}
