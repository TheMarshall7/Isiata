'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * A few short audio previews. One plays at a time; pressing the playing one stops it.
 * Clips are fetched by script and played through the Web Audio API, so there is no audio
 * element or file URL on the page to right-click and save.
 */
export function SamplePads({ items, more }: { items: { label: string; src: string }[]; more?: string }) {
  const ctx = useRef<AudioContext | null>(null)
  const source = useRef<AudioBufferSourceNode | null>(null)
  const buffers = useRef(new Map<string, AudioBuffer>())
  const [playing, setPlaying] = useState<string | null>(null)
  const [failed, setFailed] = useState<string | null>(null)

  const stop = () => {
    const node = source.current
    source.current = null
    if (node) {
      node.onended = null
      try {
        node.stop()
      } catch {
        /* already stopped */
      }
    }
    setPlaying(null)
  }

  useEffect(
    () => () => {
      stop()
      void ctx.current?.close()
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )

  const toggle = async (src: string) => {
    if (playing === src) return stop()
    stop()
    setFailed(null)
    try {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      ctx.current ??= new Ctor()
      const audio = ctx.current
      if (audio.state === 'suspended') await audio.resume()

      let buffer = buffers.current.get(src)
      if (!buffer) {
        const response = await fetch(src, { cache: 'no-store' })
        if (!response.ok) throw new Error('preview unavailable')
        buffer = await audio.decodeAudioData(await response.arrayBuffer())
        buffers.current.set(src, buffer)
      }

      const node = audio.createBufferSource()
      node.buffer = buffer
      node.connect(audio.destination)
      node.onended = () => {
        if (source.current === node) {
          source.current = null
          setPlaying(null)
        }
      }
      source.current = node
      node.start()
      setPlaying(src)
    } catch {
      setPlaying(null)
      setFailed(src)
    }
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
      {items.map((item) => {
        const on = playing === item.src
        return (
          <button
            key={item.src}
            type="button"
            onClick={() => void toggle(item.src)}
            aria-pressed={on}
            className={`flex items-center justify-center gap-2 border px-3 py-3 text-xs uppercase tracking-widest transition-colors ${
              on
                ? 'border-orange-300/70 bg-orange-300/10 text-orange-100'
                : 'border-white/10 bg-white/[0.025] text-zinc-400 hover:border-white/30 hover:text-zinc-200'
            }`}
          >
            <iconify-icon icon={on ? 'solar:stop-bold' : 'solar:play-bold'} width="16" height="16" />
            {failed === item.src ? 'Try again' : item.label}
          </button>
        )
      })}
      {more ? (
        <div className="col-span-2 flex items-center justify-center px-3 py-3 text-[10px] uppercase tracking-[0.2em] text-zinc-600 sm:col-span-1">
          {more}
        </div>
      ) : null}
    </div>
  )
}
