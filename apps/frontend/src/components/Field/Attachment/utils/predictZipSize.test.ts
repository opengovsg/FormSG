import JSZip from 'jszip'
import { describe, expect, it } from 'vitest'

import { predictZipSize } from './predictZipSize'

describe('predictZipSize', () => {
  it('matches the size of the uncompressed ZIP the server builds', async () => {
    const archive = new JSZip()
    const files = [
      { name: 'a.pdf', bytes: new Uint8Array(1000) },
      { name: 'résumé.pdf', bytes: new Uint8Array(10) },
    ].map(({ name, bytes }) => {
      archive.file(name, bytes)
      return new File([bytes], name)
    })
    const zip = await archive.generateAsync({
      type: 'uint8array',
      compression: 'STORE',
    })
    expect(predictZipSize(files)).toBe(zip.byteLength)
  })
})
