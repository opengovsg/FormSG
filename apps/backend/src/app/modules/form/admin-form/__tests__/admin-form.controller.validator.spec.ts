import { FORM_ORIGIN_OTHER_DETAIL_MAX_LENGTH } from 'formsg-shared/constants'
import { CLIENT_CHECKBOX_OTHERS_INPUT_VALUE } from 'formsg-shared/constants/form'
import { FormOrigin } from 'formsg-shared/types'

import {
  clientMetadataValidator,
  optionsToRecipientsMapValidator,
} from '../admin-form.controller'

const OTHERS = CLIENT_CHECKBOX_OTHERS_INPUT_VALUE

describe('clientMetadataValidator', () => {
  describe('accepts', () => {
    const acceptCases: Array<{ name: string; metadata: unknown }> = [
      {
        name: 'absent metadata entirely (flag off)',
        metadata: undefined,
      },
      {
        name: 'valid selection without "Other"',
        metadata: {
          formOrigins: {
            value: [FormOrigin.Paper, FormOrigin.DigitalSpreadsheet],
          },
        },
      },
      {
        name: 'the digitalExisting answer',
        metadata: { formOrigins: { value: ['digitalExisting'] } },
      },
      {
        name: 'valid selection with "Other" + non-empty text',
        metadata: {
          formOrigins: {
            value: [FormOrigin.Paper, OTHERS],
            othersInput: 'A custom origin',
          },
        },
      },
    ]

    it.each(acceptCases)('should accept $name', ({ metadata }) => {
      const { error } = clientMetadataValidator.validate(metadata)
      expect(error).toBeUndefined()
    })
  })

  describe('rejects', () => {
    const rejectCases: Array<{ name: string; metadata: unknown }> = [
      {
        name: 'empty value array',
        metadata: { formOrigins: { value: [] } },
      },
      {
        name: 'othersInput present without the sentinel',
        metadata: {
          formOrigins: {
            value: [FormOrigin.Paper],
            othersInput: 'should be forbidden',
          },
        },
      },
      {
        name: 'sentinel present with missing othersInput',
        metadata: {
          formOrigins: {
            value: [FormOrigin.Paper, OTHERS],
          },
        },
      },
      {
        name: 'sentinel present with empty othersInput',
        metadata: {
          formOrigins: {
            value: [FormOrigin.Paper, OTHERS],
            othersInput: '',
          },
        },
      },
      {
        name: 'sentinel present with whitespace-only othersInput',
        metadata: {
          formOrigins: {
            value: [FormOrigin.Paper, OTHERS],
            othersInput: '   ',
          },
        },
      },
      {
        name: 'over-length othersInput (>200)',
        metadata: {
          formOrigins: {
            value: [OTHERS],
            othersInput: 'a'.repeat(FORM_ORIGIN_OTHER_DETAIL_MAX_LENGTH + 1),
          },
        },
      },
    ]

    it.each(rejectCases)('should reject $name', ({ metadata }) => {
      const { error } = clientMetadataValidator.validate(metadata)
      expect(error).toBeDefined()
    })
  })
})

describe('optionsToRecipientsMapValidator', () => {
  const acceptCases: Array<{ name: string; map: unknown }> = [
    { name: 'an empty map', map: {} },
    {
      name: 'options mapped to one or more emails',
      map: {
        option1: ['a@example.com'],
        option2: ['b@example.com', 'c@example.com'],
      },
    },
  ]

  it.each(acceptCases)('should accept $name', ({ map }) => {
    const { error } = optionsToRecipientsMapValidator.validate(map)
    expect(error).toBeUndefined()
  })

  const rejectCases: Array<{ name: string; map: unknown }> = [
    { name: 'a string instead of a map', map: 'a@example.com' },
    { name: 'an array instead of a map', map: [['a@example.com']] },
    {
      name: 'a string instead of a recipients array',
      map: { option1: 'a@example.com' },
    },
    { name: 'a number instead of a recipients array', map: { option1: 1 } },
    { name: 'an empty recipients array', map: { option1: [] } },
    { name: 'a non-email recipient', map: { option1: ['not-an-email'] } },
    { name: 'a non-string recipient', map: { option1: [1] } },
  ]

  it.each(rejectCases)('should reject $name', ({ map }) => {
    const { error } = optionsToRecipientsMapValidator.validate(map)
    expect(error).toBeDefined()
  })
})
