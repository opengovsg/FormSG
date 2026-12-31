import { describe, expect, it } from 'vitest'

import { BasicField, FormFieldDto } from 'formsg-shared/types'

import { cloneNewFiles } from '~templates/Field/Attachment/cloneNewFiles'

import {
  keepAttachmentFileId,
  prepareAttachmentUploads,
} from './attachmentUploads'
import { getDraftToSave, getRestoreDraftFormValues } from './saveDraft'

const FIRST_ID = '6b23c3d63639a7a25df81b4a'
const SECOND_ID = '6b23c3d63639a7a25df81b4b'

const fields = [
  { _id: 'multi', fieldType: BasicField.Attachment, allowMultiple: true },
  { _id: 'single', fieldType: BasicField.Attachment },
] as FormFieldDto[]

describe('prepareAttachmentUploads', () => {
  it('pairs filenames with their own key even if the second upload finishes first', () => {
    const multi = [new File(['first'], 'a.pdf'), new File(['second'], 'b.jpg')]
    const single = new File(['third'], 'c.txt')
    const { uploads, answers } = prepareAttachmentUploads(fields, {
      multi,
      single,
    })
    expect([...uploads.values()]).toEqual([...multi, single])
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
  it('keeps a file by its earlier ID after a removal and uploads a same-name replacement', async () => {
    const first = keepAttachmentFileId(new File(['old'], 'a.pdf'), FIRST_ID)
    const second = keepAttachmentFileId(
      new File(['second'], 'b.pdf'),
      SECOND_ID,
    )
    const replacement = new File(['new'], 'a.pdf')
    const previous = { multi: [first, second] }
    const unchanged = prepareAttachmentUploads(fields, previous, previous)
    expect(unchanged.uploads.size).toBe(0)
    expect(
      JSON.parse(unchanged.answers(new Map())[0].quarantineBucketKey),
    ).toEqual([
      { id: FIRST_ID, name: 'a.pdf' },
      { id: SECOND_ID, name: 'b.pdf' },
    ])
    const cloned = await cloneNewFiles(
      previous.multi,
      [second, replacement],
      async (file) => new File([file], file.name),
    )
    const files = cloned.kind === 'ok' ? cloned.files : []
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
      { id: SECOND_ID, name: 'b.pdf' },
      { name: 'a.pdf', key: 'new-key' },
    ])
  })
  it('retains only the previous files after a draft round trip and a second save', () => {
    const original = keepAttachmentFileId(new File(['old'], 'a.pdf'), FIRST_ID)
    const kept = keepAttachmentFileId(new File(['kept'], 'b.pdf'), SECOND_ID)
    const replacement = new File(['new'], 'a.pdf')
    const previousAttachments = {
      submissionPublicKey: 'previous',
      files: { multi: [original, kept] },
    }
    const save = (
      previousRestoredDraftResponses?: ReturnType<
        typeof getRestoreDraftFormValues
      >['draftResponsesToRestore'],
    ) =>
      getDraftToSave({
        formFields: fields,
        currentFormFieldValues: { multi: [kept, replacement] },
        previousRestoredDraftResponses,
        dirtyFieldIds: previousRestoredDraftResponses ? [] : ['multi'],
        prefilledFieldIds: [],
        currentStepNumberWorkflowStep: undefined,
        previousAttachments,
      })
    const draft = save()
    expect(draft.retainedAttachments?.fileIds.multi).toEqual([SECOND_ID, null])
    const copied = [kept, replacement].map(
      (file) => new File([file], file.name),
    )
    const restore = (
      submissionPublicKey: string,
      retainedAttachments?: typeof draft.retainedAttachments,
    ) =>
      getRestoreDraftFormValues({
        currentFormFields: fields,
        savedDraftSubmission: {
          ...draft,
          retainedAttachments,
          draftResponses: { multi: copied },
        },
        previousAttachments: { ...previousAttachments, submissionPublicKey },
      }).draftResponsesToRestore
    const restored = restore('previous', draft.retainedAttachments)
    const prepared = prepareAttachmentUploads(
      fields,
      restored,
      previousAttachments.files,
    )
    expect([...prepared.uploads.keys()]).toEqual(['multi:1'])
    expect(prepared.uploads.get('multi:1')).toBe(copied[1])
    expect(save(restored).retainedAttachments).toEqual(
      draft.retainedAttachments,
    )
    for (const values of [
      restore('stale', draft.retainedAttachments),
      restore('previous'),
    ]) {
      expect(
        prepareAttachmentUploads(fields, values, previousAttachments.files)
          .uploads.size,
      ).toBe(2)
    }
  })

  it('omits an empty field', () => {
    const { uploads, answers } = prepareAttachmentUploads(fields, {
      multi: [],
    })
    expect(uploads.size).toBe(0)
    expect(answers(new Map())).toEqual([])
  })
})
