import { Metadata } from 'next'
import Link from 'next/link'
import { LegalPage, legalLink, type LegalSection } from '@/components/legal/LegalPage'
import { CONTACT_INQUIRY_EMAIL, CONTACT_INQUIRY_HREF } from '@/lib/contact/offerings'
import { buildPageMetadata } from '@/lib/seo/metadata'
import { SEO_PAGES } from '@/lib/seo/pages'

export const metadata: Metadata = buildPageMetadata(SEO_PAGES.legalTerms)

const licensing = (
  <Link href="/legal/licensing" className={legalLink}>
    Licensing page
  </Link>
)

const SECTIONS: LegalSection[] = [
  {
    title: 'Agreeing to these terms',
    body: [
      'By using this site, buying something from it or booking work with me, you agree to these terms. If you do not agree, please do not use the site.',
      'If you and I sign a separate written agreement for a project, that agreement comes first wherever the two differ.',
    ],
  },
  {
    title: 'Prices and payment',
    body: [
      'Prices are in US dollars unless a page says otherwise. Any taxes are shown at checkout.',
      'Payments are handled by outside payment providers. I do not see or store your full card details.',
    ],
  },
  {
    title: 'Digital products and delivery',
    body: [
      'Sample packs, beats and other digital products are delivered online, by a download link or by email. If yours does not arrive, check your spam folder, then email me and I will sort it out.',
      'Where a product page says updates are included, they are sent to the email you used at checkout. I decide what goes into an update and when it is released.',
    ],
  },
  {
    title: 'Refunds',
    body: [
      'Sales of digital products are final, because the files cannot be returned once they are delivered. If a file is broken, or is not what the page described, email me and I will fix it or look at a refund case by case.',
      'Nothing here takes away refund or consumer rights the law gives you where you live.',
    ],
  },
  {
    title: 'What you can do with what you buy',
    body: [
      <>
        Buying a sound, beat or plugin gives you a license to use it. It does not transfer ownership. What each license allows
        is on the {licensing}, including the stream limits on melody layers and the 50% songwriting and publishing share I
        keep on beats.
      </>,
      'You may not resell, share or repackage the files themselves.',
    ],
  },
  {
    title: 'Plugins and early releases',
    body: [
      'Plugins marked “In beta” or “In the lab” are not on sale. Features, formats, prices and release dates can change, and some may never be released. Leaving your email is not an order and costs nothing.',
    ],
  },
  {
    title: 'Services: what we agree',
    body: [
      'For mixing, mastering, production, design, websites and business builds, we agree the scope, price and timeline in writing before I start. Work outside that scope is quoted separately.',
      'The timeline starts once I have your first payment and everything I need from you, such as files, access and direction. If feedback or files arrive late, the delivery date moves too.',
    ],
  },
  {
    title: 'Services: deposits and payment',
    body: [
      'Deposits are non-refundable. They hold your place and cover the work I do at the start. Where a price is split, the rest is due on the dates shown on the offer or in our agreement, and final files are released once the balance is paid.',
      'Credit from a smaller build counts toward a larger one if you upgrade within 60 days. After that it expires. The credit for a paid Teardown counts toward any build you book afterward.',
    ],
  },
  {
    title: 'Services: revisions and fixes',
    body: [
      'Unless we agree something different, each project includes 2 rounds of revisions. For music, that is 2 rounds per song.',
      'For business builds, tell me within 30 days of delivery if something does not work as described and I will fix it.',
    ],
  },
  {
    title: 'Services: ownership',
    body: [
      'You keep the rights to everything you send me. You confirm you have the right to use it, including any samples, images and lyrics.',
      'Who owns the finished work, and any songwriting or master share, is set out in our agreement for that project. Outside tools and services in a build, such as hosting, email or checkout, keep their own terms and fees.',
    ],
  },
  {
    title: 'No promised results',
    body: [
      'I deliver the work I describe. I cannot promise income, streams, followers, placements or sales. Calculators and examples on this site are illustrations, not forecasts.',
    ],
  },
  {
    title: 'Calls and bookings',
    body: [
      'If you cannot make a call, please reschedule through your confirmation or email me as early as you can.',
    ],
  },
  {
    title: 'Site content',
    body: [
      'The music, images, writing, fonts and design on this site belong to ISIATA or the artists shown. Please do not copy, sell or republish them, or use them to train AI systems, without written permission. Sharing a link is always fine.',
      'Do not try to break, overload or gain access to parts of the site that are not public.',
    ],
  },
  {
    title: 'Links to other sites',
    body: ['Some links go to services I do not run, such as streaming platforms and artist websites. Their terms apply there.'],
  },
  {
    title: 'Responsibility',
    body: [
      'The site and products are provided as they are. As far as the law allows, I am not responsible for indirect losses, such as lost profit or lost data, and my total responsibility for a purchase is limited to what you paid for it.',
    ],
  },
  {
    title: 'Changes',
    body: [
      'I may update these terms, and the date at the top will change when I do. The terms in place when you bought or booked are the ones that apply to that purchase.',
    ],
  },
  {
    title: 'Questions',
    body: [
      <>
        Email me at{' '}
        <a href={CONTACT_INQUIRY_HREF} className={legalLink}>
          {CONTACT_INQUIRY_EMAIL}
        </a>
        .
      </>,
    ],
  },
]

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms"
      updated="December 27, 2026"
      intro="These are the rules for using isiata.com, buying from it and working with me. “I” and “ISIATA” mean Isiata, who runs this site."
      sections={SECTIONS}
    />
  )
}
