import { expect, it } from 'vitest'

import { totalFileSize } from './totalFileSize'

it('counts only original file bytes, regardless of filename length', () => {
  expect(totalFileSize([])).toBe(0)
  expect(
    totalFileSize([
      new File([new Uint8Array(1000)], 'a.pdf'),
      new File([new Uint8Array(10)], 'résumé.pdf'),
    ]),
  ).toBe(1010)
})
