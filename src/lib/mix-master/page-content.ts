/**
 * Before/after examples for the audio slider.
 * Both clips in a pair must be the same length and start at the same moment so the
 * slider can crossfade between them in sync. Make them with:
 *   node scripts/prepare-ab-clip.mjs --before <rough> --after <final> --out public/audio/mix-master/<id>
 * Set `after: null` while the final mix is still being made — the page shows it as in progress.
 */
export type ArtistSocial = { label: string; href: string; icon: string }

/** Measured live from the audio. Pick the ones that tell each song's story. */
export type TransformationStat = 'mud' | 'air' | 'presence' | 'punch' | 'width'

export type MixMasterExample = {
  id: string
  song: string
  artist: string
  /** Square photo in /public. Leave empty to show the artist's name as a monogram. */
  image?: string
  socials: ArtistSocial[]
  service: 'Mix + Master' | 'Master'
  before: string
  after: string | null
  beforeLabel: string
  afterLabel: string
  story: string
  work: string[]
  stats: TransformationStat[]
}

export const MIX_MASTER_EXAMPLES: MixMasterExample[] = [
  {
    id: 'lionel-richie',
    song: "I Ain't Lionel Richie",
    artist: 'JOZY.',
    image: '/worlds/artists/jozy.webp',
    socials: [{ label: 'Spotify', href: 'https://open.spotify.com/artist/7gwvQo5J74arTNKiGuZuVP', icon: 'mdi:spotify' }],
    service: 'Mix + Master',
    before: '/audio/mix-master/lionel-richie-before.mp3',
    after: '/audio/mix-master/lionel-richie-after.mp3',
    beforeLabel: 'Early bounce',
    afterLabel: 'Final mix & master',
    story: 'An acoustic record that was drowning in its own low end. We cleared the mud, pulled the voice forward and let the guitars breathe.',
    work: [
      'Cleared low-end build-up so the guitar and bass stop fighting',
      'Brought the vocal forward with presence, not volume',
      'Opened up the top end for air and detail',
      'Restored dynamics so every hit lands',
    ],
    stats: ['mud', 'presence', 'air', 'punch'],
  },
  {
    id: 'space-cadet',
    song: 'Space Cadet',
    artist: 'Jag Hulligan',
    image: '/worlds/artists/jag-hulligan.webp',
    socials: [],
    service: 'Mix + Master',
    before: '/audio/mix-master/space-cadet-before.mp3',
    after: '/audio/mix-master/space-cadet-after.mp3',
    beforeLabel: "Artist's own mix",
    afterLabel: 'Final mix & master',
    story: 'Jag sent stems and his own mix. We rebuilt it from the stems so the vocal sits on top and the record opens up wide.',
    work: [
      'Full mix from the original stems',
      'Vocal placement and cleanup',
      'Width and space so the record feels bigger',
      'Master for streaming',
    ],
    stats: ['mud', 'presence', 'air', 'width'],
  },
]

/**
 * Mastering before/after pairs, same shape as above with service: 'Master'.
 * Cut them with scripts/prepare-ab-clip.mjs. Empty shows "coming soon".
 */
export const MASTERING_EXAMPLES: MixMasterExample[] = [
  {
    id: 'master-beautiful-nightmare',
    song: 'My Beautiful Nightmare',
    artist: 'Moqemae',
    image: '/worlds/artists/moqemae.webp',
    socials: [],
    service: 'Master',
    before: '/audio/mastering/beautiful-nightmare-before.mp3',
    after: '/audio/mastering/beautiful-nightmare-after.mp3',
    beforeLabel: 'The mix',
    afterLabel: 'The master',
    story: 'The finished mix, then the master. Same moment of the song, so you hear only what mastering changed.',
    work: ['Final master from the mix'],
    stats: ['presence', 'air'],
  },
  {
    id: 'master-space-cadet',
    song: 'Space Cadet',
    artist: 'Jag Hulligan',
    image: '/worlds/artists/jag-hulligan.webp',
    socials: [],
    service: 'Master',
    before: '/audio/mastering/space-cadet-before.mp3',
    after: '/audio/mastering/space-cadet-after.mp3',
    beforeLabel: 'The mix',
    afterLabel: 'The master',
    story: 'The finished mix, then the master. Same moment of the song, so you hear only what mastering changed.',
    work: ['Final master from the mix'],
    stats: [],
  },
]
