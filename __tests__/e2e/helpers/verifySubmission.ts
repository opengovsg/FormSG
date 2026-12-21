import { expect, Page } from '@playwright/test'
import { BasicField, FormAuthType, FormResponseMode } from 'formsg-shared/types'

import { IFormSchema, SPCPFieldTitle } from 'src/types'

import {
  ADMIN_EMAIL,
  ADMIN_FORM_PAGE_RESPONSES,
  E2eFieldMetadata,
  E2eFormResponseMode,
  E2eSettingsOptions,
} from '../constants'
import {
  expectAttachment,
  expectContains,
  expectNotToContain,
  getAutoreplyEmail,
  getResponseArray,
  getResponseTitle,
  getSubmission,
} from '../utils'

const MAIL_FROM = 'donotreply@mail.form.gov.sg'

export type VerifySubmissionBaseInputs = {
  form: IFormSchema
  responseId: string
  formFields: E2eFieldMetadata[]
  formSettings: E2eSettingsOptions
}

/**
 * Get the submission email from maildev, and ensure that the contents and attachments
 * match what is submitted.
 * @param {Page} page the Playwright page
 * @param {IFormSchema} form the form from the database
 * @param {E2eFormResponseMode} formResponseMode the response mode of the form, including the secret key if the form is in encrypt mode
 * @param {string} responseId the response id of the submission to be verified
 * @param {E2eFieldMetadata[]} formFields the field metadata used to create and fill the form
 * @param {E2eSettingsOptions} formSettings the form settings used to create the form
 */
export const verifySubmission = async (
  page: Page,
  data: VerifySubmissionBaseInputs & {
    formResponseMode: E2eFormResponseMode
  },
): Promise<void> => {
  const { formResponseMode, responseId, formFields } = data

  // Verify the submission content
  switch (formResponseMode.responseMode) {
    case FormResponseMode.Email:
      await verifyEmailSubmission(page, data)
      break
    case FormResponseMode.Encrypt:
      await verifyEncryptSubmission(page, data)

      await page.goto(ADMIN_FORM_PAGE_RESPONSES(data.form._id))
      await page
        .getByLabel(/Enter or upload Secret Key/)
        .fill(formResponseMode.secretKey)
      await page.getByRole('button', { name: 'Unlock responses' }).click()
      await expect(page.getByText(responseId, { exact: true })).toBeVisible()
      break
  }

  // Verify that post-submission actions were taken

  // Email autoreplies should be sent
  for (const field of formFields) {
    if (field.fieldType !== BasicField.Email) continue
    if (field.val && field.autoReplyOptions.hasAutoReply) {
      const { autoReplySender, autoReplySubject, autoReplyMessage } =
        field.autoReplyOptions

      const email = await getAutoreplyEmail(responseId, field.val)

      // Check content of autoreply emails
      expect(email.subject === autoReplySubject).toBeTruthy()
      expect(email.from[0].name === autoReplySender).toBeTruthy()
      expect(email.html.includes(autoReplyMessage)).toBeTruthy()
    }
  }
}

/**
 * Get the submission email from maildev, and ensure that the contents and attachments
 * match what is submitted.
 * @param {IFormSchema} form the form from the database
 * @param {string} responseId the response id of the submission to be verified
 * @param {E2eFieldMetadata[]} formFields the field metadata used to create and fill the form
 * @param {E2eSettingsOptions} formSettings the form settings used to create the form
 */
export const verifyEmailSubmission = async (
  page: Page,
  { form, responseId, formFields, formSettings }: VerifySubmissionBaseInputs,
): Promise<void> => {
  // Get the submission from the email, via the subject.
  const submission = await getSubmission(
    page,
    form.title,
    responseId,
    FormResponseMode.Email,
  )

  // Verify email metadata
  expect(submission.from).toContain(MAIL_FROM)

  const emails = [ADMIN_EMAIL, ...(formSettings.emails ?? [])]

  for (const email of emails) {
    expect(submission.to).toContain(email)
  }

  // Subject need not be verified, since we got the email via the subject.

  const expectSubmissionContains = expectContains(submission.html)

  // Verify form responses in email
  for (const field of formFields) {
    const responseArray = getResponseArray(field, {
      mode: FormResponseMode.Email,
    })
    if (!responseArray) continue
    expectSubmissionContains([
      getResponseTitle(field, { mode: FormResponseMode.Email }),
      ...responseArray,
    ])
    if (!submission.attachments) continue
    expectAttachment(field, submission.attachments)
  }

  if (
    formSettings.isSubmitterIdCollectionEnabled &&
    formSettings.authType !== FormAuthType.NIL
  ) {
    // Verify that form auth correctly returned NRIC (SP/MyInfo) and UEN (CP)
    if (!formSettings.nric) throw new Error('No nric provided!')
    switch (formSettings.authType) {
      case FormAuthType.SP:
      case FormAuthType.MyInfo:
        expectSubmissionContains([SPCPFieldTitle.SpNric, formSettings.nric])
        break
      case FormAuthType.CP:
        expectSubmissionContains([SPCPFieldTitle.CpUid, formSettings.nric])
        if (!formSettings.uen) throw new Error('No uen provided!')
        expectSubmissionContains([SPCPFieldTitle.CpUen, formSettings.uen])
        break
    }
  }
}

export const verifyEncryptSubmission = async (
  page: Page,
  { form, responseId, formFields, formSettings }: VerifySubmissionBaseInputs,
): Promise<void> => {
  if (formSettings.emails) {
    // (Optional) Step 1: Verify that there's an email notification in maildev
    // Get the submission from the email, via the subject.
    await page.evaluate(
      ([responseId, form_title]) => {
        console.log(
          `Checking maildev for submission_id=${responseId} for form=${form_title}`,
        )
      },
      [responseId, form.title],
    )

    const submission = await getSubmission(
      page,
      form.title,
      responseId,
      FormResponseMode.Encrypt,
    )

    // Verify email metadata
    expect(submission.from).toContain(MAIL_FROM)

    const emails = [ADMIN_EMAIL, ...(formSettings.emails ?? [])]

    for (const email of emails) {
      expect(submission.to).toContain(email)
    }

    // Subject need not be verified, since we got the email via the subject.

    const expectSubmissionContains = expectContains(submission.html)

    // Verify form responses in email
    for (const field of formFields) {
      const responseArray = getResponseArray(field, {
        mode: FormResponseMode.Encrypt,
        csv: false,
      })
      if (!responseArray) continue
      expectSubmissionContains([
        getResponseTitle(field, { mode: FormResponseMode.Encrypt, csv: false }),
        ...responseArray,
      ])
      if (!submission.attachments) continue
      expectAttachment(field, submission.attachments)
    }

    if (
      formSettings.isSubmitterIdCollectionEnabled &&
      formSettings.authType !== FormAuthType.NIL
    ) {
      // Verify that form auth correctly returned NRIC (SP/MyInfo) and UEN (CP)
      if (!formSettings.nric) throw new Error('No nric provided!')
      switch (formSettings.authType) {
        case FormAuthType.SP:
        case FormAuthType.MyInfo:
          expectSubmissionContains([SPCPFieldTitle.SpNric, formSettings.nric])
          break
        case FormAuthType.CP:
          expectSubmissionContains([SPCPFieldTitle.CpUid, formSettings.nric])
          if (!formSettings.uen) throw new Error('No uen provided!')
          expectSubmissionContains([SPCPFieldTitle.CpUen, formSettings.uen])
          break
      }
    }

    const expectSubmissionNotToContain = expectNotToContain(submission.html)
    if (!formSettings.isSubmitterIdCollectionEnabled) {
      // Verify that the submission does not contain any singpass or corppass validated fields
      expectSubmissionNotToContain([
        SPCPFieldTitle.SpNric,
        SPCPFieldTitle.CpUid,
        SPCPFieldTitle.CpUen,
      ])
      if (formSettings.nric) {
        expectSubmissionNotToContain([formSettings.nric])
      }
      if (formSettings.uen) {
        expectSubmissionNotToContain([formSettings.uen])
      }
    }
  }
}
