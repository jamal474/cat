import { useCallback, useLayoutEffect, useRef } from 'react'

const EASE = 'cubic-bezier(0.2, 0.8, 0.2, 1)'
export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Makes the items of a list glide to where they belong when the list changes,
 * and fade out when they are removed. Give the list the returned ref, and every
 * item a data-glide with its id. The list has to be positioned (relative).
 *
 * `from(id, x, y)` starts the next glide of one item somewhere else: where it
 * was dropped, as a point on the screen.
 */
export function useGlide() {
  const list = useRef(null)
  const places = useRef(new Map())
  const width = useRef(0)
  const starts = useRef(new Map())

  // After every render, because anything can move the items
  useLayoutEffect(() => {
    const root = list.current
    const before = places.current
    const after = new Map()
    root?.querySelectorAll('[data-glide]').forEach((el) => {
      after.set(el.dataset.glide, { el, x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight })
    })
    // A resized window moves everything too, but that isn't a change to show
    const comparable = root && width.current === root.clientWidth
    places.current = after
    width.current = root?.clientWidth ?? 0
    const dropped = starts.current
    starts.current = new Map()
    if (!comparable || before.size === 0 || reducedMotion()) return

    after.forEach(({ el, x, y }, id) => {
      const old = before.get(id)
      if (!old) return
      let dx = old.x - x
      let dy = old.y - y
      if (dropped.has(id)) {
        const now = el.getBoundingClientRect()
        dx = dropped.get(id).x - now.left
        dy = dropped.get(id).y - now.top
      }
      if (Math.abs(dx) + Math.abs(dy) < 2) return
      el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 300, easing: EASE })
    })
    before.forEach(({ el, x, y, w, h }, id) => {
      if (after.has(id)) return
      const ghost = el.cloneNode(true)
      ghost.removeAttribute('data-glide')
      ghost.removeAttribute('id')
      ghost.querySelectorAll('[id]').forEach((n) => n.removeAttribute('id'))
      ghost.setAttribute('aria-hidden', 'true')
      ghost.inert = true
      Object.assign(ghost.style, { position: 'absolute', left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px`, margin: 0, pointerEvents: 'none', animation: 'none' })
      root.append(ghost)
      ghost.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(0.97)' }], { duration: 180, easing: 'ease-in', fill: 'forwards' })
        .finished.finally(() => ghost.remove())
    })
  })

  const from = useCallback((id, x, y) => { starts.current.set(id, { x, y }) }, [])
  return { list, from }
}

/**
 * Slides one highlight between the items of a menu or switch. The box gets the
 * place of the chosen item as CSS variables, which .slider::before follows.
 */
export function useSlider(chosen) {
  const box = useRef(null)
  const shown = useRef(false)

  const place = useCallback((slide) => {
    const root = box.current
    if (!root) return
    // Links that are hidden on this screen size have no width
    const el = [...root.querySelectorAll(chosen)].find((n) => n.offsetWidth > 0)
    const set = (name, value) => root.style.setProperty(`--slider-${name}`, value)
    set('time', slide && shown.current ? '0.22s' : '0s')
    set('opacity', el ? 1 : 0)
    shown.current = !!el
    if (!el) return
    set('x', `${el.offsetLeft}px`)
    set('y', `${el.offsetTop}px`)
    set('w', `${el.offsetWidth}px`)
    set('h', `${el.offsetHeight}px`)
  }, [chosen])

  useLayoutEffect(() => place(true))
  useLayoutEffect(() => {
    const observer = new ResizeObserver(() => place(false))
    observer.observe(box.current)
    return () => observer.disconnect()
  }, [place])
  return box
}
