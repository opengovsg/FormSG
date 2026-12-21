// Whether a step got a snapshot is a storage decision, so it must not change
// what a consumer receives: a snapshot-backed send (reconstructed from the
// frozen object) and a live-row send (legacy `getWebhookView`) must produce the
// same wire payload for the same step.
//
// Equality is asserted modulo attachment presigned URLs, which `sendWebhook`
// mints fresh per send, so byte-equality cannot hold on a fixture with
// attachments. The URL keys and their S3 targets are still compared.
import dbHandler from '__tests__/unit/backend/helpers/jest-db'
import formsg from '@opengovsg/formsg-sdk'
import axios, { AxiosResponse } from 'axios'
import { ObjectId } from 'bson'
import { MULTIRESPONDENT_FORM_SUBMISSION_VERSION } from 'formsg-shared/constants'
import { BasicField, SubmissionType, WorkflowType } from 'formsg-shared/types'
import mongoose from 'mongoose'

import { getMultirespondentSubmissionModel } from 'src/app/models/submission.server.model'
import * as WebhookValidationModule from 'src/app/modules/webhook/webhook.validation'
import { IMultirespondentSubmissionSchema, WebhookView } from 'src/types'
import { WebhookData } from 'src/types/submission'

import { sendWebhook } from '../../../../webhook/webhook.service'
import { buildV4Snapshot } from '../submission-snapshot.producer'
import { buildWebhookFormFields } from '../webhook-form-fields'
import {
  getWebhookPayloadPolicy,
  WebhookConsumerType,
} from '../webhook-payload-policy'
import { reconstructMrfWebhookData } from '../webhook-reconstruction'

jest.mock('axios')
const MockAxios = jest.mocked(axios)

jest.mock('src/app/modules/webhook/webhook.validation')
const MockWebhookValidation = jest.mocked(WebhookValidationModule)

const MOCK_WEBHOOK_URL = 'https://plumber.gov.sg/webhooks/parity'

const MOCK_AXIOS_RESPONSE = {
  data: { result: 'ok' },
  status: 200,
  statusText: 'success',
  headers: {},
  config: {},
} as AxiosResponse

const MultirespondentSubmissionModel =
  getMultirespondentSubmissionModel(mongoose)

const formId = new ObjectId()
const fieldId = new ObjectId().toHexString()
const attachmentFieldId = new ObjectId().toHexString()

const ENCRYPTED_CONTENT = 'v4-encrypted-content'
const ENCRYPTED_SUBMISSION_SECRET_KEY = 'wrapped-read-key-v4'
const VERIFIED_CONTENT = 'v4-verified-content'
const ATTACHMENT_METADATA = {
  [attachmentFieldId]: `${formId.toHexString()}/attachment-object-key`,
}
const STEP_TOKEN_HASH = 'STEP-TOKEN-HASH-SENTINEL'.padEnd(64, '0')
const ENCRYPTED_STEP_TOKEN =
  'STEP-TOKEN-SENDER-PK-SENTINEL;NONCE-SENTINEL:CIPHER-SENTINEL'

const workflow = [
  {
    _id: new ObjectId().toHexString(),
    workflow_type: WorkflowType.Static,
    emails: [],
    edit: [fieldId],
  },
  {
    _id: new ObjectId().toHexString(),
    workflow_type: WorkflowType.Static,
    emails: ['next@example.com'],
    edit: [fieldId],
  },
]

/**
 * Reduces each presigned URL to its path, so an attachment going missing or
 * pointing somewhere else still fails the comparison. Preserves undefined when
 * the field is absent so undefined vs {} remains a detectable shape mismatch.
 */
const comparablePayload = (data: WebhookData): unknown => {
  if (data.attachmentDownloadUrls === undefined) {
    return { ...data }
  }
  return {
    ...data,
    attachmentDownloadUrls: Object.fromEntries(
      Object.entries(data.attachmentDownloadUrls).map(([key, url]) => [
        key,
        new URL(url).pathname,
      ]),
    ),
  }
}

const collectKeys = (value: unknown): string[] => {
  if (Array.isArray(value)) return value.flatMap(collectKeys)
  if (value && typeof value === 'object') {
    return Object.entries(value as Record<string, unknown>).flatMap(
      ([key, child]) => [key, ...collectKeys(child)],
    )
  }
  return []
}

const capturePostedPayload = async (
  submission: IMultirespondentSubmissionSchema,
  view?: WebhookView,
  url = MOCK_WEBHOOK_URL,
): Promise<WebhookData> => {
  MockAxios.post.mockClear()
  MockAxios.post.mockResolvedValue(MOCK_AXIOS_RESPONSE)

  const liveView = view ?? (await submission.getWebhookView())
  const result = await sendWebhook(liveView, url)
  expect(result.isOk()).toBe(true)

  return (MockAxios.post.mock.calls[0][1] as WebhookView).data
}

describe('[GATE] v4 initial-send route parity', () => {
  beforeAll(async () => {
    await dbHandler.connect()
  })
  afterEach(async () => {
    await dbHandler.clearDatabase()
    jest.clearAllMocks()
  })
  afterAll(async () => await dbHandler.closeDatabase())

  beforeEach(() => {
    MockWebhookValidation.validateWebhookUrl.mockResolvedValue(undefined)
  })

  const createRow = async (): Promise<IMultirespondentSubmissionSchema> =>
    await MultirespondentSubmissionModel.create({
      form: formId,
      submissionType: SubmissionType.Multirespondent,
      form_fields: [
        { _id: fieldId, title: 'Name', fieldType: BasicField.ShortText },
        {
          _id: attachmentFieldId,
          title: 'Evidence',
          fieldType: BasicField.Attachment,
        },
      ],
      form_logics: [],
      workflow,
      submissionPublicKey: 'submission-public-key',
      encryptedSubmissionSecretKey: ENCRYPTED_SUBMISSION_SECRET_KEY,
      encryptedContent: ENCRYPTED_CONTENT,
      verifiedContent: VERIFIED_CONTENT,
      attachmentMetadata: new Map(Object.entries(ATTACHMENT_METADATA)),
      version: MULTIRESPONDENT_FORM_SUBMISSION_VERSION,
      workflowStep: 0,
      mrfVersion: 2,
      submittedSteps: [
        {
          isApproval: false,
          submittedAt: new Date().toISOString(),
          snapshotTokens: { v4: 'tok-parity' },
        },
      ],
      stepTokenHash: STEP_TOKEN_HASH,
      encryptedStepToken: ENCRYPTED_STEP_TOKEN,
    })

  const bothRoutes = async (
    webhookType: WebhookConsumerType = 'plumber',
  ): Promise<{
    snapshotBacked: WebhookData
    liveRow: WebhookData
  }> => {
    const submission = await createRow()
    const submissionIndex = (submission.submittedSteps?.length ?? 1) - 1

    const snapshot = buildV4Snapshot({
      formId: formId.toHexString(),
      submissionId: String(submission._id),
      submissionIndex,
      workflowStep: submission.workflowStep,
      encryptedContent: ENCRYPTED_CONTENT,
      encryptedSubmissionSecretKey: ENCRYPTED_SUBMISSION_SECRET_KEY,
      verifiedContent: VERIFIED_CONTENT,
      attachmentMetadata: ATTACHMENT_METADATA,
      formFields: buildWebhookFormFields(submission.form_fields),
      createdAt: submission.submittedSteps?.[submissionIndex]
        ?.submittedAt as string,
    })
    const liveView = await submission.getWebhookView()
    const snapshotBacked = await capturePostedPayload(submission, {
      data: reconstructMrfWebhookData({
        liveData: liveView.data,
        snapshot,
        submissionIndex,
        policy: getWebhookPayloadPolicy({
          webhookType,
          webhookFormat: 'v4',
        }),
      })._unsafeUnwrap(),
    })

    // Route B — no snapshot for this step, so the live-row view is sent.
    const liveRow = await capturePostedPayload(submission)

    return { snapshotBacked, liveRow }
  }

  it.each<WebhookConsumerType>(['plumber', 'generic'])(
    'delivers identical question labels and submission data with or without a snapshot (%s)',
    async (webhookType) => {
      // Act: deliver the same saved submission through both supported routes.
      const { snapshotBacked, liveRow } = await bothRoutes(webhookType)

      // Assert: snapshot storage does not change the consumer's payload, question labels, or field types.
      expect(comparablePayload(snapshotBacked)).toEqual(
        comparablePayload(liveRow),
      )
      expect(liveRow.formFields).toEqual({
        [fieldId]: { question: 'Name', fieldType: 'textfield' },
        [attachmentFieldId]: {
          question: 'Evidence',
          fieldType: 'attachment',
          allowMultiple: false,
        },
      })
    },
  )

  it.each<WebhookConsumerType>(['plumber', 'generic'])(
    'derives the wire version from mrfVersion identically on both routes (%s)',
    async (webhookType) => {
      const { snapshotBacked, liveRow } = await bothRoutes(webhookType)

      expect(snapshotBacked.version).toBe(4)
      expect(liveRow.version).toBe(4)
    },
  )

  it('locks the generic V4 wire key set to the Plumber contract', async () => {
    const row = await createRow()
    const generic = await capturePostedPayload(
      row,
      undefined,
      'https://example.com/hook',
    )
    const plumber = await capturePostedPayload(row)
    const keys = (data: WebhookData) =>
      Object.keys(JSON.parse(JSON.stringify(data))).sort()
    expect(keys(generic)).toEqual([
      'attachmentDownloadUrls',
      'created',
      'encryptedContent',
      'encryptedSubmissionSecretKey',
      'formFields',
      'formId',
      'paymentContent',
      'submissionId',
      'verifiedContent',
      'version',
      'workflowContent',
    ])
    expect(keys(generic)).toEqual(keys(plumber))
  })

  it('ships the read key but never a step token, for either consumer class', async () => {
    for (const webhookType of ['plumber', 'generic'] as WebhookConsumerType[]) {
      const { snapshotBacked, liveRow } = await bothRoutes(webhookType)

      for (const payload of [snapshotBacked, liveRow]) {
        expect(payload.encryptedSubmissionSecretKey).toBeDefined()

        const serialised = JSON.stringify(payload)
        expect(serialised).not.toContain(STEP_TOKEN_HASH)
        expect(serialised).not.toContain(ENCRYPTED_STEP_TOKEN)
        // No key anywhere in the body may name a step token either.
        expect(collectKeys(payload)).not.toContain(
          expect.stringMatching(/steptoken/i),
        )
      }
    }
  })

  it('decrypts a delivered V4 webhook with question metadata and its attachment', async () => {
    // Prepare: a stored submission and attachment encrypted with the same submission key.
    const sdk = formsg({ mode: 'test' })
    const keys = sdk.crypto.generate()
    const responses = {
      [attachmentFieldId]: {
        fieldType: 'attachment',
        answer: { value: 'evidence.txt', hasBeenScanned: true },
        provenance: { stepNumber: 0 },
      },
    }
    const encrypted = sdk.cryptoV3.encrypt(responses, keys.publicKey)
    const plaintext = new Uint8Array([104, 101, 108, 108, 111])
    const file = await sdk.cryptoV3.encryptFile(
      plaintext,
      encrypted.submissionPublicKey,
    )
    const row = await createRow()
    row.encryptedContent = encrypted.encryptedContent
    row.encryptedSubmissionSecretKey = encrypted.encryptedSubmissionSecretKey
    row.verifiedContent = undefined
    await row.save()
    // Act: deliver the V4 webhook and decrypt its payload and downloaded attachment.
    const payload = await capturePostedPayload(row)
    MockAxios.get.mockResolvedValue({
      data: {
        encryptedFile: {
          ...file,
          binary: Buffer.from(file.binary).toString('base64'),
        },
      },
    })
    const params = {
      ...payload,
      encryptedSubmissionSecretKey: payload.encryptedSubmissionSecretKey!,
    }
    expect(payload.formFields?.[attachmentFieldId]).toEqual({
      question: 'Evidence',
      fieldType: 'attachment',
      allowMultiple: false,
    })
    expect(
      sdk.cryptoV4.decrypt(keys.secretKey, params)?.responses[attachmentFieldId]
        .question,
    ).toBe('Evidence')
    const result = await sdk.cryptoV4.decryptWithAttachments(
      keys.secretKey,
      params,
    )
    // Assert: the consumer recovers the submitted responses, attachment filename and file contents.
    expect(result).toMatchObject({
      content: {
        responses: {
          [attachmentFieldId]: {
            ...responses[attachmentFieldId],
            question: 'Evidence',
          },
        },
      },
      attachments: {
        [attachmentFieldId]: { filename: 'evidence.txt', content: plaintext },
      },
    })
  })
})
