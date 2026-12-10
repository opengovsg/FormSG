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

  describe('100-byte limit', () => {
    const refNo = '6512ab34cd56ef7890123456'
    const suffix = ` - RefNo ${refNo}`
    const answerBytes = 100 - suffix.length - 1
    const byteLength = (value: string) => new TextEncoder().encode(value).length

    it.each([
      ['English', 'a'],
      ['Chinese', '你'],
      ['emoji', '😀'],
    ])('keeps a long %s answer within 100 bytes', (_, character) => {
      const name = getResponseFolderName({
        refNo,
        answer: character.repeat(100),
      })
      expect(byteLength(name)).toBeLessThanOrEqual(100)
      expect(name.endsWith(suffix)).toBe(true)
    })

    it('fills the budget with whole characters', () => {
      expect(getResponseFolderName({ refNo, answer: 'a'.repeat(100) })).toBe(
        `${'a'.repeat(answerBytes)}${suffix}`,
      )
      expect(getResponseFolderName({ refNo, answer: '你'.repeat(100) })).toBe(
        `${'你'.repeat(Math.floor(answerBytes / 3))}${suffix}`,
      )
    })

    it('drops a character that does not fit instead of splitting it', () => {
      const prefix = 'a'.repeat(answerBytes - 1)
      expect(getResponseFolderName({ refNo, answer: `${prefix}😀` })).toBe(
        `${prefix}${suffix}`,
      )
    })

    it('removes a space left at the cutoff before appending the response ID', () => {
      const prefix = 'a'.repeat(answerBytes - 1)
      expect(getResponseFolderName({ refNo, answer: `${prefix} b` })).toBe(
        `${prefix}${suffix}`,
      )
    })

    it('stays within 100 bytes when a Windows device name is prefixed', () => {
      const name = getResponseFolderName({
        refNo,
        answer: `con.${'a'.repeat(100)}`,
      })
      expect(name.startsWith('_con.')).toBe(true)
      expect(byteLength(name)).toBe(100)
    })

    it('keeps the full response ID when it leaves no room for the answer', () => {
      const longRefNo = 'x'.repeat(100)
      expect(getResponseFolderName({ refNo: longRefNo, answer: 'Tan' })).toBe(
        `RefNo ${longRefNo}`,
      )
    })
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
