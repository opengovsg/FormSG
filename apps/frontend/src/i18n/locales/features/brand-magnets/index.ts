export * from './en-sg'

export interface BrandMagnets {
  arrange: string
  reset: string
  moved: string
  restored: string
  source: string
  position: string
  target: string
  home: string
  returned: string
  names: Record<string, string>
  slot: string
  placed: string
  occupied: string
  move: string
  sides: {
    above: string
    below: string
    'left of': string
    'right of': string
  }
}
