/* eslint-disable playwright/expect-expect -- assertions are in helper */
import {
  BasicField,
  FormAuthType,
  FormResponseMode,
  MyInfoAttribute,
} from 'formsg-shared/types'

import {
  ALL_FIELDS as _ALL_FIELDS,
  NO_LOGIC,
  TEST_ALL_FIELDS_SHOWN_BY_LOGIC,
  TEST_FIELD_HIDDEN_BY_LOGIC,
  TEST_SUBMISSION_DISABLED_BY_CHAINED_LOGIC,
} from './constants'
import { test } from './fixtures'
import {
  createStorageFormViaApi,
  createSubmissionTestRunner,
  createSubmissionTestRunnerForResponseMode,
  runBuilderTest,
  verifySubmissionDisabled,
} from './helpers'
import {
  createBlankVersion,
  createMyInfoField,
  createOptionalVersion,
  getEncryptSettings,
} from './utils'

// TODO: Attachment fields don't work on storage mode unless we spin up localstack.
const ALL_FIELDS = _ALL_FIELDS.filter(
  (field) => field.fieldType !== BasicField.Attachment,
)

const runSubmissionTest = createSubmissionTestRunner(createStorageFormViaApi)
const runBuilderSubmissionTest = createSubmissionTestRunnerForResponseMode(
  FormResponseMode.Encrypt,
)

test.describe('Storage form submission', () => {
  test.describe('builder', () => {
    test('Builder saves every field type', async ({ page, testForm }) => {
      test.setTimeout(60 * 1000)
      await runBuilderTest(page, testForm, {
        formFields: ALL_FIELDS,
        formLogics: NO_LOGIC,
      })
    })

    test('Builder saves show-fields and prevent-submit logic', async ({
      page,
      testForm,
    }) => {
      await runBuilderTest(
        page,
        testForm,
        TEST_SUBMISSION_DISABLED_BY_CHAINED_LOGIC,
      )
    })
  })

  test('Create and submit storage mode form with all fields', async ({
    page,
    testForm,
  }) => {
    // Define
    const formFields = ALL_FIELDS
    const formLogics = NO_LOGIC
    const formSettings = getEncryptSettings()

    // Test
    await runSubmissionTest(page, testForm, {
      formFields,
      formLogics,
      formSettings,
    })
  })

  test('Create and submit storage mode form with all fields optional', async ({
    page,
    testForm,
  }) => {
    // Define
    const formFields = ALL_FIELDS.map((ff) =>
      createBlankVersion(createOptionalVersion(ff)),
    )
    const formLogics = NO_LOGIC
    const formSettings = getEncryptSettings()

    // Test
    await runSubmissionTest(page, testForm, {
      formFields,
      formLogics,
      formSettings,
    })
  })

  test('Create and submit storage mode form with all fields shown by logic', async ({
    page,
    testForm,
  }) => {
    // Define
    const { formFields, formLogics } = TEST_ALL_FIELDS_SHOWN_BY_LOGIC
    const formSettings = getEncryptSettings()

    // Test
    await runSubmissionTest(page, testForm, {
      formFields,
      formLogics,
      formSettings,
    })
  })

  test('Build a show-fields rule and submit the same form with the field hidden', async ({
    page,
    testForm,
  }) => {
    // Define
    test.setTimeout(60 * 1000)
    const { formFields, formLogics } = TEST_FIELD_HIDDEN_BY_LOGIC
    const formSettings = getEncryptSettings()

    // Test
    await runBuilderSubmissionTest(page, testForm, {
      formFields,
      formLogics,
      formSettings,
    })
  })

  test('Create storage mode form with submission disabled by chained logic', async ({
    page,
    testForm,
  }) => {
    // Define
    const { formFields, formLogics, preventSubmitMessage } =
      TEST_SUBMISSION_DISABLED_BY_CHAINED_LOGIC
    const formSettings = getEncryptSettings()

    // Test
    const { form } = await createStorageFormViaApi(page, testForm, {
      formFields,
      formLogics,
      formSettings,
    })
    await verifySubmissionDisabled(
      page,
      { form, formFields, formSettings },
      preventSubmitMessage,
    )
  })

  test('Create and submit storage mode form with MyInfo fields', async ({
    page,
    testForm,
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

    // Start from a seeded form and exercise Singpass settings and MyInfo fields in the UI.
    await runBuilderSubmissionTest(page, testForm, {
      formFields,
      formLogics,
      formSettings,
    })
  })
})
