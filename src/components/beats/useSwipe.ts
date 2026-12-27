'use client'

import { useMemo, useRef } from 'react'
import { flushSync } from 'react-dom'

/** Movement before a touch counts as a swipe rather than a tap or a scroll. */
const SLOP = 8
/** Share of the width that commits a slow drag. */
const DISTANCE = 0.2
/** A flick commits at any length. Pixels per millisecond, measured over the last moments. */
const FLICK = 0.25
const RECENT_MS = 90

type Swipe = {
  id: number
  x: number
  y: number
  /** Where the track was when the finger landed. Not 0 when catching it mid-slide. */
  base: number
  dx: number
  locked: boolean
  trail: { x: number; at: number }[]
}

/**
 * Touch swipes left and right between pages, like a photo gallery.
 *
 * `data-swipe-track` follows the finger exactly. It holds the current page plus its two neighbours,
 * each one section width to the side. `data-swipe-fade` elements move along and fade.
 * The section needs `touch-action: pan-y` so the browser keeps up and down for scrolling.
 */
export function useSwipe(onSwipe: (by: 1 | -1) => void, enabled = true) {
  const swipe = useRef<Swipe | null>(null)
  const swipedAt = useRef(-1000)
  const latest = useRef({ onSwipe, enabled })
  latest.current = { onSwipe, enabled }

  return useMemo(() => {
    const find = (root: Element, name: string) => Array.from(root.querySelectorAll<HTMLElement>(`[data-swipe-${name}]`))
    const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const fadeAt = (x: number, width: number) => Math.max(0, 1 - Math.abs(x) / (width * 0.4))
    const offset = (root: Element) => {
      const track = find(root, 'track')[0]
      return track ? new DOMMatrix(getComputedStyle(track).transform).m41 : 0
    }
    const stop = (root: Element) =>
      [...find(root, 'track'), ...find(root, 'fade')].forEach((el) =>
        el.getAnimations().forEach((a) => a.id === 'swipe' && a.cancel())
      )
    const place = (root: Element, x: number) => {
      find(root, 'track').forEach((el) => (el.style.transform = x ? `translate3d(${x}px,0,0)` : ''))
      find(root, 'fade').forEach((el) => {
        el.style.transform = x ? `translate3d(${x * 0.5}px,0,0)` : ''
        el.style.opacity = x ? String(fadeAt(x, root.clientWidth)) : ''
      })
    }
    /** Slides everything home from x. A fast finger gets a fast slide. */
    const settle = (root: Element, x: number, speed: number) => {
      place(root, 0)
      if (still() || !x) return
      const timing = {
        id: 'swipe',
        duration: Math.min(460, Math.max(260, (Math.abs(x) / Math.max(0.6, speed)) * 1.6)),
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      }
      find(root, 'track').forEach((el) => el.animate([{ transform: `translate3d(${x}px,0,0)` }, { transform: 'none' }], timing))
      find(root, 'fade').forEach((el) =>
        el.animate([{ transform: `translate3d(${x * 0.5}px,0,0)`, opacity: fadeAt(x, root.clientWidth) }, { transform: 'none', opacity: 1 }], timing)
      )
    }
    /**
     * Moves to the next page without a jump: the new page is already on screen as a neighbour, so
     * once it becomes the current one, shift the track by a page and slide the rest of the way.
     */
    const go = (root: Element, by: 1 | -1, x = 0, speed = 1) => {
      flushSync(() => latest.current.onSwipe(by))
      settle(root, x + by * root.clientWidth, speed)
    }
    const finish = (e: React.PointerEvent, cancelled: boolean) => {
      const s = swipe.current
      if (!s || s.id !== e.pointerId) return
      swipe.current = null
      const root = e.currentTarget
      const x = s.base + s.dx
      if (!s.locked) {
        settle(root, x, 1)
        return
      }
      swipedAt.current = performance.now()
      const now = performance.now()
      const recent = s.trail.filter((p) => now - p.at < RECENT_MS)
      const velocity = recent.length > 1 ? (e.clientX - recent[0].x) / Math.max(8, now - recent[0].at) : 0
      const flicked = Math.abs(velocity) > FLICK
      // A flick decides by its direction, so flicking back cancels. Otherwise distance decides.
      const commit = !cancelled && (flicked ? velocity * s.dx > 0 : Math.abs(s.dx) > root.clientWidth * DISTANCE)
      if (commit) go(root, s.dx < 0 ? 1 : -1, x, Math.abs(velocity))
      else settle(root, x, Math.abs(velocity))
    }

    return {
      /** For buttons: the same slide without a finger. */
      slide: (from: Element, by: 1 | -1) => {
        const root = from.closest('[data-swipe-root]')
        if (!root) return
        const x = offset(root)
        stop(root)
        go(root, by, x)
      },
      handlers: {
        'data-swipe-root': true,
        onPointerDown: (e: React.PointerEvent) => {
          if (e.pointerType !== 'touch') return
          if (!e.isPrimary) {
            // A second finger means a pinch, not a swipe.
            const s = swipe.current
            swipe.current = null
            if (s) settle(e.currentTarget, s.base + s.dx, 1)
            return
          }
          if (!latest.current.enabled) return
          // Catch the track where it is, so quick swipes can follow each other.
          const base = offset(e.currentTarget)
          stop(e.currentTarget)
          place(e.currentTarget, base)
          swipe.current = { id: e.pointerId, x: e.clientX, y: e.clientY, base, dx: 0, locked: false, trail: [] }
        },
        onPointerMove: (e: React.PointerEvent) => {
          const s = swipe.current
          if (!s || s.id !== e.pointerId) return
          if (!s.locked) {
            const dx = Math.abs(e.clientX - s.x)
            const dy = Math.abs(e.clientY - s.y)
            if (Math.max(dx, dy) < SLOP) return
            // Thumbs move in an arc, so lean toward a swipe.
            if (dy > dx * 1.2) {
              swipe.current = null
              settle(e.currentTarget, s.base, 1)
              return
            }
            s.locked = true
            s.x = e.clientX // start from here, so it does not jump
          }
          s.dx = e.clientX - s.x
          s.trail.push({ x: e.clientX, at: performance.now() })
          if (s.trail.length > 12) s.trail.shift()
          if (!still()) place(e.currentTarget, s.base + s.dx)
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
      },
    }
  }, [])
}
