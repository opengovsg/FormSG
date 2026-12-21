import { describe, expect, it, vi } from 'vitest'

import { prepareAttachmentBatch } from './prepareAttachmentBatch'

const photo = new File([new Uint8Array(6)], 'photo.jpg', { type: 'image/jpeg' })
const pdf = new File([new Uint8Array(6)], 'report.pdf', {
  type: 'application/pdf',
})

const prepareWithPhotoSize = (size: number) =>
  vi.fn(async (file: File, target?: number) => ({
    kind: 'ok' as const,
    file:
      file === photo && target && file.size > target
        ? new File([new Uint8Array(size)], file.name, { type: file.type })
        : file,
  }))

describe.each([
  { order: 'image first', selection: [photo, pdf] },
  { order: 'PDF first', selection: [pdf, photo] },
])('prepareAttachmentBatch ($order)', ({ selection }) => {
  it('reserves space for the PDF and preserves selection order', async () => {
    const prepare = prepareWithPhotoSize(4)
    const result = await prepareAttachmentBatch([], selection, 10, prepare)
    expect(prepare).toHaveBeenCalledWith(photo, 4)
    expect(result.kind).toBe('ok')
    if (result.kind !== 'ok') return
    expect(result.files.map((file) => file.name)).toEqual(
      selection.map((file) => file.name),
    )
    expect(result.files[selection.indexOf(pdf)]).toBe(pdf)
  })

  it('rejects the whole selection if compression misses the target', async () => {
    const prepare = prepareWithPhotoSize(5)
    expect(await prepareAttachmentBatch([], selection, 10, prepare)).toEqual({
      kind: 'tooLarge',
    })
    expect(prepare).toHaveBeenCalledWith(photo, 4)
  })

  it('counts previously accepted images without recompressing them', async () => {
    const retained = new File(['ab'], 'earlier.png', { type: 'image/png' })
    const prepare = prepareWithPhotoSize(2)
    const result = await prepareAttachmentBatch(
      [retained],
      selection,
      10,
      prepare,
    )
    expect(prepare).toHaveBeenCalledWith(photo, 2)
    expect(prepare.mock.calls.map(([file]) => file)).not.toContain(retained)
    expect(result.kind).toBe('ok')
    if (result.kind === 'ok') expect(result.files[0]).toBe(retained)
  })
})
