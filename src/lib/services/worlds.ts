/**
 * Content for the World Building page. No prices or timelines here: every build is
 * tailored, and both are agreed on a call.
 *
 * Adding examples: put the files in /public/worlds/<offer-id>/ and then
 *  - Production: add a song to SONG_JOURNEYS with clips cut from the same moment.
 *  - Mastering: add pairs to MASTERING_EXAMPLES in lib/mix-master/page-content.ts.
 *  - Font Creation: set `image` on each entry in FONT_EXAMPLES.
 *  - Everything else: list files in that offer's `examples`.
 * Until then the page shows "coming soon".
 */
export type WorldId = 'sound' | 'design' | 'business'

export type WorldExample =
  | { kind: 'image'; src: string; title: string; caption?: string }
  | { kind: 'audio'; src: string; title: string; caption?: string }
  /** Brand booklets and other documents. Opens in a new tab. */
  | { kind: 'link'; href: string; title: string; caption?: string }

export type SongJourney = {
  title: string
  /** Square artist photo in /public. */
  image: string
  /** True when every clip is the same moment of the song, so switching keeps the listener's place. */
  synced: boolean
  stages: { label: string; note: string; icon: string; src: string }[]
}

export const SONG_JOURNEYS: SongJourney[] = [
  {
    title: 'My Beautiful Nightmare · Moqemae (chorus)',
    image: '/worlds/artists/moqemae.webp',
    synced: true,
    stages: [
      {
        label: 'Vocal idea',
        note: 'Just the voice: where the song starts.',
        icon: 'solar:microphone-2-linear',
        src: '/worlds/production/beautiful-nightmare-chorus-vocal.mp3',
      },
      {
        label: 'Instrumental',
        note: 'The production on its own.',
        icon: 'solar:music-note-slider-2-linear',
        src: '/worlds/production/beautiful-nightmare-chorus-instrumental.mp3',
      },
      {
        label: 'Full production',
        note: 'Voice and production together, finished and mastered.',
        icon: 'solar:vinyl-linear',
        src: '/worlds/production/beautiful-nightmare-chorus-full.mp3',
      },
    ],
  },
  {
    title: 'All For You · JOZY. (chorus)',
    image: '/worlds/artists/jozy.webp',
    synced: false,
    stages: [
      {
        label: 'Vocal idea',
        note: 'The chorus as a voice memo.',
        icon: 'solar:microphone-2-linear',
        src: '/worlds/production/all-for-you-idea.mp3',
      },
      {
        label: 'Full production',
        note: 'The same chorus on the finished record.',
        icon: 'solar:vinyl-linear',
        src: '/worlds/production/all-for-you-full.mp3',
      },
    ],
  },
]

export type FontExample = {
  name: string
  /** Specimen picture, e.g. '/worlds/font-creation/jozy.png'. */
  image?: string
  /** Typed live on the page. Only for a font the site itself loads. */
  live?: boolean
}

export const FONT_EXAMPLES: FontExample[] = [{ name: 'ISIATA', live: true }, { name: 'JOZY', image: '/worlds/font-creation/jozy.png' }, { name: 'MOQEMAE', image: '/worlds/font-creation/moqemae.png' }]

export type ClientSite = {
  name: string
  url: string
  /** Everything we made for this artist, including work outside the website. */
  work: string[]
}

export const CLIENT_SITES: ClientSite[] = [
  { name: 'JOZY', url: 'https://www.jozy.ca/', work: ['Website', 'Email signup', 'Tip checkout', 'Font creation', 'Production', 'Mixing'] },
  { name: 'Moqemae', url: 'https://moqemae.pages.dev/', work: ['Website', 'Font creation', 'Production', 'Mastering'] },
  { name: 'Jeremy Fox', url: 'https://jeremyfoxmusic.com/', work: ['Website', 'Mailing list'] },
]

export type WorldOffer = {
  id: string
  /** Kept here but left off the page, until its examples are ready. */
  hidden?: boolean
  name: string
  icon: string
  line: string
  includes: string[]
  examples: WorldExample[]
  /** An ordered walk-through shown under the list of what is included. */
  flow?: { title: string; steps: { icon: string; title: string; body: string }[] }
  /** A purpose-built example area in place of the standard grid. */
  showcase?: 'journey' | 'mix' | 'master' | 'fonts' | 'sites' | 'gallery'
}

export type World = {
  id: WorldId
  name: string
  line: string
  overlay: string
  offers: WorldOffer[]
}

const ALL_WORLDS: World[] = [
  {
    id: 'sound',
    name: 'Sound',
    line: 'The centre of your world. Everything you see grows out of what people hear.',
    overlay: '/brand/overlays/world-sound.webp',
    offers: [
      {
        id: 'production',
        name: 'Production',
        icon: 'solar:music-note-slider-2-linear',
        line: 'Original songs built around your voice, your story and your references.',
        includes: ['Original production', 'Sonic direction for your world', 'Production touch-ups on songs already in motion'],
        examples: [],
        showcase: 'journey',
      },
      {
        id: 'mixing',
        name: 'Mixing',
        icon: 'solar:tuning-2-linear',
        line: 'Every part gets its own space, so nothing fights the vocal and nothing gets lost.',
        includes: ['Balance and clarity', 'Vocal placement and cleanup', 'Width, depth and punch'],
        examples: [],
        showcase: 'mix',
      },
      {
        id: 'mastering',
        name: 'Mastering',
        icon: 'solar:soundwave-linear',
        line: 'The final polish that makes the record hold its own wherever it is played.',
        includes: ['Competitive level for streaming', 'Punch and dynamics kept intact', 'Final production files'],
        examples: [],
        showcase: 'master',
      },
    ],
  },
  {
    id: 'design',
    name: 'Design',
    line: 'The look of your world, made so people recognise you before they press play.',
    overlay: '/brand/overlays/world-design.webp',
    offers: [
      {
        id: 'font-creation',
        name: 'Font Creation',
        icon: 'solar:text-field-linear',
        line: 'A custom headline typeface that belongs to you.',
        includes: ['Lettering drawn for your identity', 'Uppercase letters, numbers and basic punctuation', 'Font files ready to use'],
        examples: [],
        showcase: 'fonts',
      },
      {
        id: 'brand-identity',
        name: 'Brand Identity',
        icon: 'solar:palette-linear',
        line: 'Your story turned into a visual language.',
        includes: ['Artist story', 'Logo', 'Colour palette', 'Visual direction'],
        examples: [
          { kind: 'image', src: '/worlds/brand-identity/visual-universe.webp', title: 'Visual universe', caption: 'ISIATA' },
          { kind: 'image', src: '/worlds/brand-identity/colour-palette.webp', title: 'Colour palette', caption: 'ISIATA' },
          { kind: 'image', src: '/worlds/brand-identity/logo.webp', title: 'Logo', caption: 'ISIATA' },
        ],
        showcase: 'gallery',
      },
      {
        id: 'booklets',
        hidden: true,
        name: 'Booklets & Lookbooks',
        icon: 'solar:book-2-linear',
        line: 'Your whole identity gathered in one place you can send to anyone.',
        includes: ['Interactive digital lookbook', 'Brand guidelines', 'A press-ready presentation of your world'],
        examples: [],
      },
    ],
  },
  {
    id: 'business',
    name: 'Business',
    line: 'The home your world lives in, and the system that keeps people close to it.',
    overlay: '/brand/overlays/world-business.webp',
    offers: [
      {
        id: 'business',
        name: 'Business',
        icon: 'solar:home-smile-linear',
        line: 'A custom artist website, with everything around it that turns listeners into a following and gets your products to them online.',
        includes: [
          'Custom website',
          'Booking enquiries',
          'Email signup',
          'Automatic follow-up',
          'Store and checkout',
          'Online product delivery',
          'Order and download emails',
          'Product and offer planning',
          'Your first product built and launched',
          'Release setup',
          'Offer and page copy',
          'Launch and content system',
        ],
        examples: [],
        showcase: 'sites',
        flow: {
          title: 'Delivered to your customers online',
          steps: [
            { icon: 'solar:cart-large-2-linear', title: 'They buy', body: 'Checkout on your own website.' },
            { icon: 'solar:letter-linear', title: 'It arrives', body: 'An email goes out automatically with their order.' },
            { icon: 'solar:download-minimalistic-linear', title: 'They download', body: 'Music, sample packs and other digital products, straight to their device.' },
            { icon: 'solar:users-group-rounded-linear', title: 'They stay close', body: 'Follow-up emails bring them back for what you release next.' },
          ],
        },
      },
    ],
  },
]

/** What the page shows. */
export const WORLDS: World[] = ALL_WORLDS.map((world) => ({ ...world, offers: world.offers.filter((o) => !o.hidden) }))
