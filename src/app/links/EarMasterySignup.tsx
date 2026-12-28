'use client'

import Link from 'next/link'
import { useState } from 'react'
import { EmailCapture } from '@/components/forms/EmailCapture'
import { InlineIcon } from '@/components/ui/InlineIcon'
import { setEarTrainerEmail } from '@/trainer/lib/access'

/** Joining the list opens Ear Mastery straight away, without asking for the email again. */
export function EarMasterySignup() {
  const [joined, setJoined] = useState(false)

  return (
    <section className="mt-12 text-center" aria-live="polite">
      <h2 className="mb-2 text-lg text-[#f3ede3]">{joined ? 'You’re in' : 'Train your ear, free'}</h2>
      <p className="mb-5 text-balance text-sm leading-relaxed text-[#d5c8b8]">
        {joined
          ? 'Ear Mastery is open for you now.'
          : 'Join the list and start Ear Mastery now. You’ll also hear new music, tools and garment drops first.'}
      </p>
      {joined ? (
        <Link
          href="/tools/training/ear-trainer"
          className="flex min-h-[3.5rem] w-full items-center justify-center gap-3 rounded-full border border-[#f0c681] bg-[#b7792a]/25 px-8 text-lg text-[#f0dfc8] transition-colors duration-300 hover:bg-[#b7792a]/40"
        >
          Start Ear Mastery
          <InlineIcon icon="solar:arrow-right-linear" size={20} color="#f0c681" />
        </Link>
      ) : (
        <EmailCapture
          source="links"
          buttonLabel="Join"
          className="items-center"
          onJoined={(email) => {
            setEarTrainerEmail(email)
            setJoined(true)
          }}
        />
      )}
    </section>
  )
}
