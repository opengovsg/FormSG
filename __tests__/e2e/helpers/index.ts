import { Page } from '@playwright/test'
import { FormResponseMode } from 'formsg-shared/types'

import { IFormModel } from 'src/types'

import { E2eForm } from '../constants'
import { deleteDocById } from '../utils'

import { createForm, CreateFormReturn } from './createForm'
import { submitForm } from './submitForm'
import { verifySubmission } from './verifySubmission'

export * from './createForm'
export * from './submitForm'
export * from './verifySubmission'

type CreateFormFn = (
  page: Page,
  Form: IFormModel,
  formDef: E2eForm,
) => Promise<CreateFormReturn>

export const createSubmissionTestRunner =
  (createFormFn: CreateFormFn) =>
  async (page: Page, Form: IFormModel, formDef: E2eForm): Promise<void> => {
    const { form, formResponseMode } = await createFormFn(page, Form, formDef)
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
    await deleteDocById(Form, form._id)
  }

export const createSubmissionTestRunnerForResponseMode = (
  responseMode: FormResponseMode,
) =>
  createSubmissionTestRunner((page, Form, formDef) =>
    createForm(page, Form, responseMode, formDef),
  )
