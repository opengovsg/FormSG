import { describe, expect, it } from 'vitest'

import { BasicField, FormFieldDto } from 'formsg-shared/types'

import { prepareAttachmentUploads } from './attachmentUploads'

const fields = [
  { _id: 'multi', fieldType: BasicField.Attachment, allowMultiple: true },
  { _id: 'single', fieldType: BasicField.Attachment },
] as FormFieldDto[]

describe('prepareAttachmentUploads', () => {
  it('pairs filenames with their own key even if the second upload finishes first', () => {
    const multi = [new File(['first'], 'a.pdf'), new File(['second'], 'b.jpg')]
    const single = new File(['third'], 'c.txt')
    const { uploads, formInputs, answers } = prepareAttachmentUploads(fields, {
      multi,
      single,
    })
    expect([...uploads.values()]).toEqual([...multi, single])
    expect(formInputs.multi).toMatchObject({ name: 'multi', size: 0 })
    expect(formInputs.single).toBe(single)
    const keys = new Map([
      ['multi:1', 'b'],
      ['single', 'c'],
      ['multi:0', 'a'],
    ])
    expect(answers(keys)).toEqual([
      {
        fieldId: 'multi',
        quarantineBucketKey: JSON.stringify([
          { name: 'a.pdf', key: 'a' },
          { name: 'b.jpg', key: 'b' },
        ]),
      },
      { fieldId: 'single', quarantineBucketKey: 'c' },
    ])
    keys.delete('multi:1')
    expect(() => answers(keys)).toThrow()
  })
  it('omits an empty field', () => {
    const { uploads, formInputs, answers } = prepareAttachmentUploads(fields, {
      multi: [],
    })
    expect(uploads.size).toBe(0)
    expect(formInputs.multi).toBeUndefined()
    expect(answers(new Map())).toEqual([])
  })
})
