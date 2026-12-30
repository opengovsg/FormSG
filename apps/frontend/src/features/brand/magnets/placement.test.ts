import { connected, findSnap, Layout } from './placement'

const base: Layout = {
  moving: [{ name: 'document', x: 0, y: 0, width: 40, height: 40 }],
  targets: [{ name: 'lock', x: 100, y: 100, width: 80, height: 80 }],
  bounds: { x: 0, y: 0, width: 300, height: 300 },
  obstacles: [],
}

describe('magnetic block placement', () => {
  it('aligns unequal blocks on each edge with a four pixel gap', () => {
    for (const [side, offset] of [
      ['above', { x: 120, y: 56 }],
      ['below', { x: 120, y: 184 }],
      ['left of', { x: 56, y: 120 }],
      ['right of', { x: 184, y: 120 }],
    ] as const) {
      const intent = { source: 'document', target: 'lock', side }
      expect(findSnap(base, intent)).toEqual({ ...intent, offset })
      expect(findSnap(base, offset)).toEqual({ ...intent, offset })
    }
  })
  it('keeps a held match through small pointer drift until pulled away', () => {
    const match = findSnap(base, { x: 120, y: 56 })
    expect(match).toBeDefined()
    expect(findSnap(base, { x: 120, y: 16 }, match)).toBe(match)
    expect(findSnap(base, { x: 120, y: 9 }, match)).toBeUndefined()
  })
  it('starts a match only within the 34px radius', () => {
    expect(findSnap(base, { x: 120, y: 22 })).toBeDefined()
    expect(findSnap(base, { x: 120, y: 21 })).toBeUndefined()
  })
  it('lets a rectangular field stack on a large hero tile from further away', () => {
    const layout = {
      ...base,
      moving: [{ ...base.moving[0], width: 100, name: 'field' }],
      targets: [{ ...base.targets[0], hero: true }],
    }
    expect(findSnap(layout, { x: 90, y: 10 })?.offset).toEqual({ x: 90, y: 56 })
    expect(findSnap(layout, { x: 90, y: 0 })).toBeUndefined()
  })
  it('rejects placement over protected content for both drag and keyboard', () => {
    const layout = {
      ...base,
      obstacles: [{ x: 135, y: 80, width: 5, height: 5 }],
    }
    expect(findSnap(layout, { x: 120, y: 56 })).toBeUndefined()
    expect(
      findSnap(layout, { source: 'document', target: 'lock', side: 'above' }),
    ).toBeUndefined()
  })
  it('rejects a connected group when its far edge would leave the panel', () => {
    const layout = {
      ...base,
      moving: [...base.moving, { ...base.moving[0], name: 'email', x: 44 }],
      bounds: { ...base.bounds, width: 250 },
    }
    expect(findSnap(layout, { x: 184, y: 120 })).toBeUndefined()
  })
  it('follows deliberate connections in both directions and excludes detached blocks', () => {
    const links = [
      { source: 'a', target: 'b', side: 'above' },
      { source: 'c', target: 'b', side: 'below' },
    ] as const
    expect(connected('a', [...links])).toEqual(new Set(['a', 'b', 'c']))
    expect(connected('a', [links[1]])).toEqual(new Set(['a']))
  })
})
