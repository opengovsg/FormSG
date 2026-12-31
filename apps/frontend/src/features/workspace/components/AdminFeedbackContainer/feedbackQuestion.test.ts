import { describe, expect, it } from 'vitest'

import { easeTask } from './feedbackQuestion'

describe('admin feedback question', () => {
  it('groups both response download triggers under one task', () => {
    expect(easeTask['download-v1']).toBe(easeTask['download-v2'])
    expect(new Set(Object.values(easeTask)).size).toBe(4)
  })
})
