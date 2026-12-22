import { GrowthBook } from '@growthbook/growthbook'
import {
  FormFieldDto,
  FormWorkflowDto,
  LogicDto,
  WebhookFieldResponse,
} from 'formsg-shared/types'
import { FieldResponsesV4Input } from 'formsg-shared/utils/v4-answer'

import {
  IEncryptedSubmissionSchema,
  IMultirespondentSubmissionSchema,
  IPopulatedForm,
  IPopulatedMultirespondentForm,
} from '../../../types'
import { ParsedClearFormFieldResponse } from '../../../types/api'

import { isTablesOn } from './tables.flag'
import { findUpdate } from './tables.prefill.service'
import {
  getMultirespondentAnswers,
  getStorageAnswers,
  toAnsweredQuestions,
} from './tables.questions'
import { sendResponseToTables } from './tables.sender'
import { TablesSubmitter } from './tables.types'
import { toPlain } from './tables.utils'

/**
 * Sends a saved storage mode submission without waiting for it.
 * Must be called before the request ends, because its flags end with it.
 */
export const startSendingStorageSubmission = ({
  form,
  submission,
  submitter,
  responses,
  growthbook,
}: {
  form: IPopulatedForm
  submission: Pick<IEncryptedSubmissionSchema, '_id' | 'created'>
  submitter: TablesSubmitter
  responses: ParsedClearFormFieldResponse[]
  growthbook?: GrowthBook
}): void => {
  if (!isTablesOn(growthbook, form.admin, String(form._id))) return
  void sendResponseToTables({
    form,
    submission: {
      id: String(submission._id),
      step: 0,
      submittedAt: (submission.created ?? new Date()).toISOString(),
    },
    getQuestions: () =>
      toAnsweredQuestions(
        toPlain<FormFieldDto[]>(form.form_fields),
        getStorageAnswers(responses as WebhookFieldResponse[]),
      ),
    getUpdate: () => findUpdate(form, submitter),
  })
}

/**
 * Sends the answers of all steps so far without waiting for it.
 * Must be called before the request ends, because its flags end with it.
 *
 * @param params.form the form as it is now
 * @param params.answeredForm the form as it was when the first step began
 * @param params.step the step that was submitted
 * @param params.submittedAt when it was submitted
 * @param params.submitter only for a new submission, whose first step it is.
 * The people of later steps never decide which row it updates
 */
export const startSendingMultirespondentSubmission = ({
  form,
  answeredForm,
  submission,
  step,
  submittedAt,
  submitter,
  responses,
  growthbook,
}: {
  form: IPopulatedMultirespondentForm
  answeredForm: Record<'form_fields' | 'form_logics' | 'workflow', unknown>
  submission: Pick<IMultirespondentSubmissionSchema, '_id' | 'submittedSteps'>
  step: number
  submittedAt: string
  submitter?: TablesSubmitter
  responses: FieldResponsesV4Input
  growthbook?: GrowthBook
}): void => {
  if (!isTablesOn(growthbook, form.admin, String(form._id))) return
  const submittedStepCount = submission.submittedSteps?.length ?? 0
  void sendResponseToTables({
    form,
    submission: { id: String(submission._id), step, submittedAt },
    getQuestions: () => {
      const fields = toPlain<FormFieldDto[]>(answeredForm.form_fields)
      return toAnsweredQuestions(
        toPlain<FormFieldDto[]>(form.form_fields),
        getMultirespondentAnswers({
          fields,
          logics: toPlain<LogicDto[]>(answeredForm.form_logics),
          workflow: toPlain<FormWorkflowDto>(answeredForm.workflow),
          submittedStepCount,
          responses,
        }),
        fields,
      )
    },
    ...(submitter && { getUpdate: () => findUpdate(form, submitter) }),
  })
}
