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

import { buildEmailPreviewCatalog } from './emailPreviewCatalog'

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
  const { rows, options } = buildEmailPreviewCatalog(form, form)
  expect(
    rows.filter((row) => row.kind === 'confirmation').map((row) => row.id),
  ).toEqual(['unassigned', 'assigned'])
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

it('includes a later-step field once, and includes all enabled confirmations without a workflow', () => {
  const { form } = createMockForm({
    responseMode: FormResponseMode.Multirespondent,
    form_fields: [assigned, unassigned],
    workflow: [
      step,
      { ...step, _id: 'second', edit: [assigned._id, unassigned._id] },
    ],
  })
  expect(
    buildEmailPreviewCatalog(form, form).options.map((option) => option.value),
  ).toEqual(['completion', 'assigned', 'unassigned'])
  const { form: withoutSteps } = createMockForm({
    responseMode: FormResponseMode.Multirespondent,
    form_fields: [assigned, unassigned],
    workflow: [],
  })
  expect(
    buildEmailPreviewCatalog(withoutSteps, withoutSteps).options.map(
      (option) => option.value,
    ),
  ).toEqual(['completion', 'assigned', 'unassigned'])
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
