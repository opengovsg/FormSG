import { describe, expect, it, vi } from 'vitest'

import { createFeedbackSaver } from './createFeedbackSaver'

describe('saving one displayed admin feedback answer', () => {
  it('waits for the create and every prior edit before confirming the current score and comment', async () => {
    let finishCreate!: (id: string) => void
    let finishEdit!: () => void
    const create = vi.fn(
      () =>
        new Promise<string>((resolve) => {
          finishCreate = resolve
        }),
    )
    const update = vi
      .fn()
      .mockImplementationOnce(
        () =>
          new Promise<void>((resolve) => {
            finishEdit = resolve
          }),
      )
      .mockResolvedValue(undefined)
    const save = createFeedbackSaver({ create, update })
    const first = save(3)
    const edit = save(4)
    const submit = save(4, 'updated')
    await Promise.resolve()
    expect(create).toHaveBeenCalledTimes(1)
    finishCreate('answer')
    await first
    await vi.waitFor(() => expect(update).toHaveBeenCalledTimes(1))
    expect(update).toHaveBeenCalledWith('answer', 4, undefined)
    finishEdit()
    await Promise.all([edit, submit])
    expect(update).toHaveBeenLastCalledWith('answer', 4, 'updated')
  })

  it('retries a failed autosave and sends the final rating with the comment', async () => {
    const create = vi.fn().mockResolvedValue('answer')
    const update = vi
      .fn()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValue(undefined)
    const save = createFeedbackSaver({ create, update })
    await save(3)
    await expect(save(4)).rejects.toThrow('offline')
    await save(4, 'updated')
    expect(create).toHaveBeenCalledTimes(1)
    expect(update).toHaveBeenLastCalledWith('answer', 4, 'updated')
  })
})
