import { Page } from '@playwright/test'
import { FormResponseMode } from 'formsg-shared/types'

import { E2eForm } from '../constants'
import type { TestForm } from '../fixtures'

import { createForm } from './createForm'
import { submitForm } from './submitForm'
import { verifySubmission } from './verifySubmission'

export * from './createForm'
export * from './submitForm'
export * from './verifySubmission'

export const createSubmissionTestRunnerForResponseMode =
  (responseMode: FormResponseMode) =>
  async (page: Page, testForm: TestForm, formDef: E2eForm): Promise<void> => {
    const { form, formResponseMode } = await createForm(
      page,
      testForm,
      responseMode,
      formDef,
    )
    const responseId = await submitForm(page, {
      form,
      ...formDef,
    })
    await verifySubmission(page, {
      form,
      formResponseMode,
      responseId,
      ...formDef,
    })
  }
