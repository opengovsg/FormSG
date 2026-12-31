import {
  BasicField,
  EmailFieldBase,
  FormFieldDto,
  FormResponseMode,
  WorkflowType,
} from 'formsg-shared/types'

import {
  createMockForm,
  MOCK_FORM_FIELDS,
} from '~/mocks/msw/handlers/admin-form/form'

import {
  buildEmailPreviewCatalog,
  isResponseSummaryLocked,
} from './emailPreviewCatalog'

const enabledField = MOCK_FORM_FIELDS.find(
  (field): field is FormFieldDto<EmailFieldBase> =>
    field.fieldType === BasicField.Email,
)!
const unassigned = { ...enabledField, _id: 'unassigned', title: 'Other email' }
const assigned = { ...enabledField, _id: 'assigned', title: 'Applicant email' }
const step = {
  _id: 'first',
  workflow_type: WorkflowType.Static as const,
  edit: [assigned._id],
  emails: [],
}

it('previews enabled acknowledgements regardless of workflow assignment', () => {
  const { form } = createMockForm({
    responseMode: FormResponseMode.Multirespondent,
    form_fields: [unassigned, assigned],
    workflow: [step],
    isEmailJsonDisabled: true,
  })
  const { options } = buildEmailPreviewCatalog(form, form)
  expect(options.map((option) => option.value)).toEqual([
    'completion',
    'unassigned',
    'assigned',
  ])
  expect(options[0].props).toMatchObject({
    formId: form._id,
    isEmailJsonDisabled: true,
  })
})

it('keeps off fields selectable in question order for both previews', () => {
  const { form } = createMockForm({
    responseMode: FormResponseMode.Multirespondent,
    form_fields: [unassigned, assigned],
    workflow: [step],
  })
  const { options } = buildEmailPreviewCatalog(form, form, {
    [unassigned._id]: { ...unassigned.autoReplyOptions, hasAutoReply: false },
  })
  expect(options.map((item) => item.label)).toEqual([
    'Completion',
    'Acknowledgement - 1. Other email',
    'Acknowledgement - 2. Applicant email',
  ])
  expect(options[1]).toMatchObject({
    value: unassigned._id,
    acknowledgementOff: true,
  })
  expect(options[2].acknowledgementOff).toBeFalsy()
})

it('names the Email field a respondent fills in as the recipient, in quotes with its question number', () => {
  const { form } = createMockForm({
    responseMode: FormResponseMode.Multirespondent,
    form_fields: [unassigned, assigned],
    workflow: [step],
    emails: [],
    stepOneEmailNotificationFieldId: assigned._id,
  })
  expect(
    buildEmailPreviewCatalog(form, form).options.map(
      (option) => option.props.recipientLabel,
    ),
  ).toEqual([
    'Email entered in "2. Applicant email"',
    'Email entered in "1. Other email"',
    'Email entered in "2. Applicant email"',
  ])
})

it('names every picked Email field on the completion email To line', () => {
  const { form } = createMockForm({
    responseMode: FormResponseMode.Multirespondent,
    form_fields: [assigned, unassigned],
    workflow: [step],
  })
  const settings = {
    ...form,
    emails: [],
    stepsToNotify: [],
    stepOneEmailNotificationFieldId: 'assigned',
    stepOneEmailNotificationFieldIds: ['assigned', 'unassigned'],
  }
  const { rows } = buildEmailPreviewCatalog(form, settings)
  expect(rows.find((row) => row.kind === 'completion')?.to).toBe(
    'Email entered in "1. Applicant email", Email entered in "2. Other email"',
  )
})

it('locks the response summary toggle on storage and MRF payment forms', () => {
  const lockedFor = (responseMode: FormResponseMode, enabled: boolean) =>
    isResponseSummaryLocked(
      createMockForm({
        responseMode,
        payments_field: { enabled },
      } as Parameters<typeof createMockForm>[0]).form,
    )
  expect(lockedFor(FormResponseMode.Encrypt, true)).toBe(true)
  expect(lockedFor(FormResponseMode.Multirespondent, true)).toBe(true)
  expect(lockedFor(FormResponseMode.Multirespondent, false)).toBe(false)
})
