/* eslint-disable playwright/expect-expect -- assertions are in helper */
import mongoose from 'mongoose'
import {
  BasicField,
  FormAuthType,
  FormResponseMode,
  MyInfoAttribute,
} from 'formsg-shared/types'

import { IFormModel } from 'src/types'

import {
  ALL_FIELDS as _ALL_FIELDS,
  NO_LOGIC,
  TEST_ALL_FIELDS_SHOWN_BY_LOGIC,
  TEST_FIELD_HIDDEN_BY_LOGIC,
  TEST_SUBMISSION_DISABLED_BY_CHAINED_LOGIC,
} from './constants'
import { test } from './fixtures'
import {
  createForm,
  createFormViaApi,
  createSubmissionTestRunner,
  createSubmissionTestRunnerForResponseMode,
  expectSavedForm,
  verifySubmissionDisabled,
} from './helpers'
import {
  createBlankVersion,
  createMyInfoField,
  createOptionalVersion,
  deleteDocById,
  getEncryptSettings,
  makeModel,
  makeMongooseFixtures,
} from './utils'

// TODO: Attachment fields don't work on storage mode unless we spin up localstack.
const ALL_FIELDS = _ALL_FIELDS.filter(
  (field) => field.fieldType !== BasicField.Attachment,
)

const runEncryptSubmissionTest = createSubmissionTestRunnerForResponseMode(
  FormResponseMode.Encrypt,
)
// Submission tests create their form via the API; the builder has its own
// tests. MyInfo still uses the builder, as it also covers the Singpass settings.
const runSubmissionTestWithApiForm =
  createSubmissionTestRunner(createFormViaApi)

let db: mongoose.Connection
let Form: IFormModel

test.describe('Storage form submission', () => {
  test.beforeAll(async () => {
    // Create models
    db = (await makeMongooseFixtures()).connection
    Form = makeModel(db, 'form.server.model', 'Form')
  })
  test.afterAll(async () => {
    // Don't drop the collection: other workers' tests may still use it.
    await db.close()
  })

  test.describe('builder', () => {
    test('Builder saves every field type', async ({ page }) => {
      test.setTimeout(60 * 1000)
      const formFields = ALL_FIELDS
      const formLogics = NO_LOGIC

      const { form } = await createForm(page, Form, FormResponseMode.Encrypt, {
        formFields,
        formLogics,
        formSettings: getEncryptSettings(),
      })
      expectSavedForm(form, { formFields, formLogics })
      await deleteDocById(Form, form._id)
    })

    test('Builder saves show-fields and prevent-submit logic', async ({
      page,
    }) => {
      const { formFields, formLogics } =
        TEST_SUBMISSION_DISABLED_BY_CHAINED_LOGIC

      const { form } = await createForm(page, Form, FormResponseMode.Encrypt, {
        formFields,
        formLogics,
        formSettings: getEncryptSettings(),
      })
      expectSavedForm(form, { formFields, formLogics })
      await deleteDocById(Form, form._id)
    })
  })

  test('Create and submit storage mode form with all fields', async ({
    page,
  }) => {
    test.setTimeout(60 * 1000)
    // Define
    const formFields = ALL_FIELDS
    const formLogics = NO_LOGIC
    const formSettings = getEncryptSettings()

    // Test
    await runSubmissionTestWithApiForm(page, Form, {
      formFields,
      formLogics,
      formSettings,
    })
  })

  test('Create and submit storage mode form with all fields optional', async ({
    page,
  }) => {
    test.setTimeout(60 * 1000)
    // Define
    const formFields = ALL_FIELDS.map((ff) =>
      createBlankVersion(createOptionalVersion(ff)),
    )
    const formLogics = NO_LOGIC
    const formSettings = getEncryptSettings()

    // Test
    await runSubmissionTestWithApiForm(page, Form, {
      formFields,
      formLogics,
      formSettings,
    })
  })

  test('Create and submit storage mode form with all fields shown by logic', async ({
    page,
  }) => {
    test.setTimeout(60 * 1000)
    // Define
    const { formFields, formLogics } = TEST_ALL_FIELDS_SHOWN_BY_LOGIC
    const formSettings = getEncryptSettings()

    // Test
    await runSubmissionTestWithApiForm(page, Form, {
      formFields,
      formLogics,
      formSettings,
    })
  })

  test('Create and submit storage mode form with a field hidden by logic', async ({
    page,
  }) => {
    // Define
    const { formFields, formLogics } = TEST_FIELD_HIDDEN_BY_LOGIC
    const formSettings = getEncryptSettings()

    // Test
    await runSubmissionTestWithApiForm(page, Form, {
      formFields,
      formLogics,
      formSettings,
    })
  })

  test('Create storage mode form with submission disabled by chained logic', async ({
    page,
  }) => {
    // Define
    const { formFields, formLogics, preventSubmitMessage } =
      TEST_SUBMISSION_DISABLED_BY_CHAINED_LOGIC
    const formSettings = getEncryptSettings()

    // Test
    const { form } = await createFormViaApi(page, Form, {
      formFields,
      formLogics,
      formSettings,
    })
    await verifySubmissionDisabled(
      page,
      { form, formFields, formSettings },
      preventSubmitMessage,
    )
    await deleteDocById(Form, form._id)
  })

  test('Create and submit storage mode form with MyInfo fields', async ({
    page,
  }) => {
    // Define
    const formFields = [
      // Short answer
      createMyInfoField(MyInfoAttribute.Name, 'LIM YONG XIANG', true),
      // Dropdown
      createMyInfoField(MyInfoAttribute.Sex, 'MALE', true),
      // Date
      createMyInfoField(MyInfoAttribute.DateOfBirth, '06/10/1980', true),
      // Mobile
      createMyInfoField(MyInfoAttribute.MobileNo, '97399245', false),
      // Unverified
      createMyInfoField(MyInfoAttribute.WorkpassStatus, 'Live', false),
    ]
    const formLogics = NO_LOGIC
    const formSettings = getEncryptSettings({
      authType: FormAuthType.MyInfo,
    })

    // Test
    await runEncryptSubmissionTest(page, Form, {
      formFields,
      formLogics,
      formSettings,
    })
  })
})
