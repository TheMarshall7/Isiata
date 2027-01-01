'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

export type FocusBand = 'full' | 'low' | 'body' | 'vocal' | 'air'

export const FOCUS_BANDS: Record<FocusBand, { label: string; hint: string; hp: number; lp: number }> = {
  full: { label: 'Full song', hint: 'Everything', hp: 10, lp: 22000 },
  low: { label: 'Low end', hint: 'Kick, 808, bass', hp: 20, lp: 160 },
  body: { label: 'Body', hint: 'Warmth and weight', hp: 160, lp: 600 },
  vocal: { label: 'Vocal', hint: 'Voice and lyrics', hp: 250, lp: 4500 },
  air: { label: 'Air', hint: 'Shine and detail', hp: 7000, lp: 22000 },
}

export type ClipStats = {
  rms: number
  /** Level of the vocal range in the centre of the mix, quiet gaps ignored. Used for level matching. */
  vocalLevel: number
  width: number
  lowShare: number
  airShare: number
  presenceShare: number
  crestDb: number
}

export type LoadedPair = {
  before: AudioBuffer
  after: AudioBuffer
  beforePeaks: number[]
  afterPeaks: number[]
  beforeStats: ClipStats
  afterStats: ClipStats
  duration: number
}

type Chain = { trim: GainNode; analyser: AnalyserNode; xfade: GainNode }

type Engine = {
  ctx: AudioContext
  hp: BiquadFilterNode
  lp: BiquadFilterNode
  before: Chain
  after: Chain
  sources: AudioBufferSourceNode[]
  startedAt: number
  offset: number
}

const BAR_COUNT = 110

function computePeaks(buffer: AudioBuffer) {
  const channels = Array.from({ length: buffer.numberOfChannels }, (_, c) => buffer.getChannelData(c))
  const size = Math.floor(buffer.length / BAR_COUNT)
  const peaks: number[] = []
  for (let b = 0; b < BAR_COUNT; b++) {
    // RMS per bar reads closer to perceived level than a raw peak.
    let sum = 0
    let count = 0
    for (let i = b * size; i < (b + 1) * size; i += 8) {
      for (const data of channels) {
        sum += data[i] * data[i]
        count++
      }
    }
    peaks.push(Math.sqrt(sum / Math.max(1, count)))
  }
  return peaks
}

/** Rough tonal + dynamic fingerprint of a clip, measured in the browser from the decoded audio. */
function computeStats(buffer: AudioBuffer): ClipStats {
  const sr = buffer.sampleRate
  const L = buffer.getChannelData(0)
  const R = buffer.numberOfChannels > 1 ? buffer.getChannelData(1) : L
  const onePole = (fc: number) => {
    const a = Math.exp((-2 * Math.PI * fc) / sr)
    let y = 0
    return (v: number) => (y = (1 - a) * v + a * y)
  }
  const low1 = onePole(120)
  const low2 = onePole(120)
  const air1 = onePole(8000)
  const air2 = onePole(8000)
  const pres1 = onePole(2000)
  const pres2 = onePole(5000)
  // Vocal band: centre channel, roughly 300 Hz – 3.5 kHz (two poles each side).
  const vHp1 = onePole(300)
  const vHp2 = onePole(300)
  const vLp1 = onePole(3500)
  const vLp2 = onePole(3500)
  const FRAME = Math.round(sr * 0.05)
  const frames: number[] = []
  let frameSum = 0
  let frameN = 0
  let mid2 = 0
  let side2 = 0
  let low = 0
  let air = 0
  let pres = 0
  let peak = 0
  for (let i = 0; i < L.length; i++) {
    const l = L[i]
    const r = R[i]
    const m = (l + r) / 2
    const s = (l - r) / 2
    mid2 += m * m
    side2 += s * s
    const al = Math.abs(l)
    const ar = Math.abs(r)
    if (al > peak) peak = al
    if (ar > peak) peak = ar
    const lo = low2(low1(m))
    low += lo * lo
    const hi = m - air2(air1(m))
    air += hi * hi
    const pr = pres2(m) - pres1(m)
    pres += pr * pr
    const hpOnce = m - vHp1(m)
    const hp = hpOnce - vHp2(hpOnce)
    const v = vLp2(vLp1(hp))
    frameSum += v * v
    if (++frameN === FRAME) {
      frames.push(frameSum / FRAME)
      frameSum = 0
      frameN = 0
    }
  }
  // Ignore the quietest 40% of moments (gaps between lines) so the match follows the voice.
  const sorted = [...frames].sort((x, y) => x - y)
  const loud = sorted.slice(Math.floor(sorted.length * 0.4))
  const vocalLevel = Math.sqrt(loud.reduce((a, b) => a + b, 0) / Math.max(1, loud.length))
  const n = L.length
  const rms = Math.sqrt((mid2 + side2) / n)
  return {
    rms,
    vocalLevel,
    width: Math.sqrt(side2 / Math.max(1e-12, mid2)),
    lowShare: low / Math.max(1e-12, mid2),
    airShare: air / Math.max(1e-12, mid2),
    presenceShare: pres / Math.max(1e-12, mid2),
    crestDb: 20 * Math.log10(peak / Math.max(1e-9, rms)),
  }
}

/**
 * Which version is heard: the divider splits the timeline. Playhead left of it (white) is the
 * before, right of it (gold) is the after. A hard switch, never a blend.
 */
export function sideAt(divider: number, progressPct: number): 'before' | 'after' {
  if (divider <= 0) return 'after'
  if (divider >= 100) return 'before'
  return progressPct >= divider ? 'after' : 'before'
}

type Options = {
  beforeUrl: string
  afterUrl: string | null
  /** Divider position in % of the timeline. 0 = all after, 100 = all before. */
  divider: number
  matchVolume: boolean
  focus: FocusBand
}

/**
 * Two sample-locked looping sources (before + after) feeding one output.
 * Each side has a level-match trim and an analyser before the crossfade, so the
 * spectrum can show both versions at once while the listener hears the blend.
 */
export function useAbEngine({ beforeUrl, afterUrl, divider, matchVolume, focus }: Options) {
  const [pair, setPair] = useState<LoadedPair | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [playing, setPlaying] = useState(false)
  const [position, setPosition] = useState(0)

  const engineRef = useRef<Engine | null>(null)
  const rafRef = useRef<number | undefined>(undefined)
  const live = useRef({ divider, matchVolume, focus, pair })
  live.current = { divider, matchVolume, focus, pair }
  const sideRef = useRef<'before' | 'after' | null>(null)

  /** Playhead position in seconds, read from the audio clock. */
  const clockPosition = useCallback(() => {
    const engine = engineRef.current
    const p = live.current.pair
    if (!engine || !p) return 0
    if (!engine.sources.length) return engine.offset
    const elapsed = Math.max(0, engine.ctx.currentTime - engine.startedAt)
    return (engine.offset + elapsed) % p.duration
  }, [])

  /** Switch to whichever version the playhead is over. A ~5 ms ramp avoids a click. */
  const applySide = useCallback((instant = false) => {
    const engine = engineRef.current
    if (!engine) return
    const p = live.current.pair
    const pct = p ? (clockPosition() / p.duration) * 100 : 0
    const side = sideAt(live.current.divider, pct)
    if (!instant && side === sideRef.current) return
    sideRef.current = side
    const t = engine.ctx.currentTime
    const set = (param: AudioParam, v: number) =>
      instant ? param.setValueAtTime(v, t) : param.setTargetAtTime(v, t, 0.005)
    set(engine.before.xfade.gain, side === 'before' ? 1 : 0)
    set(engine.after.xfade.gain, side === 'after' ? 1 : 0)
  }, [clockPosition])

  const applyMix = useCallback((instant = false) => {
    const engine = engineRef.current
    if (!engine) return
    const { matchVolume: mv, focus: f, pair: p } = live.current
    const t = engine.ctx.currentTime
    const set = (param: AudioParam, v: number) =>
      instant ? param.setValueAtTime(v, t) : param.setTargetAtTime(v, t, 0.02)

    sideRef.current = null
    applySide(instant)

    let trimBefore = 1
    let trimAfter = 1
    if (mv && p) {
      // Match the vocals, not the whole song: that is what listeners set their volume by.
      const target = Math.min(p.beforeStats.vocalLevel, p.afterStats.vocalLevel)
      trimBefore = target / p.beforeStats.vocalLevel
      trimAfter = target / p.afterStats.vocalLevel
    }
    set(engine.before.trim.gain, trimBefore)
    set(engine.after.trim.gain, trimAfter)

    set(engine.hp.frequency, FOCUS_BANDS[f].hp)
    set(engine.lp.frequency, FOCUS_BANDS[f].lp)
  }, [applySide])

  const getEngine = useCallback(() => {
    if (engineRef.current) return engineRef.current
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    const ctx = new Ctx()
    const hp = ctx.createBiquadFilter()
    hp.type = 'highpass'
    hp.Q.value = 0.7
    const lp = ctx.createBiquadFilter()
    lp.type = 'lowpass'
    lp.Q.value = 0.7
    hp.connect(lp)
    lp.connect(ctx.destination)

    const chain = (): Chain => {
      const trim = ctx.createGain()
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 4096
      analyser.smoothingTimeConstant = 0.82
      const xfade = ctx.createGain()
      trim.connect(analyser)
      analyser.connect(xfade)
      xfade.connect(hp)
      return { trim, analyser, xfade }
    }

    engineRef.current = { ctx, hp, lp, before: chain(), after: chain(), sources: [], startedAt: 0, offset: 0 }
    applyMix(true)
    return engineRef.current
  }, [applyMix])

  const stopSources = useCallback(() => {
    const engine = engineRef.current
    if (!engine) return
    for (const s of engine.sources) {
      try {
        s.stop()
      } catch {
        /* already stopped */
      }
      s.disconnect()
    }
    engine.sources = []
  }, [])

  // Load + decode whenever the example changes.
  useEffect(() => {
    let cancelled = false
    stopSources()
    setPlaying(false)
    setPosition(0)
    setPair(null)
    setStatus('loading')
    if (engineRef.current) engineRef.current.offset = 0

    const decode = async (url: string) => {
      const res = await fetch(url)
      if (!res.ok) throw new Error(`${res.status} ${url}`)
      return getEngine().ctx.decodeAudioData(await res.arrayBuffer())
    }

    Promise.all([decode(beforeUrl), afterUrl ? decode(afterUrl) : null])
      .then(([before, decodedAfter]) => {
        if (cancelled) return
        const after = decodedAfter ?? before
        const beforeStats = computeStats(before)
        setPair({
          before,
          after,
          beforePeaks: computePeaks(before),
          afterPeaks: computePeaks(after),
          beforeStats,
          afterStats: decodedAfter ? computeStats(after) : beforeStats,
          duration: Math.min(before.duration, after.duration),
        })
        setStatus('ready')
      })
      .catch(() => {
        if (!cancelled) setStatus('error')
      })

    return () => {
      cancelled = true
    }
  }, [beforeUrl, afterUrl, getEngine, stopSources])

  useEffect(() => {
    applyMix()
  }, [divider, matchVolume, focus, pair, applyMix])

  const currentTime = clockPosition

  const startAt = useCallback(
    (offset: number) => {
      if (!pair) return
      const engine = getEngine()
      stopSources()
      const when = engine.ctx.currentTime + 0.03
      const legs: [AudioBuffer, Chain][] = [
        [pair.before, engine.before],
        [pair.after, engine.after],
      ]
      // Both sources start on the same clock tick, so they stay sample-locked.
      engine.sources = legs.map(([buffer, chain]) => {
        const src = engine.ctx.createBufferSource()
        src.buffer = buffer
        src.loop = true
        src.loopEnd = pair.duration
        src.connect(chain.trim)
        src.start(when, offset)
        return src
      })
      engine.offset = offset
      engine.startedAt = when
      applySide(true)
    },
    [pair, getEngine, stopSources, applySide]
  )

  const play = useCallback(async () => {
    if (!pair) return
    const engine = getEngine()
    if (engine.ctx.state === 'suspended') await engine.ctx.resume()
    if (!engine.sources.length) startAt(engine.offset)
    setPlaying(true)
  }, [pair, getEngine, startAt])

  const pause = useCallback(() => {
    const engine = engineRef.current
    if (!engine) return
    engine.offset = currentTime()
    stopSources()
    setPlaying(false)
  }, [currentTime, stopSources])

  const seek = useCallback(
    (fraction: number) => {
      if (!pair) return
      const offset = Math.max(0, Math.min(0.999, fraction)) * pair.duration
      if (playing) startAt(offset)
      else if (engineRef.current) {
        engineRef.current.offset = offset
        applySide(true)
      }
      setPosition(offset)
    },
    [pair, playing, startAt, applySide]
  )

  useEffect(() => {
    if (!playing) return
    const tick = () => {
      applySide()
      setPosition(currentTime())
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [playing, currentTime, applySide])

  useEffect(
    () => () => {
      stopSources()
      engineRef.current?.ctx.close()
      engineRef.current = null
    },
    [stopSources]
  )

  const analysers = useCallback(() => {
    const engine = engineRef.current
    return engine ? { before: engine.before.analyser, after: engine.after.analyser, sampleRate: engine.ctx.sampleRate } : null
  }, [])

  return { pair, status, playing, position, play, pause, seek, analysers }
}
