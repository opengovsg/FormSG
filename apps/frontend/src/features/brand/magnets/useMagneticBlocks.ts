import { useEffect, useRef, useState } from 'react'

import {
  Box,
  Connection,
  findSnap,
  fits,
  Point,
  shift,
  Snap,
} from './placement'

const zero = { x: 0, y: 0 }
const centre = ({ x, y, width, height }: Box) => ({
  x: x + width / 2,
  y: y + height / 2,
})
const delta = ({ clientX: x, clientY: y }: MouseEvent | Touch) => ({ x, y })
const pixels = ({ x, y }: Point) => x + 'px ' + y + 'px'
const clamp = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(max, v))

function tiles(root: HTMLElement) {
  return Array.from(root.querySelectorAll<HTMLElement>('[data-magnet]')).filter(
    (el) => el.offsetWidth && el.offsetHeight,
  )
}

function protectedBoxes(root: HTMLElement): Box[] {
  const rects = Array.from(
    root.querySelectorAll(
      'button:not(.brand-arrange), a, input, [data-magnet-protect], [role=button]',
    ),
  ).flatMap((el) => Array.from(el.getClientRects()))
  // Protect actual lines rather than their full-width parent boxes.
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const range = document.createRange()
  while (walker.nextNode()) {
    const text = walker.currentNode
    if (
      !text.nodeValue?.trim() ||
      text.parentElement?.closest(
        'svg, style, script, [data-magnet], [data-magnet-protect]',
      )
    )
      continue
    range.selectNodeContents(text)
    rects.push(...range.getClientRects())
  }
  return rects
}

function createMagnets(
  root: HTMLElement,
  onChange: (moved: boolean) => void,
  onSelect: (names: string[], name: string) => void,
) {
  const abort = new AbortController()
  const { signal } = abort
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const positions = new Map<HTMLElement, Point>()
  const animations = new Map<HTMLElement, Animation>()

  function place(el: HTMLElement, offset: Point, duration = 0) {
    if (duration && !reduced.matches && el.animate) {
      const from = getComputedStyle(el).translate
      animations.get(el)?.cancel()
      const animation = el.animate(
        [{ translate: from }, { translate: pixels(offset) }],
        { duration, easing: 'cubic-bezier(.2,.75,.3,1)' },
      )
      animations.set(el, animation)
    }
    if (offset.x || offset.y)
      el.style.setProperty('--magnet-offset', pixels(offset))
    else el.style.removeProperty('--magnet-offset')
  }

  // Keep the real node (in particular the animated lock) in the React tree.
  // All measurements use one unrotated snapshot, adjusted for page scrolling.
  function prepare(name: string) {
    root.dataset.dragging = ''
    animations.forEach((animation) => animation.cancel())
    animations.clear()
    const blocks = tiles(root).map((el) => {
      const { x, y, width, height } = el.getBoundingClientRect()
      return {
        el,
        hero: !!el.closest('.v6b-hero'),
        name: el.dataset.magnet!,
        x,
        y,
        width,
        height,
      }
    })
    const moving = blocks.find((b) => b.name === name)
    if (!moving) {
      root.removeAttribute('data-dragging')
      return undefined
    }
    const field = moving.el.hasAttribute('data-form-field') ? moving : undefined
    const slot = field?.el.parentElement?.querySelector('[data-slot]')
    // Firefox includes the slot's SVG stroke in its bounds. Align centres.
    const slotOffset =
      field && slot
        ? shift(centre(field), centre(slot.getBoundingClientRect()))
        : undefined
    let inSlot = false
    const targets = blocks.filter((b) => b !== moving)
    const bounds = root.getBoundingClientRect()
    const obstacles: Box[] = [...targets, ...protectedBoxes(root)]
    // Hero blocks can reuse each other's vacated spaces. Elsewhere keep
    // original positions reserved so small illustrations can return home.
    for (const block of targets) {
      const p = positions.get(block.el)
      if (p && !block.hero) obstacles.push({ ...block, ...shift(p, block) })
    }
    const layout = {
      moving,
      targets,
      bounds,
      obstacles,
    }
    let snap: Snap | undefined
    let receiver: HTMLElement | undefined
    const mark = (offset: Point, duration = 0) => {
      const { el } = moving
      const prev = positions.get(el) ?? zero
      el.dataset.held = ''
      place(el, { x: prev.x + offset.x, y: prev.y + offset.y }, duration)
    }
    return {
      name,
      draw(offset: Point) {
        const prev = snap
        const wasInSlot = inSlot
        inSlot =
          !!slotOffset &&
          !!field &&
          Math.hypot(offset.x - slotOffset.x, offset.y - slotOffset.y) <=
            Math.min(field.width * 0.4, inSlot ? 58 : 46)
        snap = inSlot ? undefined : findSnap(layout, offset, prev)
        const changed =
          wasInSlot !== inSlot ||
          prev?.source !== snap?.source ||
          prev?.target !== snap?.target ||
          prev?.side !== snap?.side
        const block = moving
        offset.x = clamp(
          offset.x,
          bounds.left - block.x,
          bounds.right - block.x - block.width,
        )
        offset.y = clamp(
          offset.y,
          bounds.top - block.y,
          bounds.bottom - block.y - block.height,
        )
        if (changed) {
          receiver?.removeAttribute('data-receiving')
          receiver = targets.find(({ name }) => name === snap?.target)?.el
          if (receiver && snap) receiver.dataset.receiving = snap.side
        }
        mark(
          (inSlot && slotOffset) || snap?.offset || offset,
          changed ? (snap ? 210 : 110) : 0,
        )
      },
      finish(action: 'cancel' | 'drop' | 'slot' | 'home' | Connection) {
        receiver?.removeAttribute('data-receiving')
        if (action === 'slot') inSlot = !!slotOffset && fits(layout, slotOffset)
        if (typeof action !== 'string') snap = findSnap(layout, action)
        const now = root.getBoundingClientRect()
        const { x: dx, y: dy } = shift(bounds, now)
        const destination = inSlot ? slotOffset : snap?.offset
        const prev = positions.get(moving.el) ?? zero
        const proposed = destination ?? { x: -prev.x, y: -prev.y }
        // Re-read controls after scrolling and asynchronous layout changes.
        const fresh = {
          ...layout,
          bounds: now,
          moving: { ...moving, x: moving.x + dx, y: moving.y + dy },
          obstacles: [
            ...protectedBoxes(root),
            ...targets.map(({ el }) => el.getBoundingClientRect()),
          ],
        }
        const cancel =
          action === 'cancel' ||
          now.width !== bounds.width ||
          now.height !== bounds.height ||
          !fits(fresh, proposed)
        const commit =
          !cancel &&
          (!!snap ||
            (action === 'slot' && inSlot) ||
            action === 'drop' ||
            action === 'home')
        const { el } = moving
        el.removeAttribute('data-held')

        const offset = !commit
          ? prev
          : destination
            ? { x: prev.x + destination.x, y: prev.y + destination.y }
            : zero
        if (offset.x || offset.y) positions.set(el, offset)
        else positions.delete(el)
        el.toggleAttribute('data-placed', positions.has(el))
        if (!snap || cancel) animations.get(el)?.cancel()
        place(el, offset, action === 'drop' && !snap ? 290 : 0)
        root.removeAttribute('data-dragging')
        onChange(positions.size > 0)
        return commit && (!!snap || inSlot || action === 'home')
      },
    }
  }

  let active:
    | {
        el: HTMLElement
        secondary: boolean
        id: number
        start: Point
        current: Point
        scroll: number
        drag: NonNullable<ReturnType<typeof prepare>>
        started: boolean
      }
    | undefined
  let frame = 0
  let hold: { timer: number; start: Point; name: string } | undefined
  let touchTarget: HTMLElement | undefined
  function onMove(e: TouchEvent) {
    if (e.touches.length !== 1 || !e.cancelable) return cancel()
    const point = delta(e.touches[0])
    if (hold && Math.hypot(point.x - hold.start.x, point.y - hold.start.y) > 7)
      cancelHold()
    if (active?.id !== -1) return
    e.preventDefault()
    move(point)
  }
  function cancelHold() {
    touchTarget?.removeEventListener('touchmove', onMove)
    touchTarget = undefined
    window.clearTimeout(hold?.timer)
    hold = undefined
  }
  function start(el: HTMLElement, id: number, start: Point, secondary = false) {
    const drag = prepare(el.dataset.magnet!)
    if (!drag) return
    active = {
      id,
      el,
      secondary,
      start,
      current: start,
      scroll: window.scrollY,
      drag,
      started: false,
    }
    el.dataset.held = ''
  }
  function draw() {
    if (!active) return
    const offset = shift(active.start, active.current)
    offset.y += window.scrollY - active.scroll
    if (!active.started && Math.hypot(offset.x, offset.y) < 6) return
    active.started = true
    active.drag.draw(offset)
  }
  function tick() {
    frame = 0
    if (!active) return
    draw()
    if (!active.started) return
    const y = active.current.y
    const speed =
      y < 62
        ? -Math.ceil((62 - y) / 4)
        : y > innerHeight - 62
          ? Math.ceil((y - innerHeight + 62) / 4)
          : 0
    if (speed) {
      const prev = window.scrollY
      window.scrollBy({ top: speed, behavior: 'instant' })
      if (window.scrollY !== prev) scheduleDraw()
    }
  }
  function scheduleDraw() {
    if (active && !frame) frame = requestAnimationFrame(tick)
  }
  // Trackpad scrolling can move the page without a pointermove event.
  window.addEventListener('scroll', scheduleDraw, { passive: true, signal })
  function move(point: Point) {
    if (!active) return
    active.current = point
    scheduleDraw()
  }
  // Measure visible options once per dialog opening, including keyboard entry.
  const options = new Map<string, HTMLElement>()
  const names = () => {
    options.clear()
    for (const el of tiles(root)) options.set(el.dataset.magnet!, el)
    return Array.from(options.keys())
  }
  const select = (name: string) => onSelect(names(), name)
  function end(drop = false) {
    cancelHold()
    if (!active) return
    cancelAnimationFrame(frame)
    frame = 0
    if (drop) draw()
    const { id, el, secondary, drag, started } = active
    active = undefined
    drag.finish(drop && started ? 'drop' : 'cancel')
    if (id !== -1 && el.hasPointerCapture(id)) el.releasePointerCapture(id)
    if (drop && !started && !secondary && id !== -1) select(drag.name)
  }
  const cancel = () => end(false)
  root.addEventListener(
    'pointerover',
    (e) => root.toggleAttribute('data-mouse', e.pointerType === 'mouse'),
    { signal },
  )
  // Some trackpads report a secondary press. Only decorative blocks accept it.
  root.addEventListener(
    'contextmenu',
    (e) => {
      if (e.target instanceof Element && e.target.closest('[data-magnet]'))
        e.preventDefault()
    },
    { signal },
  )
  root.addEventListener(
    'pointerdown',
    (e) => {
      const el =
        e.target instanceof Element &&
        e.target.closest<HTMLElement>('[data-magnet]')
      if (
        !el ||
        active ||
        !e.isPrimary ||
        (e.button !== 0 && !(e.pointerType === 'mouse' && e.button === 2)) ||
        e.pointerType === 'touch'
      )
        return
      e.preventDefault()
      el.setPointerCapture(e.pointerId)
      start(el, e.pointerId, delta(e), e.button === 2)
    },
    { signal },
  )
  root.addEventListener(
    'pointermove',
    (e) => {
      if (active?.id === e.pointerId) move(delta(e))
    },
    { signal },
  )
  root.addEventListener(
    'pointerup',
    (e) => {
      if (active?.id !== e.pointerId) return
      active.current = delta(e)
      end(true)
    },
    { signal },
  )
  const lost = (e: PointerEvent) => {
    if (active?.id === e.pointerId) cancel()
  }
  root.addEventListener('pointercancel', lost, { signal })
  root.addEventListener('lostpointercapture', lost, { signal })

  // A normal swipe must scroll. Prevent native scrolling only after pickup.
  root.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length !== 1) return cancel()
      const el =
        e.target instanceof Element &&
        e.target.closest<HTMLElement>('[data-magnet]')
      if (!el || active) return
      const point = delta(e.touches[0])
      touchTarget = el
      el.addEventListener('touchmove', onMove, { passive: false })
      hold = {
        start: point,
        name: el.dataset.magnet!,
        timer: window.setTimeout(() => {
          hold = undefined
          start(el, -1, point)
        }, 350),
      }
    },
    { passive: true, signal },
  )
  root.addEventListener(
    'touchend',
    (e) => {
      // Suppress the synthetic click that would dismiss the newly opened dialog.
      if ((hold || active?.id === -1) && e.cancelable) e.preventDefault()
      if (hold) select(hold.name)
      cancelHold()
      if (active?.id === -1) end(true)
    },
    { passive: false, signal },
  )
  root.addEventListener('touchcancel', cancel, { signal })
  window.addEventListener('blur', cancel, { signal })
  window.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Escape') cancel()
    },
    { signal },
  )

  function reset() {
    cancel()
    animations.forEach((a) => a.cancel())
    animations.clear()
    for (const el of positions.keys()) {
      el.removeAttribute('data-placed')
      place(el, zero)
    }
    positions.clear()

    onChange(false)
  }
  let width = window.innerWidth
  window.addEventListener(
    'resize',
    () => {
      if (width === window.innerWidth) return
      width = window.innerWidth
      reset()
    },
    { signal },
  )

  return {
    names,
    label: (name: string) => options.get(name)?.dataset.magnetLabel,
    hasSlot: (name: string) =>
      options.get(name)?.hasAttribute('data-form-field'),
    isPlaced: (name: string) => {
      const block = options.get(name)
      return block && positions.has(block)
    },
    home: (name: string) => prepare(name)?.finish('home'),
    slot: (name: string) => prepare(name)?.finish('slot'),
    arrange: (intent: Connection) => prepare(intent.source)?.finish(intent),
    reset,
    dispose() {
      abort.abort()
      reset()
    },
  }
}

export function useMagneticBlocks(
  onSelect: (names: string[], name: string) => void,
) {
  const root = useRef<HTMLDivElement>(null)
  const controller = useRef<ReturnType<typeof createMagnets>>()
  const [displaced, setDisplaced] = useState(false)
  useEffect(() => {
    if (!root.current) return
    const magnets = createMagnets(root.current, setDisplaced, onSelect)
    controller.current = magnets
    return () => magnets.dispose()
  }, [onSelect])
  return { root, controller, displaced }
}
