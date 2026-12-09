import { FormField } from '@opengovsg/formsg-sdk/dist/types'
import { describe, expect, it } from 'vitest'

import {
  getFolderNameAnswer,
  getResponseFolderName,
} from './responseFolderName'

describe('getResponseFolderName', () => {
  it('names the folder by the response ID', () => {
    expect(getResponseFolderName({ refNo: 'abc' })).toBe('RefNo abc')
  })

  it('puts the answer before the response ID', () => {
    expect(getResponseFolderName({ refNo: 'abc', answer: 'Tan Ah Kow' })).toBe(
      'Tan Ah Kow - RefNo abc',
    )
  })

  it.each(['con.smith@example.org', 'NuL.txt', 'LPT².report', 'COM1 .txt'])(
    'prefixes a Windows device name in %s',
    (answer) => {
      expect(getResponseFolderName({ refNo: 'abc', answer })).toBe(
        `_${answer} - RefNo abc`,
      )
    },
  )

  it.each(['CON', 'connie.smith@example.org'])(
    'preserves %s when the resulting name is safe',
    (answer) => {
      expect(getResponseFolderName({ refNo: 'abc', answer })).toBe(
        `${answer} - RefNo abc`,
      )
    },
  )

  it('replaces each unsafe character with an underscore and collapses spaces', () => {
    expect(
      getResponseFolderName({
        refNo: 'abc',
        answer: ' Tan/Ah:Kow*?  "Jr" <ok>|\n\\ ',
      }),
    ).toBe('Tan_Ah_Kow__ _Jr_ _ok____ - RefNo abc')
  })

  it('caps the answer at 50 characters without splitting an emoji', () => {
    expect(
      getResponseFolderName({ refNo: 'abc', answer: `${'a'.repeat(49)}😀b` }),
    ).toBe(`${'a'.repeat(49)}😀 - RefNo abc`)
  })

  it('removes a space left at the cutoff before appending the response ID', () => {
    const prefix = 'a'.repeat(49)
    expect(getResponseFolderName({ refNo: 'abc', answer: `${prefix} b` })).toBe(
      `${prefix} - RefNo abc`,
    )
  })

  it('falls back to the response ID when the answer is blank', () => {
    expect(getResponseFolderName({ refNo: 'abc', answer: '   ' })).toBe(
      'RefNo abc',
    )
  })
})

describe('getFolderNameAnswer', () => {
  const responses: FormField[] = [
    { _id: 'name', question: 'Name', fieldType: 'textfield', answer: 'Tan' },
  ]

  it('finds the answer to the chosen field', () => {
    expect(getFolderNameAnswer(responses, 'name')).toBe('Tan')
  })

  it('returns nothing when no field is chosen or it is missing', () => {
    expect(getFolderNameAnswer(responses, undefined)).toBeUndefined()
    expect(getFolderNameAnswer(responses, 'deleted')).toBeUndefined()
  })
})
