'use client'

import { useMemo, useRef } from 'react'

/** Movement before a touch counts as a swipe rather than a tap or a scroll. */
const SLOP = 10
const DISTANCE = 56
/** A quick flick can be shorter. Pixels per millisecond. */
const FLICK = 0.45

type Swipe = { id: number; x: number; y: number; at: number; dx: number; locked: boolean }

/**
 * Touch swipes left and right. Anything inside the element marked `data-swipe` follows the finger.
 * The element needs `touch-action: pan-y` so the browser keeps up and down for scrolling.
 */
export function useSwipe(onSwipe: (by: 1 | -1) => void, enabled = true) {
  const swipe = useRef<Swipe | null>(null)
  const swipedAt = useRef(0)
  const latest = useRef({ onSwipe, enabled })
  latest.current = { onSwipe, enabled }

  return useMemo(() => {
    const movers = (e: React.PointerEvent) => Array.from(e.currentTarget.querySelectorAll<HTMLElement>('[data-swipe]'))
    const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const place = (el: HTMLElement, dx: number) => {
      el.style.transform = dx ? `translateX(${dx}px)` : ''
      el.style.opacity = dx ? String(Math.max(0.35, 1 - Math.abs(dx) / 260)) : ''
    }
    const settle = (el: HTMLElement, from: number, opacity: number) => {
      place(el, 0)
      if (still()) return
      el.animate([{ transform: `translateX(${from}px)`, opacity }, { transform: 'none', opacity: 1 }], {
        duration: 420,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      })
    }
    const finish = (e: React.PointerEvent, cancelled: boolean) => {
      const s = swipe.current
      if (!s || s.id !== e.pointerId) return
      swipe.current = null
      if (!s.locked) return
      swipedAt.current = performance.now()
      const speed = Math.abs(s.dx) / Math.max(1, performance.now() - s.at)
      const commit = !cancelled && (Math.abs(s.dx) > DISTANCE || (speed > FLICK && Math.abs(s.dx) > 24))
      const by = s.dx < 0 ? 1 : -1
      if (commit) latest.current.onSwipe(by)
      // The next beat arrives from the side it was pulled from. A short swipe springs back.
      movers(e).forEach((el) => settle(el, commit ? by * 90 : s.dx * 0.6, commit ? 0 : 0.8))
    }

    return {
      onPointerDown: (e: React.PointerEvent) => {
        if (e.pointerType !== 'touch' || !e.isPrimary || !latest.current.enabled) return
        swipe.current = { id: e.pointerId, x: e.clientX, y: e.clientY, at: performance.now(), dx: 0, locked: false }
      },
      onPointerMove: (e: React.PointerEvent) => {
        const s = swipe.current
        if (!s || s.id !== e.pointerId) return
        s.dx = e.clientX - s.x
        if (!s.locked) {
          const dy = Math.abs(e.clientY - s.y)
          if (Math.max(Math.abs(s.dx), dy) < SLOP) return
          if (dy > Math.abs(s.dx)) {
            swipe.current = null
            return
          }
          s.locked = true
        }
        if (!still()) movers(e).forEach((el) => place(el, s.dx * 0.6))
      },
      onPointerUp: (e: React.PointerEvent) => finish(e, false),
      onPointerCancel: (e: React.PointerEvent) => finish(e, true),
      // Letting go over the cover must not also press play.
      onClickCapture: (e: React.MouseEvent) => {
        if (performance.now() - swipedAt.current < 350) {
          e.preventDefault()
          e.stopPropagation()
        }
      },
    }
  }, [])
}
