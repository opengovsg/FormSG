import { VALID_EXTENSIONS } from 'formsg-shared/utils/file-validation'

import { CATEGORY_EXTENSIONS } from './fileTypeCategories'

describe('fileTypeCategories', () => {
  it('only uses valid extensions, each in at most one category', () => {
    const all = Object.values(CATEGORY_EXTENSIONS).flat()
    expect(all.filter((ext) => !VALID_EXTENSIONS.includes(ext))).toEqual([])
    expect(new Set(all).size).toBe(all.length)
  })
})
