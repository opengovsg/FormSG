import { Page } from '@playwright/test'
import { FormResponseMode } from 'formsg-shared/types'

import { E2eForm } from '../constants'
import type { TestForm } from '../fixtures'

import {
  buildStorageForm,
  createForm,
  CreateFormReturn,
  expectSavedForm,
} from './createForm'
import { submitForm } from './submitForm'
import { verifySubmission } from './verifySubmission'

export * from './createForm'
export * from './submitForm'
export * from './verifySubmission'

type CreateFormFn = (
  page: Page,
  testForm: TestForm,
  formDef: E2eForm,
) => Promise<CreateFormReturn>

export const createSubmissionTestRunner =
  (createFormFn: CreateFormFn) =>
  async (page: Page, testForm: TestForm, formDef: E2eForm): Promise<void> => {
    const { form, formResponseMode } = await createFormFn(
      page,
      testForm,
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

export const createSubmissionTestRunnerForResponseMode = (
  responseMode: FormResponseMode,
) =>
  createSubmissionTestRunner((page, testForm, formDef) =>
    createForm(page, testForm, responseMode, formDef),
  )

export const runBuilderTest = async (
  page: Page,
  testForm: TestForm,
  formDef: Pick<E2eForm, 'formFields' | 'formLogics'>,
): Promise<void> => {
  const form = await buildStorageForm(page, testForm, formDef)
  expectSavedForm(form, formDef)
}
