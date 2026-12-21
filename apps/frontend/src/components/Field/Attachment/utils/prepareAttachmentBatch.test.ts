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

describe('sharing space between new images', () => {
  const image = (size: number, index: number) =>
    new File([new Uint8Array(size)], `page-${index}.png`, { type: 'image/png' })

  it.each([
    { sizes: [40, 40, 40], expected: [33, 33, 33] },
    { sizes: [10, 60, 60], expected: [10, 45, 45] },
    { sizes: [10, 28, 60, 60], expected: [10, 28, 31, 31] },
    { sizes: [10, 30, 60], expected: [10, 30, 60] },
  ])(
    'shares 100 bytes across $sizes in either order',
    async ({ sizes, expected }) => {
      const images = sizes.map(image)
      for (const selection of [images, [...images].reverse()]) {
        const result = await prepareAttachmentBatch(
          [],
          selection,
          100,
          async (file, target) => ({
            kind: 'ok',
            file:
              target && file.size > target
                ? new File([new Uint8Array(target)], file.name, {
                    type: file.type,
                  })
                : file,
          }),
        )
        expect(result.kind).toBe('ok')
        if (result.kind !== 'ok') return
        result.files.forEach((file, index) => {
          const original = selection[index]
          expect(file.name).toBe(original.name)
          expect(file.size).toBe(expected[images.indexOf(original)])
          if (file.size === original.size) expect(file).toBe(original)
        })
      }
    },
  )

  it('reserves existing files and PDFs before sharing space between JPEG and PNG', async () => {
    const prepare = vi.fn(async (file: File) => ({
      kind: 'ok' as const,
      file,
    }))
    const png = image(8, 1)
    const result = await prepareAttachmentBatch(
      [image(2, 0)],
      [photo, pdf, png],
      18,
      prepare,
    )
    expect(prepare).toHaveBeenCalledWith(photo, 5)
    expect(prepare).toHaveBeenCalledWith(png, 5)
    expect(result.kind).toBe('tooLarge')
  })

  it('rejects without trying compression when the PDF consumes the limit', async () => {
    const prepare = vi.fn()
    const result = await prepareAttachmentBatch(
      [],
      [photo, pdf],
      pdf.size,
      prepare,
    )
    expect(result.kind).toBe('tooLarge')
    expect(prepare).not.toHaveBeenCalled()
  })
})
