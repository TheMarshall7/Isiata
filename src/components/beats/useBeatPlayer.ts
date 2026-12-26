'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { analytics } from '@/lib/analytics'
import { beatArtworkSrc, beatPreviewSrc, type Beat } from '@/lib/beats/beats'

export type PlayStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'error'
export type Levels = { bass: number; high: number }

const SILENT: Levels = { bass: 0, high: 0 }

/** What the phone's lock screen and the computer's media controls show while a beat plays. */
function showNowPlaying(beat: Beat) {
  if (!('mediaSession' in navigator)) return
  const artwork = beatArtworkSrc(beat)
  navigator.mediaSession.metadata = new MediaMetadata({
    title: beat.title,
    artist: 'ISIATA',
    album: `${beat.bpm} BPM, ${beat.key}`,
    artwork: artwork ? [{ src: new URL(artwork, window.location.origin).href, sizes: '1024x1024', type: 'image/jpeg' }] : [],
  })
}

/** One audio element shared by the whole page, so only one beat ever plays. */
export function useBeatPlayer(beats: Beat[]) {
  const [index, setIndex] = useState(0)
  const [status, setStatus] = useState<PlayStatus>('idle')
  /** 0 to 1, updated a few times a second. Use progressNow for smooth drawing. */
  const [progress, setProgress] = useState(0)

  const audioRef = useRef<HTMLAudioElement | null>(null)
  const ctxRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const bins = useRef(new Uint8Array(512))
  const indexRef = useRef(0)

  const getAudio = useCallback(() => {
    if (audioRef.current) return audioRef.current
    const audio = new Audio()
    audio.preload = 'none'
    audio.addEventListener('playing', () => setStatus('playing'))
    audio.addEventListener('waiting', () => setStatus('loading'))
    audio.addEventListener('pause', () => setStatus((s) => (s === 'error' ? s : 'paused')))
    audio.addEventListener('timeupdate', () => setProgress(audio.duration ? audio.currentTime / audio.duration : 0))
    audio.addEventListener('ended', () => {
      audio.currentTime = 0
      setProgress(0)
      setStatus('paused')
    })
    audio.addEventListener('error', () => setStatus('error'))
    audioRef.current = audio
    return audio
  }, [])

  const load = useCallback(
    (i: number) => {
      const audio = getAudio()
      const src = beatPreviewSrc(beats[i])
      if (audio.getAttribute('src') !== src) audio.src = src
      return audio
    },
    [beats, getAudio]
  )

  const play = useCallback(async () => {
    const beat = beats[indexRef.current]
    if (!beat) return
    const audio = load(indexRef.current)
    if (audio.error) audio.load()

    if (!ctxRef.current) {
      const ctx = new AudioContext()
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 1024
      analyser.smoothingTimeConstant = 0.75
      ctx.createMediaElementSource(audio).connect(analyser)
      analyser.connect(ctx.destination)
      ctxRef.current = ctx
      analyserRef.current = analyser
    }

    showNowPlaying(beat)
    setStatus('loading')
    analytics.playTrack(beat.slug, 'beats', beat.title)
    try {
      if (ctxRef.current.state !== 'running') await ctxRef.current.resume()
      await audio.play()
    } catch (error) {
      // Skipping to another beat interrupts the last one. That is not a failure.
      if ((error as DOMException).name !== 'AbortError') setStatus('error')
    }
  }, [beats, load])

  const toggle = useCallback(() => {
    const audio = getAudio()
    if (audio.getAttribute('src') && !audio.paused) audio.pause()
    else void play()
  }, [getAudio, play])

  const select = useCallback(
    (next: number, autoplay: boolean) => {
      const i = (next + beats.length) % beats.length
      if (i !== indexRef.current) {
        audioRef.current?.pause()
        indexRef.current = i
        setIndex(i)
        setProgress(0)
        setStatus('idle')
      }
      if (autoplay) void play()
    },
    [beats.length, play]
  )

  const seek = useCallback(
    (fraction: number) => {
      const audio = load(indexRef.current)
      const f = Math.min(0.995, Math.max(0, fraction))
      const seconds = f * (audio.duration || beats[indexRef.current].seconds)
      if (audio.readyState >= 1) audio.currentTime = seconds
      else {
        audio.addEventListener('loadedmetadata', () => (audio.currentTime = seconds), { once: true })
        audio.preload = 'auto'
        audio.load()
      }
      setProgress(f)
    },
    [beats, load]
  )

  // Lock screen and headphone buttons: skip between beats and drag the position.
  useEffect(() => {
    if (!('mediaSession' in navigator)) return
    const session = navigator.mediaSession
    const handlers: [MediaSessionAction, MediaSessionActionHandler][] = [
      ['play', () => void play()],
      ['pause', () => audioRef.current?.pause()],
      ['previoustrack', () => select(indexRef.current - 1, true)],
      ['nexttrack', () => select(indexRef.current + 1, true)],
      ['seekto', ({ seekTime }) => {
        const length = audioRef.current?.duration || beats[indexRef.current].seconds
        if (seekTime != null) seek(seekTime / length)
      }],
    ]
    const set = (action: MediaSessionAction, handler: MediaSessionActionHandler | null) => {
      try {
        session.setActionHandler(action, handler)
      } catch {
        // Older browsers don't know every action.
      }
    }
    handlers.forEach(([action, handler]) => set(action, handler))
    return () => handlers.forEach(([action]) => set(action, null))
  }, [beats, play, select, seek])

  const progressNow = useCallback(() => {
    const audio = audioRef.current
    return audio?.duration ? audio.currentTime / audio.duration : 0
  }, [])

  const levels = useCallback((): Levels => {
    const analyser = analyserRef.current
    if (!analyser || audioRef.current?.paused) return SILENT
    const data = bins.current
    analyser.getByteFrequencyData(data)
    const mean = (from: number, to: number) => {
      let sum = 0
      for (let i = from; i < to; i++) sum += data[i]
      return sum / (to - from) / 255
    }
    return { bass: mean(1, 5), high: mean(60, 220) }
  }, [])

  useEffect(
    () => () => {
      audioRef.current?.pause()
      audioRef.current?.removeAttribute('src')
      audioRef.current = null
      void ctxRef.current?.close()
      ctxRef.current = null
      if ('mediaSession' in navigator) navigator.mediaSession.metadata = null
    },
    []
  )

  return useMemo(
    () => ({ beats, index, beat: beats[index], status, progress, select, toggle, seek, progressNow, levels }),
    [beats, index, status, progress, select, toggle, seek, progressNow, levels]
  )
}

export type BeatPlayer = ReturnType<typeof useBeatPlayer>
