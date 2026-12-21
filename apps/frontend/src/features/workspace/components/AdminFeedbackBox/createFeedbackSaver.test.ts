import { describe, expect, it, vi } from 'vitest'

import { createFeedbackSaver } from './createFeedbackSaver'

describe('saving one displayed admin feedback survey', () => {
  it('queues both ratings, edits and the shared comment on the same record', async () => {
    let finishCreate!: (id: string) => void
    const create = vi.fn(
      () =>
        new Promise<string>((resolve) => {
          finishCreate = resolve
        }),
    )
    const update = vi.fn().mockResolvedValue(undefined)
    const save = createFeedbackSaver({ create, update })

    const first = save({ csat: 3 })
    const second = save({ easeOfUse: 5 })
    const edit = save({ csat: 4 })
    const submit = save({ csat: 4, easeOfUse: 5 }, 'updated')
    await Promise.resolve()
    expect(create).toHaveBeenCalledExactlyOnceWith({ csat: 3 })
    expect(update).not.toHaveBeenCalled()
    finishCreate('answer')
    await Promise.all([first, second, edit, submit])
    expect(update.mock.calls).toEqual([
      ['answer', { easeOfUse: 5 }],
      ['answer', { csat: 4 }],
      ['answer', {}, 'updated'],
    ])
  })

  it('retries only the failed score before saving the comment', async () => {
    const create = vi.fn().mockResolvedValue('answer')
    const update = vi
      .fn()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValue(undefined)
    const save = createFeedbackSaver({ create, update })
    await save({ easeOfUse: 3 })
    await expect(save({ csat: 4 })).rejects.toThrow('offline')
    await save({ easeOfUse: 3, csat: 4 }, 'updated')
    expect(create).toHaveBeenCalledExactlyOnceWith({ easeOfUse: 3 })
    expect(update.mock.calls).toEqual([
      ['answer', { csat: 4 }],
      ['answer', { csat: 4 }],
      ['answer', {}, 'updated'],
    ])
  })
})
