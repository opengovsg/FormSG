import { useEffect, useRef, useState } from 'react'

import {
  Box,
  connected,
  Connection,
  findSnap,
  Point,
  shift,
  Snap,
} from './placement'

const zero = { x: 0, y: 0 }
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
      'button, a, input, [data-magnet-protect], [role=button]',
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
  edgeScroll: boolean,
  onChange: (moved: boolean) => void,
) {
  const abort = new AbortController()
  const { signal } = abort
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const positions = new Map<HTMLElement, Point>()
  const animations = new Map<HTMLElement, Animation>()
  let links: Connection[] = []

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
  function prepare(name: string, group: boolean) {
    root.dataset.dragging = ''
    animations.forEach((animation) => animation.cancel())
    animations.clear()
    const members = group ? connected(name, links) : new Set([name])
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
    const field = blocks.find(
      (b) => b.name === name && b.el.hasAttribute('data-form-field'),
    )
    const slot = field?.el.parentElement?.querySelector('[data-slot]')
    const slotOffset =
      field && slot && members.size === 1
        ? shift(field, slot.getBoundingClientRect())
        : undefined
    let inSlot = false
    const moving = blocks.filter((b) => members.has(b.name))
    const targets = blocks.filter((b) => !members.has(b.name))
    const bounds = root.getBoundingClientRect()
    const obstacles: Box[] = [...targets, ...protectedBoxes(root)]
    // Hero blocks can reuse each other's vacated spaces. Elsewhere keep
    // original positions reserved so small illustrations can return home.
    for (const block of targets) {
      const p = positions.get(block.el)
      if (p && !block.hero) obstacles.push({ ...block, ...shift(p, block) })
    }
    // If home is occupied, an empty drop stays at the last safe position.
    const homeOccupied = moving.some((block) => {
      const previous = positions.get(block.el)
      if (!block.hero || !previous) return false
      const { x, y } = shift(previous, block)
      return targets.some(
        (other) =>
          x < other.x + other.width &&
          x + block.width > other.x &&
          y < other.y + other.height &&
          y + block.height > other.y,
      )
    })
    const layout = {
      moving,
      targets,
      bounds,
      obstacles,
    }
    let snap: Snap | undefined
    let receiver: HTMLElement | undefined
    const mark = (offset: Point, duration = 0) => {
      for (const { el } of moving) {
        const prev = positions.get(el) ?? zero
        el.dataset.held = ''
        place(el, { x: prev.x + offset.x, y: prev.y + offset.y }, duration)
      }
    }
    return {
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
        for (const block of moving) {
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
        }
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
      finish(action: 'cancel' | 'drop' | Connection) {
        receiver?.removeAttribute('data-receiving')
        // Async content can shift targets without resizing the viewport.
        const cancel =
          action === 'cancel' ||
          root.getBoundingClientRect().height !== bounds.height
        if (typeof action !== 'string') snap = findSnap(layout, action)
        const commit =
          !cancel &&
          (!!snap || (action === 'drop' && (inSlot || !homeOccupied)))
        if (commit) {
          links = links.filter(
            (link) =>
              (!members.has(link.source) && !members.has(link.target)) ||
              (!!snap && members.has(link.source) && members.has(link.target)),
          )
          if (snap) links.push(snap)
        }
        for (const { el } of moving) {
          el.removeAttribute('data-held')
          const prev = positions.get(el) ?? zero
          const destination = inSlot ? slotOffset : snap?.offset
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
        }
        root.removeAttribute('data-dragging')
        onChange(positions.size > 0)
        return !!snap
      },
    }
  }

  let active:
    | {
        el: HTMLElement
        id: number
        start: Point
        current: Point
        scroll: number
        drag: ReturnType<typeof prepare>
        started: boolean
      }
    | undefined
  let frame = 0
  let hold: { timer: number; start: Point } | undefined
  function cancelHold() {
    window.clearTimeout(hold?.timer)
    hold = undefined
  }
  function start(el: HTMLElement, id: number, start: Point, group: boolean) {
    const drag = prepare(el.dataset.magnet!, group)
    active = {
      id,
      el,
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
    if (!edgeScroll || !active.started) return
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
  function end(drop = false) {
    cancelHold()
    if (!active) return
    cancelAnimationFrame(frame)
    frame = 0
    if (drop) draw()
    const { id, el, drag, started } = active
    active = undefined
    drag.finish(drop && started ? 'drop' : 'cancel')
    if (id !== -1 && el.hasPointerCapture(id)) el.releasePointerCapture(id)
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
      start(el, e.pointerId, delta(e), e.shiftKey)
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
      hold = {
        start: point,
        timer: window.setTimeout(() => {
          hold = undefined
          start(el, -1, point, false)
        }, 350),
      }
    },
    { passive: true, signal },
  )
  root.addEventListener(
    'touchmove',
    (e) => {
      if (e.touches.length !== 1 || !e.cancelable) return cancel()
      const point = delta(e.touches[0])
      if (
        hold &&
        Math.hypot(point.x - hold.start.x, point.y - hold.start.y) > 7
      )
        cancelHold()
      if (active?.id !== -1) return
      e.preventDefault()
      move(point)
    },
    { passive: false, signal },
  )
  root.addEventListener(
    'touchend',
    () => {
      cancelHold()
      if (active?.id === -1) end(true)
    },
    { signal },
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
    links = []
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
    names: () => tiles(root).map((el) => el.dataset.magnet!),
    arrange: (intent: Connection, group: boolean) =>
      prepare(intent.source, group).finish(intent),
    reset,
    dispose() {
      abort.abort()
      reset()
    },
  }
}

export function useMagneticBlocks(mode: 'landing' | 'login') {
  const root = useRef<HTMLDivElement>(null)
  const controller = useRef<ReturnType<typeof createMagnets>>()
  const [displaced, setDisplaced] = useState(false)
  useEffect(() => {
    if (!root.current) return
    const magnets = createMagnets(
      root.current,
      mode === 'landing',
      setDisplaced,
    )
    controller.current = magnets
    return () => magnets.dispose()
  }, [mode])
  return { root, controller, displaced }
}
