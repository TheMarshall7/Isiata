import type { PageMetadataInput } from '@/lib/seo/metadata'
import { ISIATA_LOGO_URL, SITE_CONFIG } from '@/lib/constants'

/** SEO-optimized meta copy per route (not visible on page). */
export const SEO_PAGES = {
  home: {
    title: 'ISIATA — Music, Tools and Artist Worlds',
    description:
      SITE_CONFIG.description,
    path: '/',
    keywords: [
      'ISIATA',
      'music producer',
      'VST3 plugins',
      'Tsukuyomi Drum Engine',
      'sample packs',
      'limited garments',
      'artist business systems',
      'creative universe',
    ],
  },
  sound: {
    title: 'Listen — Songs, EPs and Singles by Isiata',
    description:
      'Music from Isiata meant to change how you feel. Releases including the THEY MIGHT BE MAD EP, singles, and visual media.',
    path: '/sound',
    keywords: ['ISIATA music', 'THEY MIGHT BE MAD', 'hip hop EP', 'music releases', 'discography'],
  },
  beats: {
    title: 'Beats — License Original Instrumentals',
    description:
      'Original instrumentals by Isiata. Hear a 50 second preview, then license the beat: lease, lease with stems, or exclusive.',
    path: '/beats',
    keywords: ['beats for lease', 'buy beats online', 'exclusive beats', 'beat lease with stems', 'hip hop instrumentals', 'ISIATA'],
  },
  objects: {
    title: 'Garments — Limited Drops and Archive',
    description:
      'Garments as artifacts of the Isiata universe. Limited runs worn as character, then archived.',
    path: '/objects',
    keywords: ['ISIATA garments', 'limited fashion drops', 'streetwear', 'Champion tee', 'archive'],
  },
  tools: {
    title: 'Tools — Drums, Plugins and Free Training',
    description:
      'Plugins, sample packs, and free tools for producers: the Tsukuyomi Drum Engine, effects, analog EQ, compressors, Ear Mastery, and the Producer Toolbox.',
    path: '/tools',
    keywords: [
      'producer tools',
      'VST3 plugins',
      'drum plugin',
      'drum sample pack',
      'ear training',
      'music production',
      'beat making tools',
    ],
  },
  toolbox: {
    title: 'Producer Toolbox — Free Music Production Resources',
    description:
      'Free producer toolbox with curated music production resources, guides, and utilities for beat makers and artists.',
    path: '/tools/toolbox',
    keywords: ['producer toolbox', 'free music production resources', 'beat making guides'],
  },
  earTrainer: {
    title: 'Ear Mastery — Free Ear Training for Producers',
    description:
      'Free ear training for music producers. Practice intervals, chords, and melody by ear. Level up your production skills with daily challenges.',
    path: '/tools/training/ear-trainer',
    keywords: [
      'ear training',
      'music theory',
      'interval training',
      'producer ear training',
      'free music training',
    ],
  },
  drumBundle: {
    title: 'Tsukuyomi Drums — 1,000+ Sound Drum Kit',
    description:
      'Premium drum sample pack with kicks, 808s, snares, hats, and percussion. High-quality WAV files for FL Studio, Ableton, Logic Pro, and more.',
    path: '/tools/sample-packs/tsukuyomi-drum-bundle',
    keywords: [
      'drum sample pack',
      'Tsukuyomi',
      '808 samples',
      'trap drums',
      'hip hop drum kit',
      'WAV samples',
    ],
  },
  drumEngine: {
    title: 'Tsukuyomi Drum Engine | 16 Pad Drum Instrument',
    description:
      'In beta. Sixteen pads, a human sequencer, mix, character, and finish in one window. Load a sound, build a groove, leave with a drum track. VST3, AAX and Standalone for Windows.',
    path: '/tools/tsukuyomi-drum-engine',
    keywords: [
      'Tsukuyomi Drum Engine',
      'drum plugin',
      'drum instrument',
      'drum sequencer',
      'VST3 drum instrument',
      'standalone drum instrument',
      'music production',
    ],
  },

  services: {
    title: 'Work With Me — Sound, Design and Business for Artists',
    description:
      'I help artists build their worlds: production, mixing and mastering, world building and visual identity, websites, automations, lead magnets and full artist systems.',
    path: '/services',
    keywords: [
      'mixing and mastering',
      'online mastering',
      'mix and master service',
      'hip hop mixing',
      'vocal mixing',
      'ISIATA',
    ],
  },
  servicesBusiness: {
    title: 'Business Services — Brand, Store and Artist Business Builds',
    description:
      'Paid Teardown, Brand and Lookbook Starter, Business Starter, the Artist Business System and a group cohort. Brand, store, email and products built for independent artists.',
    path: '/services/business',
    keywords: ['artist brand identity', 'music artist website and store', 'artist lookbook', 'artist business system', 'ISIATA'],
  },
  systems: {
    title: 'The Artist Business System — Your Music Business, Built in 30 Days',
    description:
      'A done-for-you business build for independent artists: brand, storefront, products, email capture and launch infrastructure, designed and launch-ready in 30 days.',
    path: '/services/business/artist-business-system',
    image: ISIATA_LOGO_URL,
    keywords: [
      'artist business system',
      'artist business infrastructure',
      'music producer storefront',
      'digital products for musicians',
      'ISIATA',
    ],
  },
  systemsArchitecture: {
    title: 'Systems Architecture — How ISIATA Infrastructure Works',
    description:
      'Interactive map of ISIATA systems architecture: capture, organize, convert, deliver, retain, and measure. See how the machine reconfigures for artists, producers, and agencies.',
    path: '/systems/architecture',
    image: ISIATA_LOGO_URL,
    keywords: [
      'artist business architecture',
      'music producer CRM architecture',
      'creative operating system',
      'ISIATA systems',
    ],
  },
  contact: {
    title: 'Contact — Send a Message or Book a Call',
    description:
      'Book creative direction, mixing, session work, coaching, live performance, or a full artist business build.',
    path: '/contact',
    keywords: [
      'book music producer',
      'mixing services',
      'creative direction',
      'artist coaching',
      'session booking',
    ],
  },
  contactBooking: {
    title: 'Book a Call With Isiata',
    description:
      'Pick a time to talk about your song, your look or your business. Tell me what you are making and I will tell you how I can help.',
    path: '/contact/booking',
    keywords: ['book producer session', 'schedule mixing', 'artist booking calendar'],
  },
  contactInquiry: {
    title: 'General Inquiry — Questions & Collaborations',
    description:
      'Send me a message about music, tools, garments or working together. I read every one.',
    path: '/contact/inquiry',
    keywords: ['contact ISIATA', 'music collaboration inquiry', 'general inquiry'],
  },
  explore: {
    title: 'Explore — Sound, Garments, Tools & Systems',
    description:
      'Enter the Isiata universe across music, garments, tools, and systems. Different manifestations of one creative philosophy.',
    path: '/explore',
    keywords: ['explore ISIATA', 'creative universe'],
  },
  community: {
    title: 'Community — Join the ISIATA Mailing List',
    description:
      'Join the ISIATA community for early access to drops, releases, tools, and news. Get notified before the public.',
    path: '/community',
    keywords: ['ISIATA newsletter', 'music community', 'drop notifications'],
  },
  about: {
    title: 'Story — Who Isiata Is',
    description:
      'Artist and producer. I look past the surface of things and turn what I find into music, instruments and artist worlds.',
    path: '/about',
    keywords: ['about ISIATA', 'creative universe', 'music and fashion'],
  },
  archive: {
    title: 'Archive — Past Releases & Sold-Out Drops',
    description:
      'Archive of past ISIATA sound releases, garment drops, and tools. Documented history of limited runs and sold-out objects.',
    path: '/archive',
    keywords: ['ISIATA archive', 'sold out drops', 'past releases'],
  },
  links: {
    title: 'Links — Music, Beats, Tools and Booking',
    description: 'Everything from Isiata in one place: music, beats, Tsukuyomi Drums, free producer tools and booking.',
    path: '/links',
  },
  legalTerms: {
    title: 'Terms of Service',
    description: 'Terms of service for ISIATA website, products, tools, and services.',
    path: '/legal/terms',
  },
  legalPrivacy: {
    title: 'Privacy Policy',
    description: 'Privacy policy for ISIATA. How I collect, use, and protect your information.',
    path: '/legal/privacy',
  },
  legalLicensing: {
    title: 'Licensing',
    description: 'Licensing terms for ISIATA sample packs, tools, and digital products.',
    path: '/legal/licensing',
  },
  checkoutOrder: {
    title: 'Checkout',
    description: 'Complete your ISIATA purchase.',
    path: '/tools/checkout/order',
    noIndex: true,
  },
} as const satisfies Record<string, PageMetadataInput & { keywords?: string[]; noIndex?: boolean }>

export function garmentMeta(slug: string, title: string, description: string, image: string) {
  const shortDesc = description.length > 155 ? `${description.slice(0, 152)}...` : description
  return {
    title: `${title} — Limited ISIATA Garment`,
    description: shortDesc,
    path: `/objects/${slug}`,
    image,
    imageAlt: `${title} — ISIATA Garments`,
    keywords: ['ISIATA garments', title, 'limited drop', 'archive fashion'],
  } satisfies PageMetadataInput & { keywords?: string[] }
}

export function systemTierMeta(
  slug: string,
  name: string,
  tagline: string,
  outcome: string,
  heroImage: string,
  isScoped?: boolean
) {
  return {
    title: isScoped
      ? `${name} — Custom Artist Business System`
      : `${name} — Artist Business System`,
    description: `${tagline} ${outcome}`.slice(0, 160),
    path: `/systems/${slug}`,
    image: heroImage,
    imageAlt: `${name} — ISIATA Systems`,
    keywords: isScoped
      ? [name, 'custom artist business system', 'bespoke CRM', 'scoped systems build']
      : [name, 'artist business system', 'music producer CRM', 'booking automation'],
  } satisfies PageMetadataInput & { keywords?: string[] }
}
