import { describe, expect, it } from 'vitest'

import { cloneNewFiles } from './cloneNewFiles'

const copy = async (file: File) => new File([file], file.name)

describe('cloneNewFiles', () => {
  it('keeps current files and clones only newly picked ones', async () => {
    const kept = new File(['kept'], 'a.pdf')
    const picked = new File(['picked'], 'b.pdf')
    const result = await cloneNewFiles([kept], [kept, picked], copy)
    const files = result.kind === 'ok' ? result.files : []
    expect(files).toHaveLength(2)
    expect(files[0]).toBe(kept)
    expect(files[1]).not.toBe(picked)
    expect(files[1].name).toBe('b.pdf')
  })

  it('names the first unreadable file instead of dropping it', async () => {
    const kept = new File(['kept'], 'a.pdf')
    const readable = new File(['readable'], 'b.pdf')
    const unreadable = new File(['unreadable'], 'c.pdf')
    const result = await cloneNewFiles(
      [kept],
      [kept, readable, unreadable],
      async (file) => (file === unreadable ? null : copy(file)),
    )
    expect(result.kind === 'unreadable' && result.file).toBe(unreadable)
  })
})
