import { describe, expect, it } from 'vitest'

import { BasicField, FormFieldDto } from 'formsg-shared/types'

import { cloneNewFilesPreservingExistingReferences } from '~templates/Field/Attachment/cloneNewFilesPreservingExistingReferences'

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
  it('retains by previous position after removal and uploads a same-name replacement', async () => {
    const first = new File(['old'], 'a.pdf')
    const second = new File(['second'], 'b.pdf')
    const replacement = new File(['new'], 'a.pdf')
    const previous = { multi: [first, second] }
    const unchanged = prepareAttachmentUploads(fields, previous, previous)
    expect(unchanged.uploads.size).toBe(0)
    expect(
      JSON.parse(unchanged.answers(new Map())[0].quarantineBucketKey),
    ).toEqual([
      { name: 'a.pdf', retainedIndex: 0 },
      { name: 'b.pdf', retainedIndex: 1 },
    ])
    const files = await cloneNewFilesPreservingExistingReferences(
      previous.multi,
      [second, replacement],
      async (file) => new File([file], file.name),
    )
    expect(files[0]).toBe(second)
    expect(files[1]).not.toBe(replacement)
    const edited = prepareAttachmentUploads(fields, { multi: files }, previous)
    expect([...edited.uploads]).toEqual([['multi:1', files[1]]])
    expect(
      JSON.parse(
        edited.answers(new Map([['multi:1', 'new-key']]))[0]
          .quarantineBucketKey,
      ),
    ).toEqual([
      { name: 'b.pdf', retainedIndex: 1 },
      { name: 'a.pdf', key: 'new-key' },
    ])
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
