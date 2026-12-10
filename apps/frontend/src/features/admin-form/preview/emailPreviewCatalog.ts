import {
  AdminFormDto,
  BasicField,
  EmailFieldBase,
  FormFieldDto,
  FormResponseMode,
  FormSettings,
  PaymentType,
} from 'formsg-shared/types'

import { getCompletionEmailRecipients } from '~features/admin-form/create/workflow/components/WorkflowContent/utils/getCompletionEmailRecipients'
import { augmentFieldWithQuestionNo } from '~features/form/utils'

export type EmailMessageProps = {
  kind: 'confirmation' | 'completion' | 'payment'
  formTitle: string
  formId?: string
  isEmailJsonDisabled?: boolean
  recipientLabel?: string
  senderName?: string
  subject?: string
  body?: string
  agencyName?: string
  fixedAmountCents?: number
  includeSummary?: boolean
  outcome?: 'approved' | 'not-approved'
  isApproval?: boolean
  isWorkflow?: boolean
  isMrf?: boolean
  isEmailMode?: boolean
  hasStatusTracker?: boolean
}

export type EmailPreviewOption = {
  value: string
  label: string
  props: EmailMessageProps
  acknowledgementOff?: boolean
}
export type EmailDrafts = Record<
  string,
  EmailFieldBase['autoReplyOptions'] | undefined
>

export type ScanRow = {
  id: string
  title: string
  to: string
} & (
  | { kind: 'confirmation'; field: FormFieldDto<EmailFieldBase> }
  | { kind: 'completion'; hasRecipients: boolean }
  | { kind: 'payment' }
)

export const canIncludeResponseSummary = (
  form: Pick<FormSettings, 'responseMode'> & {
    payments_field?: { enabled?: boolean }
  },
) =>
  form.responseMode === FormResponseMode.Email || !form.payments_field?.enabled

export const groupNames = {
  completion: 'Completion emails',
  confirmation: 'Acknowledgement emails',
  payment: 'Payment receipts',
} as const

function getScanRows(form: AdminFormDto, settings: FormSettings): ScanRow[] {
  const workflow =
    form.responseMode === FormResponseMode.Multirespondent
      ? (form.workflow ?? [])
      : []
  const questionNumbers = new Map(
    augmentFieldWithQuestionNo(form.form_fields).map((field) => [
      field._id,
      field.questionNumber,
    ]),
  )
  const emailFields = form.form_fields.filter(
    (field): field is FormFieldDto<EmailFieldBase> =>
      field.fieldType === BasicField.Email,
  )
  const rows: ScanRow[] = []
  const collectsPayment =
    settings.responseMode !== FormResponseMode.Email &&
    !!settings.payments_field?.enabled
  // The MRF payment path sends the receipt and does not send field confirmations.
  const sendsFieldConfirmations = !(
    collectsPayment &&
    settings.responseMode === FormResponseMode.Multirespondent
  )
  // Named as on its card, in quotes so the name reads apart from the sentence.
  const title = (field: { _id: string; title: string }) =>
    `${questionNumbers.get(field._id)}. ${field.title || 'Untitled Email field'}`
  for (const field of sendsFieldConfirmations ? emailFields : []) {
    rows.push({
      id: field._id,
      kind: 'confirmation',
      title: title(field),
      to: `Email entered in "${title(field)}"`,
      field,
    })
  }

  if (collectsPayment) {
    rows.push({
      id: 'payment',
      kind: 'payment',
      title: 'Payment receipt',
      to: 'Address entered at payment',
    })
    return rows
  }

  let recipients = (settings.emails ?? [])
    .map((email) => email.trim())
    .filter(Boolean)
  if (settings.responseMode === FormResponseMode.Multirespondent) {
    const { otherParties, stepOneField, notifiedSteps } =
      getCompletionEmailRecipients({
        emails: recipients,
        stepOneEmailNotificationFieldId:
          settings.stepOneEmailNotificationFieldId ?? '',
        stepsToNotify: (settings.stepsToNotify ?? []).filter(
          (id) => id !== workflow[0]?._id,
        ),
        workflowSteps: workflow,
        emailFormFields: emailFields,
      })
    recipients = [
      ...otherParties,
      ...(stepOneField
        ? [
            `Email entered in "${title({
              _id: settings.stepOneEmailNotificationFieldId ?? '',
              title: stepOneField.title,
            })}"`,
          ]
        : []),
      ...notifiedSteps.map(
        ({ stepNumber, stepName }) =>
          `People in Step ${stepNumber}${stepName ? ' (' + stepName + ')' : ''}`,
      ),
    ]
  }
  rows.push({
    id: 'completion',
    kind: 'completion',
    title: 'Completion email',
    to: recipients.join(', ') || 'No recipients',
    hasRecipients: recipients.length > 0,
  })
  return rows
}

export function buildEmailPreviewCatalog(
  form: AdminFormDto,
  settings: FormSettings,
  drafts: EmailDrafts = {},
) {
  const rows = getScanRows(form, settings)
  const isMrf = form.responseMode === FormResponseMode.Multirespondent
  const workflow = isMrf ? (form.workflow ?? []) : []
  const isApproval = workflow.some((step) => !!step.approval_field)
  const common = {
    formTitle: form.title,
    formId: form._id,
    isEmailJsonDisabled: settings.isEmailJsonDisabled,
    agencyName: form.admin.agency.fullName,
    isWorkflow: workflow.length > 1,
    isMrf,
    hasStatusTracker: isMrf && form.hasStatusTracker,
    isEmailMode: form.responseMode === FormResponseMode.Email,
    isApproval,
  }

  const options: (EmailPreviewOption & { rowId: string })[] = []
  for (const kind of Object.keys(groupNames)) {
    for (const row of rows.filter((entry) => entry.kind === kind)) {
      const props = { ...common, kind: row.kind, recipientLabel: row.to }
      if (row.kind === 'completion' && !row.hasRecipients) continue
      if (row.kind === 'completion' && isApproval) {
        options.push(
          {
            rowId: row.id,
            value: 'completion-approved',
            label: 'Completion - Approved',
            props: { ...props, outcome: 'approved' },
          },
          {
            rowId: row.id,
            value: 'completion-not-approved',
            label: 'Completion - Not approved',
            props: { ...props, outcome: 'not-approved' },
          },
        )
      } else if (row.kind === 'confirmation') {
        const confirmation = drafts[row.id] ?? row.field.autoReplyOptions
        const item = {
          rowId: row.id,
          value: row.id,
          label: `Acknowledgement - ${row.title}`,
        }
        if (!confirmation?.hasAutoReply) {
          options.push({ ...item, props, acknowledgementOff: true })
          continue
        }
        options.push({
          ...item,
          props: {
            ...props,
            senderName: confirmation.autoReplySender,
            subject: confirmation.autoReplySubject,
            body: confirmation.autoReplyMessage,
            includeSummary:
              confirmation.includeFormSummary &&
              canIncludeResponseSummary(settings),
          },
        })
      } else {
        const fixedAmountCents =
          row.kind === 'payment' &&
          settings.responseMode !== FormResponseMode.Email &&
          settings.payments_field?.payment_type === PaymentType.Fixed
            ? settings.payments_field.amount_cents
            : undefined
        options.push({
          rowId: row.id,
          value: row.id,
          label: row.kind === 'completion' ? 'Completion' : row.title,
          props: { ...props, fixedAmountCents },
        })
      }
    }
  }
  return { rows, options }
}
