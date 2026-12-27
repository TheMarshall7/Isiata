const NEWSLETTER_SOURCE_LABELS: Record<string, string> = {
  homepage: 'Homepage — Mailing List',
  about: 'Story — Mailing List',
  beats: 'Beats — First Collection Notify',
  footer: 'Footer — Mailing List',
  links: 'Links page — Mailing List',
  community: 'Community — Waitlist',
  garments: 'Objects / Garments — Notify',
  ear_trainer_gate: 'Ear Mastery — Access Gate',
  tsukuyomi_drum_engine: 'Tsukuyomi Drum Engine — Release Notify',
  website_footer: 'Website — Mailing List',
}

export function formatNewsletterSource(source: string): string {
  if (NEWSLETTER_SOURCE_LABELS[source]) {
    return NEWSLETTER_SOURCE_LABELS[source]
  }

  if (source.startsWith('garment-')) {
    const slug = source.slice('garment-'.length)
    return `Garment product page — ${slug}`
  }

  return `Mailing List — ${source}`
}
