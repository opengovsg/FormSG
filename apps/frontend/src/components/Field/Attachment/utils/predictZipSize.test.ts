import { downloadZip } from 'client-zip'
import { describe, expect, it } from 'vitest'

import { predictZipSize } from './predictZipSize'

describe('predictZipSize', () => {
  it('matches the size of the zip client-zip builds', async () => {
    const files = [
      new File([new Uint8Array(1000)], 'a.pdf'),
      new File([new Uint8Array(10)], 'résumé.pdf'),
    ]
    // jsdom's File can't be read, so the zip is built from the same bytes
    const zip = await downloadZip(
      files.map(({ name, size }) => ({ name, input: new Uint8Array(size) })),
    ).arrayBuffer()

    expect(predictZipSize(files)).toBe(zip.byteLength)
  })
})
