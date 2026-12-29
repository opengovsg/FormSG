export type Point = { x: number; y: number }
export type Box = Point & { width: number; height: number }
export type Block = Box & { name: string; hero?: boolean }
export const sides = ['above', 'below', 'left of', 'right of'] as const
export type Side = (typeof sides)[number]

export const shift = (from: Point, to: Point) => ({
  x: to.x - from.x,
  y: to.y - from.y,
})

const gap = 4
const attraction = 34
const drift = 12

function reach(target: Block) {
  return target.hero
    ? Math.min(72, Math.max(attraction, target.width * 0.65))
    : attraction
}

function destination(source: Block, target: Block, side: Side): Point {
  const x = target.x + (target.width - source.width) / 2
  const y = target.y + (target.height - source.height) / 2
  switch (side) {
    case 'above':
      return { x, y: target.y - gap - source.height }
    case 'below':
      return { x, y: target.y + gap + target.height }
    case 'left of':
      return { x: target.x - gap - source.width, y }
    case 'right of':
      return { x: target.x + gap + target.width, y }
  }
}

export type Layout = {
  bounds: Box
  moving: Block[]
  targets: Block[]
  obstacles: Box[]
}

function fits({ bounds, moving, obstacles }: Layout, offset: Point) {
  return moving.every((block) => {
    const x = block.x + offset.x
    const y = block.y + offset.y
    const right = x + block.width
    const bottom = y + block.height
    return (
      x >= bounds.x &&
      right <= bounds.x + bounds.width &&
      y >= bounds.y &&
      bottom <= bounds.y + bounds.height &&
      !obstacles.some(
        (other) =>
          x < other.x + other.width &&
          right > other.x &&
          y < other.y + other.height &&
          bottom > other.y,
      )
    )
  })
}

export type Connection = { source: string; target: string; side: Side }
export type Snap = Connection & { offset: Point }

// A group can connect at any exposed edge. Test every member before accepting.
export function findSnap(
  layout: Layout,
  intent: Point | Connection,
  previous?: Snap,
) {
  let nearest: Snap | undefined
  let best = Infinity
  for (const source of layout.moving) {
    for (const target of layout.targets) {
      for (const side of sides) {
        const offset = shift(source, destination(source, target, side))
        if ('source' in intent) {
          if (
            intent.source !== source.name ||
            intent.target !== target.name ||
            intent.side !== side
          )
            continue
        } else {
          const distance = Math.hypot(offset.x - intent.x, offset.y - intent.y)
          if (distance > best || distance > reach(target)) continue
          if (!fits(layout, offset)) continue
          best = distance
          nearest = { source: source.name, target: target.name, side, offset }
          continue
        }
        if (fits(layout, offset)) return { ...intent, offset }
      }
    }
  }
  // A held match tolerates drift, but a new valid edge takes priority.
  const held =
    previous && layout.targets.find((t) => t.name === previous.target)
  if (
    !nearest &&
    held &&
    previous &&
    !('source' in intent) &&
    Math.hypot(previous.offset.x - intent.x, previous.offset.y - intent.y) <=
      reach(held) + drift
  ) {
    return previous
  }
  return nearest
}

// Links represent deliberate connections. Neighbouring tiles in the original
// composition stay independent even when they happen to share a 4px gap.
export function connected(name: string, links: Connection[]) {
  const group = new Set([name])
  for (const member of group) {
    for (const { source, target } of links) {
      if (source === member) group.add(target)
      if (target === member) group.add(source)
    }
  }
  return group
}
