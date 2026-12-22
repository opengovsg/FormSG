import expressHandler from '__tests__/unit/backend/helpers/jest-express'
import {
  adaptV3ToV4,
  adaptV4ToV3,
  isFieldResponsesV4,
} from '@opengovsg/formsg-sdk/adapters'
import { ObjectId } from 'bson'
import crypto from 'crypto'
import { featureFlags } from 'formsg-shared/constants'
import {
  BasicField,
  CorppassAttribute,
  FormAuthType,
  FormResponseMode,
  MyInfoAttribute,
  MyInfoChildAttributes,
} from 'formsg-shared/types'
import { getOrderedAttachmentFiles } from 'formsg-shared/utils/attachment'
import { StatusCodes } from 'http-status-codes'
import { err, errAsync, ok, okAsync } from 'neverthrow'
import nacl from 'tweetnacl'
import { decodeBase64, encodeBase64, encodeUTF8 } from 'tweetnacl-util'

import formsgSdk from 'src/app/config/formsg-sdk'
import { createLoggerWithLabel } from 'src/app/config/logger'
import {
  MyInfoHashDidNotMatchError,
  MyInfoMissingHashError,
} from 'src/app/modules/myinfo/myinfo.errors'
import { MyInfoService } from 'src/app/modules/myinfo/myinfo.service'
import * as MyInfoUtil from 'src/app/modules/myinfo/myinfo.util'
import * as OidcService from 'src/app/modules/spcp/spcp.oidc.service'
import * as SpcpUtil from 'src/app/modules/spcp/spcp.util'
import * as VerifiedContentService from 'src/app/modules/verified-content/verified-content.service'
import * as LogicAdaptor from 'src/app/utils/logic-adaptor'

import * as FeatureFlagService from '../../../feature-flags/feature-flags.service'
import * as FormService from '../../../form/form.service'
import {
  SubmissionNotFoundError,
  ValidateFieldErrorV4,
} from '../../submission.errors'
import * as SubmissionService from '../../submission.service'
import {
  generateHashedSubmitterId,
  generateLegacyHashedSubmitterId,
} from '../../submission.utils'
import {
  createFormsgAndRetrieveForm,
  encryptSubmission,
  ensureMrfStepLoginNotSuspended,
  handleNdiResponses,
  scanAndRetrieveAttachments,
  validateMultirespondentRemindBody,
  validateMultirespondentSubmission,
  validateMultirespondentSubmissionParams,
  validatePaymentSubmission,
  validateUpdateMultirespondentSubmissionParams,
  verifyLoginIdentityAnswers,
  verifyMyInfoHashes,
} from '../multirespondent-submission.middleware'
import {
  checkFormIsMultirespondent,
  getMultirespondentSubmission,
} from '../multirespondent-submission.service'
import * as MrfUtils from '../multirespondent-submission.utils'
import * as stepToken from '../step-token'

jest.mock('src/app/config/logger', () => {
  const logger = { info: jest.fn(), warn: jest.fn(), error: jest.fn() }
  return {
    ...jest.requireActual('src/app/config/logger'),
    createLoggerWithLabel: () => logger,
  }
})
jest.mock('../../../feature-flags/feature-flags.service')
jest.mock('../../../form/form.service')
jest.mock('../multirespondent-submission.service')
// RATIONALE: The factory mocks are required to prevent Jest from
// hanging when automock is enabled, due to retries against localhost.
jest.mock('../../../spcp/spcp.oidc.service', () => ({
  __esModule: true,
  getOidcService: jest.fn(),
}))
jest.mock('../../../myinfo/myinfo.service', () => ({
  __esModule: true,
  MyInfoService: {
    verifyLoginJwt: jest.fn(),
    fetchMyInfoHashes: jest.fn(),
    checkMyInfoHashes: jest.fn(),
  },
}))
jest.mock('../../../verified-content/verified-content.service')
jest.mock('src/app/modules/myinfo/myinfo.util')
jest.mock('src/app/modules/spcp/spcp.util')
jest.mock('@opengovsg/formsg-sdk/adapters', () => ({
  __esModule: true,
  adaptV3ToV4: jest.fn(),
  adaptV4ToV3: jest.fn(),
  isFieldResponsesV4: jest.fn(),
}))
jest.mock('src/app/utils/logic-adaptor')
jest.mock('../multirespondent-submission.utils', () => {
  const actual = jest.requireActual(
    '../multirespondent-submission.utils',
  ) as typeof import('../multirespondent-submission.utils')
  return {
    ...actual,
    validateMrfFieldResponses: jest.fn(),
  }
})
jest.mock('src/app/config/formsg-sdk', () => ({
  __esModule: true,
  default: {
    cryptoV3: {
      decryptFromSubmissionKey: jest.fn(),
      encrypt: jest.fn(),
    },
  },
}))

describe('Multirespondent Submission Middleware', () => {
  describe('scanAndRetrieveAttachments', () => {
    afterEach(() => jest.restoreAllMocks())

    it('stores the scanned attachment checksum as hexadecimal', async () => {
      const fieldId = new ObjectId().toHexString()
      const content = Buffer.from('hello')
      const scanned = {
        fieldType: BasicField.Attachment,
        answer: { value: 'hello.txt', content, hasBeenScanned: false },
        provenance: {},
      }
      const scan = jest
        .spyOn(
          SubmissionService,
          'triggerGuardDutyScanThenDownloadCleanFileChainV4',
        )
        .mockReturnValueOnce(okAsync(scanned as any))
      const req = {
        get: jest.fn(),
        headers: {},
        body: { responses: { [fieldId]: scanned } },
        formsg: {
          formDef: {
            _id: new ObjectId(),
            form_fields: [{ _id: fieldId, fieldType: BasicField.Attachment }],
          },
        },
      }
      const next = jest.fn()

      await scanAndRetrieveAttachments(req as any, {} as any, next)

      expect(scan).toHaveBeenCalledTimes(1)
      expect(req.body.responses[fieldId].answer).toEqual({
        value: 'hello.txt',
        content,
        hasBeenScanned: true,
        md5Hash: '5d41402abc4b2a76b9719d911017c592',
      })
      expect(next).toHaveBeenCalledWith()
    })

    it.each([
      ['a field the form does not have', []],
      [
        'a field that is not an attachment field',
        (fieldId: string) => [
          { _id: fieldId, fieldType: BasicField.ShortText },
        ],
      ],
    ])(
      'rejects an attachment response for %s without scanning',
      async (_name, formFields) => {
        const fieldId = new ObjectId().toHexString()
        const scan = jest.spyOn(
          SubmissionService,
          'triggerGuardDutyScanThenDownloadCleanFileChainV4',
        )
        const req = {
          get: jest.fn(),
          headers: {},
          body: {
            responses: {
              [fieldId]: {
                fieldType: BasicField.Attachment,
                answer: { value: crypto.randomUUID(), hasBeenScanned: false },
                provenance: {},
              },
            },
          },
          formsg: {
            formDef: {
              _id: new ObjectId(),
              form_fields:
                typeof formFields === 'function'
                  ? formFields(fieldId)
                  : formFields,
            },
          },
        }
        const res = expressHandler.mockResponse()
        const next = jest.fn()

        await scanAndRetrieveAttachments(req as any, res, next)

        expect(scan).not.toHaveBeenCalled()
        expect(next).not.toHaveBeenCalled()
        expect(res.status).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST)
      },
    )

    it('checks attachment responses against the snapshotted fields of a later step', async () => {
      const fieldId = new ObjectId().toHexString()
      const scan = jest.spyOn(
        SubmissionService,
        'triggerGuardDutyScanThenDownloadCleanFileChainV4',
      )
      const req = {
        get: jest.fn(),
        headers: {},
        body: {
          responses: {
            [fieldId]: {
              fieldType: BasicField.Attachment,
              answer: { value: crypto.randomUUID(), hasBeenScanned: false },
              provenance: {},
            },
          },
        },
        formsg: {
          formDef: {
            _id: new ObjectId(),
            form_fields: [{ _id: fieldId, fieldType: BasicField.Attachment }],
          },
          snapshottedFormDef: { form_fields: [] },
        },
      }
      const res = expressHandler.mockResponse()
      const next = jest.fn()

      await scanAndRetrieveAttachments(req as any, res, next)

      expect(scan).not.toHaveBeenCalled()
      expect(next).not.toHaveBeenCalled()
      expect(res.status).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST)
    })

    describe('a later step', () => {
      const fieldId = new ObjectId().toHexString()
      const attachmentField = (allowMultiple: boolean) => ({
        _id: fieldId,
        fieldType: BasicField.Attachment,
        allowMultiple,
      })
      const md5 = (content: Buffer) =>
        crypto.createHash('md5').update(content).digest('hex')

      const runLaterStep = async (
        { allowMultipleThen, allowMultipleNow }: Record<string, boolean>,
        answer: Record<string, unknown>,
      ) => {
        const response = {
          fieldType: BasicField.Attachment,
          answer,
          provenance: {},
        }
        jest
          .spyOn(
            SubmissionService,
            'triggerGuardDutyScanThenDownloadCleanFileChainV4',
          )
          .mockImplementation((file) =>
            allowMultipleThen
              ? okAsync({
                  ...file,
                  answer: {
                    ...file.answer,
                    content: Buffer.from(file.answer.filename),
                  },
                })
              : okAsync(response as any),
          )
        const req = {
          get: jest.fn(),
          headers: {},
          body: { responses: { [fieldId]: response } },
          formsg: {
            formDef: {
              _id: new ObjectId(),
              form_fields: [attachmentField(allowMultipleNow)],
            },
            snapshottedFormDef: {
              form_fields: [attachmentField(allowMultipleThen)],
            },
          },
        }
        const res = expressHandler.mockResponse()
        const next = jest.fn()

        await scanAndRetrieveAttachments(req as any, res, next)

        expect(res.status).not.toHaveBeenCalled()
        expect(next).toHaveBeenCalledWith()
        return req.body.responses[fieldId].answer
      }

      it('keeps one file sent before the field took several files', async () => {
        const content = Buffer.from('%PDF-1.7')

        const answer = await runLaterStep(
          { allowMultipleThen: false, allowMultipleNow: true },
          { value: 'report.pdf', content, hasBeenScanned: true },
        )

        expect(answer).toEqual({
          value: 'report.pdf',
          content,
          hasBeenScanned: true,
          md5Hash: md5(content),
        })
      })

      it('keeps individual files when the live field switches to single upload', async () => {
        const files = ['a.pdf', 'b.pdf'].map((name) => ({
          name,
          key: crypto.randomUUID(),
        }))
        const value = JSON.stringify(files)
        const answer = await runLaterStep(
          { allowMultipleThen: true, allowMultipleNow: false },
          {
            value,
            filename: fieldId,
            content: Buffer.alloc(0),
            hasBeenScanned: false,
          },
        )

        expect(
          getOrderedAttachmentFiles(answer)?.map(({ order, file }) => ({
            order,
            file,
          })),
        ).toEqual(
          files.map(({ name }, order) => ({
            order,
            file: {
              filename: name,
              hasBeenScanned: true,
              md5Hash: md5(Buffer.from(name)),
            },
          })),
        )
        expect(answer).not.toHaveProperty('hasBeenScanned')
      })

      it('stores an ordinary attachment sent again unchanged as before', async () => {
        const content = Buffer.from('%PDF-1.7')
        const stepOneAnswer = {
          value: 'report.pdf',
          content,
          hasBeenScanned: true,
          md5Hash: md5(content),
        }

        const answer = await runLaterStep(
          { allowMultipleThen: false, allowMultipleNow: false },
          { ...stepOneAnswer },
        )

        expect(answer).toEqual(stepOneAnswer)
      })
    })
  })

  describe('validateMultirespondentRemindBody', () => {
    const runValidator = (body: Record<string, unknown>): Promise<unknown> =>
      new Promise((resolve) =>
        validateMultirespondentRemindBody(
          { body, method: 'POST', headers: {}, query: {}, params: {} } as any,
          {} as any,
          resolve as any,
        ),
      )

    it('accepts a reminder body carrying both the secret key and the step token', async () => {
      const error = await runValidator({
        submissionSecretKey: 'k',
        stepToken: 't',
      })
      expect(error).toBeFalsy()
    })
  })

  describe('validateMultirespondentSubmissionParams', () => {
    const runValidator = (body: Record<string, unknown>): Promise<unknown> =>
      new Promise((resolve) =>
        validateMultirespondentSubmissionParams(
          { body, method: 'POST', headers: {}, query: {}, params: {} } as any,
          {} as any,
          resolve as any,
        ),
      )

    it.each([
      [BasicField.ShortText, { value: '' }],
      [BasicField.Rating, { value: '5' }],
      [BasicField.Email, { value: 'a@example.com', signature: 'sig' }],
      [BasicField.Radio, { value: 'Other', isOthersInput: true }],
      [BasicField.Checkbox, { value: ['A'], othersInput: 'B' }],
      [BasicField.Attachment, { value: 'key', hasBeenScanned: false }],
      [BasicField.Table, { row: { rowNum: 0, value: { col: 1 } } }],
      [
        BasicField.Children,
        {
          child0: {
            type: 'birth',
            value: { childname: { value: 'A', myInfo: { attr: 'childname' } } },
          },
        },
      ],
      [
        BasicField.Address,
        {
          postalCode: { value: '' },
          blockNumber: { value: '' },
          streetName: { value: '' },
          buildingName: { value: '' },
          levelNumber: { value: '' },
          unitNumber: { value: '' },
        },
      ],
      [BasicField.Signature, { type: 'draw', value: [[[0, 0, 0]]] }],
    ])('keeps a well-formed %s answer unchanged', async (fieldType, answer) => {
      const id = new ObjectId().toHexString()
      const body = { version: 4, responses: { [id]: { fieldType, answer } } }

      expect(await runValidator(body)).toBeFalsy()
      expect(body.responses[id].answer).toEqual(answer)
    })

    it('rejects a malformed answer when updating a submission', async () => {
      const body = {
        version: 4,
        submissionSecretKey: 'key',
        responses: {
          [new ObjectId().toHexString()]: {
            fieldType: BasicField.Children,
            answer: null,
          },
        },
      }
      const error = await new Promise((resolve) =>
        validateUpdateMultirespondentSubmissionParams(
          { body, method: 'PUT', headers: {}, query: {}, params: {} } as any,
          {} as any,
          resolve as any,
        ),
      )

      expect(error).toBeTruthy()
    })

    it('accepts a payment amount below the global minimum, which is enforced in the controller where global_min_amount_override applies', async () => {
      const error = await runValidator({
        version: 4,
        payments: { amount_cents: 10 },
      })
      expect(error).toBeFalsy()
    })

    it('rejects a payment amount above the global maximum', async () => {
      const error = await runValidator({
        version: 4,
        payments: { amount_cents: 200 * 1000 * 100 + 1 },
      })
      expect(error).toBeTruthy()
    })
  })

  // Helper function to create fresh mockReq objects for each test
  const createMockReq = (params: { formId: string; submissionId?: string }) =>
    ({
      params,
      body: {
        respondentEmails: ['test@example.com'],
      },
      formsg: undefined,
      growthbook: {
        isOn: jest.fn().mockReturnValue(false),
        setAttributes: jest.fn().mockResolvedValue(undefined),
        getAttributes: jest.fn().mockReturnValue({
          unclobberedAttributeKey: 'unclobberedValue',
        }),
      },
      // Add Express request methods and properties
      get: jest.fn((name: string) => {
        if (name === 'cf-connecting-ip') return '127.0.0.1'
        if (name === 'cf-ray') return 'mock-cf-ray'
        return undefined
      }),
      ip: '127.0.0.1',
      id: 'mock-request-id',
      headers: {
        'cf-connecting-ip': '127.0.0.1',
        'cf-ray': 'mock-cf-ray',
        'x-request-id': 'mock-request-id',
      },
      baseUrl: '/api/v3',
      path: '/forms/mock-form-id/submissions',
      originalUrl: '/api/v3/forms/mock-form-id/submissions?param=value',
    }) as any

  // Helper function to create fresh mockRes objects for each test
  const createMockRes = () => ({
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
    send: jest.fn().mockReturnThis(),
  })

  describe('createFormsgAndRetrieveForm', () => {
    const MOCK_FORM_ID = new ObjectId().toHexString()
    const MOCK_SUBMISSION_ID = new ObjectId().toHexString()
    const MOCK_FEATURE_FLAGS = ['flag1', 'flag2']

    const MOCK_FORM = {
      _id: MOCK_FORM_ID,
      responseMode: FormResponseMode.Multirespondent,
      title: 'mock form title',
      publicKey: 'mockPublicKey',
      form_fields: [
        { _id: 'field1', fieldType: 'textfield', title: 'Field 1' },
        { _id: 'field2', fieldType: 'email', title: 'Field 2' },
      ],
      form_logics: [{ _id: 'logic1', logicType: 'showFields' }],
      workflow: [{ step: 1, edit: ['field1', 'field2'] }],
      hasRespondentCopy: true,
      emails: ['test@example.com'],
      stepOneEmailNotificationFieldId: 'field1',
      stepOneEmailNotificationFieldIds: ['field1', 'field2'],
      stepsToNotify: [new ObjectId().toHexString()],
      toObject: jest.fn().mockReturnValue({
        _id: MOCK_FORM_ID,
        responseMode: FormResponseMode.Multirespondent,
        title: 'mock form title',
        publicKey: 'mockPublicKey',
        form_fields: [
          { _id: 'field1', fieldType: 'textfield', title: 'Field 1' },
          { _id: 'field2', fieldType: 'email', title: 'Field 2' },
        ],
        form_logics: [{ _id: 'logic1', logicType: 'showFields' }],
        workflow: [{ step: 1, edit: ['field1', 'field2'] }],
        hasRespondentCopy: true,
        emails: ['test@example.com'],
        stepOneEmailNotificationFieldId: 'field1',
        stepsToNotify: [new ObjectId().toHexString()],
      }),
      // Add other required properties to satisfy IPopulatedForm interface
      admin: {
        _id: new ObjectId(),
        email: 'admin@example.com',
        agency: {
          fullName: 'Government Technology Agency',
        },
      },
      permissionList: [],
      startPage: { title: 'Start', paragraph: 'Start page' },
      endPage: { title: 'End', paragraph: 'End page' },
      hasCaptcha: false,
      hasIssueNotification: false,
      authType: FormResponseMode.Multirespondent,
      isSubmitterIdCollectionEnabled: false,
      isSingleSubmission: false,
      status: 'ACTIVE',
      inactiveMessage: '',
      submissionLimit: null,
      isListed: true,
      webhook: { url: '', isRetryEnabled: false },
      getUniqueMyInfoAttrs: jest.fn().mockReturnValue([]),
    } as any

    const MOCK_MRF_SUBMISSION = {
      form: MOCK_FORM_ID,
      form_fields: [
        {
          _id: 'snapshot_field1',
          fieldType: 'textfield',
          title: 'Snapshot Field 1',
        },
        {
          _id: 'snapshot_field2',
          fieldType: 'email',
          title: 'Snapshot Field 2',
        },
      ],
      form_logics: [{ _id: 'snapshot_logic1', logicType: 'hideFields' }],
      workflow: [
        { step: 1, edit: ['snapshot_field1'] },
        { step: 2, edit: ['snapshot_field2'] },
      ],
      encryptedContent: 'encrypted-content',
      version: 1,
      workflowStep: 0,
      // Add other required properties to satisfy IMultirespondentSubmissionSchema interface
      submissionType: 'Multirespondent',
      _id: new ObjectId(),
      created: new Date(),
      modified: new Date(),
      getWebhookView: jest.fn(),
      mrfVersion: 1,
      authType: FormResponseMode.Multirespondent,
    } as any

    beforeEach(() => {
      jest.clearAllMocks()
      jest.resetAllMocks()
    })

    it('should set formsg.mrfSubmission and formsg.snapshottedFormDef when submissionId exists and mrfSubmission is found', async () => {
      // Arrange - Set up mocks for this specific test
      jest
        .mocked(FeatureFlagService.getEnabledFlags)
        .mockReturnValue(okAsync(MOCK_FEATURE_FLAGS))

      jest
        .mocked(FormService.retrieveFullFormById)
        .mockReturnValue(okAsync(MOCK_FORM))

      jest
        .mocked(getMultirespondentSubmission)
        .mockReturnValue(okAsync(MOCK_MRF_SUBMISSION))

      jest.mocked(checkFormIsMultirespondent).mockReturnValue(ok(MOCK_FORM))

      const mockNext = jest.fn()

      const mockReq = createMockReq({
        formId: MOCK_FORM_ID,
        submissionId: MOCK_SUBMISSION_ID,
      })
      const mockRes = createMockRes()

      // Act
      await createFormsgAndRetrieveForm(mockReq, mockRes as any, mockNext)

      // Assert
      expect(mockNext).toHaveBeenCalled()
      expect(mockReq).toHaveProperty('formsg')

      // Verify that mrfSubmission is set
      expect(mockReq.formsg.mrfSubmission).toEqual(MOCK_MRF_SUBMISSION)

      // Verify that formDef (latestFormDef) is set
      expect(mockReq.formsg.formDef).toEqual(MOCK_FORM)

      // Verify that snapshottedFormDef is set with correct structure
      expect(mockReq.formsg.snapshottedFormDef).toEqual({
        _id: MOCK_FORM_ID,
        title: MOCK_FORM.title,
        form_fields: MOCK_MRF_SUBMISSION.form_fields, // Should use snapshot from submission
        form_logics: MOCK_MRF_SUBMISSION.form_logics, // Should use snapshot from submission
        webhook: MOCK_FORM.webhook, // Should use current form data
        workflow: MOCK_MRF_SUBMISSION.workflow, // Should use snapshot from submission
        admin: MOCK_FORM.admin, // Should use current form data
        emails: MOCK_FORM.emails, // Should use current form data
        stepOneEmailNotificationFieldId:
          MOCK_FORM.stepOneEmailNotificationFieldId, // Should use current form data
        stepOneEmailNotificationFieldIds:
          MOCK_FORM.stepOneEmailNotificationFieldIds, // Should use current form data
        stepsToNotify: MOCK_FORM.stepsToNotify, // Should use current form data
      })

      // Verify that getMultirespondentSubmission was called with the correct submissionId
      expect(getMultirespondentSubmission).toHaveBeenCalledWith(
        MOCK_SUBMISSION_ID,
      )
      expect(mockReq.growthbook?.setAttributes).toHaveBeenCalledWith({
        ...mockReq.growthbook?.getAttributes(),
        formId: MOCK_FORM_ID,
        adminEmail: MOCK_FORM.admin.email,
      })
    })

    it('should return error response when submissionId exists but mrfSubmission is not found', async () => {
      // Arrange - Set up mocks for this specific test
      jest
        .mocked(FeatureFlagService.getEnabledFlags)
        .mockReturnValue(okAsync(MOCK_FEATURE_FLAGS))

      jest
        .mocked(FormService.retrieveFullFormById)
        .mockReturnValue(okAsync(MOCK_FORM))

      const mockError = new SubmissionNotFoundError()
      jest
        .mocked(getMultirespondentSubmission)
        .mockReturnValue(errAsync(mockError))

      jest.mocked(checkFormIsMultirespondent).mockReturnValue(ok(MOCK_FORM))

      const mockReq = createMockReq({
        formId: MOCK_FORM_ID,
        submissionId: MOCK_SUBMISSION_ID,
      })
      const mockRes = createMockRes()

      const mockNext = jest.fn()
      // Act
      await createFormsgAndRetrieveForm(mockReq, mockRes as any, mockNext)

      // Assert
      expect(mockNext).not.toHaveBeenCalled() // Should NOT call next on error
      expect(mockRes.status).toHaveBeenCalledWith(404) // SubmissionNotFoundError maps to 404
      expect(mockRes.json).toHaveBeenCalledWith({
        message: 'Submission not found for given ID',
      })
      expect(mockReq.formsg).toBeUndefined() // formsg should not be set on error
    })

    it('should not set snapshottedFormDef and mrfSubmission when submissionId does not exist', async () => {
      // Arrange - Set up mocks for this specific test
      jest
        .mocked(FeatureFlagService.getEnabledFlags)
        .mockReturnValue(okAsync(MOCK_FEATURE_FLAGS))

      jest
        .mocked(FormService.retrieveFullFormById)
        .mockReturnValue(okAsync(MOCK_FORM))

      jest.mocked(checkFormIsMultirespondent).mockReturnValue(ok(MOCK_FORM))

      const mockReq = createMockReq({
        formId: MOCK_FORM_ID,
        // No submissionId
      })
      const mockRes = createMockRes()

      const mockNext = jest.fn()

      // Act
      await createFormsgAndRetrieveForm(mockReq, mockRes as any, mockNext)

      // Assert
      expect(mockNext).toHaveBeenCalled()
      expect(mockReq).toHaveProperty('formsg')

      // Verify that mrfSubmission is undefined (since retrieveMultirespondentSubmissionIfExists returns undefined)
      expect(mockReq.formsg.mrfSubmission).toBeUndefined()

      // Verify that formDef is still set
      expect(mockReq.formsg.formDef).toEqual(MOCK_FORM)

      // Verify that snapshottedFormDef is undefined
      expect(mockReq.formsg.snapshottedFormDef).toBeUndefined()

      // Verify that getMultirespondentSubmission was NOT called
      expect(getMultirespondentSubmission).not.toHaveBeenCalled()
    })
  })

  describe('handleNdiResponses', () => {
    const MOCK_FORM_ID = new ObjectId().toHexString()
    const MOCK_SUBMISSION_ID = new ObjectId().toHexString()

    const MOCK_FORM = {
      _id: MOCK_FORM_ID,
      responseMode: FormResponseMode.Multirespondent,
      title: 'mock form title',
      publicKey: 'mockPublicKey',
      form_fields: [
        { _id: 'field1', fieldType: 'textfield', title: 'Field 1' },
      ],
      form_logics: [],
      workflow: [
        { step: 1, edit: ['field1'] },
        { step: 2, edit: ['field1'] },
      ],
      hasRespondentCopy: false,
      emails: ['test@example.com'],
      stepOneEmailNotificationFieldId: 'field1',
      stepsToNotify: [new ObjectId().toHexString()],
      toObject: jest.fn().mockReturnValue({
        _id: MOCK_FORM_ID,
        responseMode: FormResponseMode.Multirespondent,
        title: 'mock form title',
        publicKey: 'mockPublicKey',
        form_fields: [
          { _id: 'field1', fieldType: 'textfield', title: 'Field 1' },
        ],
        form_logics: [],
        workflow: [
          { step: 1, edit: ['field1'] },
          { step: 2, edit: ['field1'] },
        ],
        hasRespondentCopy: false,
        emails: ['test@example.com'],
        stepOneEmailNotificationFieldId: 'field1',
        stepsToNotify: [new ObjectId().toHexString()],
      }),
      // Add other required properties to satisfy IPopulatedForm interface
      admin: { _id: new ObjectId() },
      permissionList: [],
      startPage: { title: 'Start', paragraph: 'Start page' },
      endPage: { title: 'End', paragraph: 'End page' },
      hasCaptcha: false,
      hasIssueNotification: false,
      authType: FormAuthType.MyInfo,
      isSubmitterIdCollectionEnabled: true,
      isSingleSubmission: false,
      status: 'ACTIVE',
      inactiveMessage: '',
      submissionLimit: null,
      isListed: true,
      webhook: { url: '', isRetryEnabled: false },
      getUniqueMyInfoAttrs: jest.fn().mockReturnValue([]),
    } as any

    const MOCK_MRF_SUBMISSION = {
      form: MOCK_FORM_ID,
      form_fields: [
        {
          _id: 'snapshot_field1',
          fieldType: 'textfield',
          title: 'Snapshot Field 1',
        },
      ],
      form_logics: [],
      workflow: [
        { step: 1, edit: ['snapshot_field1'] },
        { step: 2, edit: ['snapshot_field1'] },
      ],
      encryptedContent: 'encrypted-content',
      verifiedContent: 'verified-content',
      version: 1,
      workflowStep: 0,
      submissionType: 'Multirespondent',
      _id: new ObjectId(),
      created: new Date(),
      modified: new Date(),
      getWebhookView: jest.fn(),
      mrfVersion: 1,
      authType: FormAuthType.MyInfo,
    } as any

    beforeEach(() => {
      jest.clearAllMocks()
      jest.resetAllMocks()
      jest.mocked(MyInfoService.fetchMyInfoHashes).mockReturnValue(okAsync({}))
    })

    describe('submitterId is set', () => {
      it('should set submitterId and hashedSubmitterId in encryptedPayload if is step 1 submission with singpass auth type', async () => {
        jest
          .mocked(MyInfoUtil.extractMyInfoLoginJwt)
          .mockReturnValue(ok('mock-jwt-string'))

        jest.mocked(MyInfoService.verifyLoginJwt).mockReturnValue(
          ok({
            uinFin: 'S1234567A',
          }),
        )

        jest
          .mocked(VerifiedContentService.getVerifiedContent)
          .mockReturnValue(ok({ uinFin: 'S1234567A' }))

        jest
          .mocked(VerifiedContentService.encryptVerifiedContent)
          .mockReturnValue(ok('encrypted-verified-content'))

        const mockDecryptFromSubmissionKey = formsgSdk.cryptoV3
          .decryptFromSubmissionKey as jest.Mock

        mockDecryptFromSubmissionKey.mockReturnValue({
          verified: {},
          submissionSecretKey: '',
          responses: {},
        })

        jest.mocked(SpcpUtil.createNdiResponsesV3FromRecord).mockReturnValue({
          'SingPass Validated NRIC': {
            fieldType: BasicField.Nric,
            answer: 'S9812379B',
          },
        })

        const mockNext = jest.fn()

        const mockReq = createMockReq({
          formId: MOCK_FORM_ID,
          submissionId: MOCK_SUBMISSION_ID,
        })
        mockReq.formsg = {
          formDef: MOCK_FORM,
          mrfSubmission: MOCK_MRF_SUBMISSION,
          encryptedPayload: {
            submissionPublicKey: 'mockSubmissionPublicKey',
          },
        }

        const mockRes = createMockRes()

        await handleNdiResponses(mockReq, mockRes as any, mockNext)

        expect(mockNext).toHaveBeenCalled()
        expect(mockReq.formsg.encryptedPayload.hashedSubmitterId).toEqual(
          generateHashedSubmitterId('S1234567A', MOCK_FORM_ID),
        )
        expect(mockReq.formsg.encryptedPayload.legacyHashedSubmitterId).toEqual(
          generateLegacyHashedSubmitterId('S1234567A'),
        )
        expect(mockReq.formsg.encryptedPayload.submitterId).toEqual('S1234567A')
      })

      it('should set submitterId and hashedSubmitterId in encryptedPayload if is step 1 submission with corppass auth type', async () => {
        jest.mocked(OidcService.getOidcService).mockReturnValue({
          extractJwt: jest.fn().mockReturnValue({
            asyncAndThen: jest.fn().mockReturnValue(
              okAsync({
                userName: 'S1234567A',
                userInfo: { email: 'test@example.com', name: 'Test' },
              }),
            ),
          }),
          extractJwtPayload: jest.fn().mockReturnValue(
            okAsync({
              userName: 'S1234567A',
              userInfo: { email: 'test@example.com', name: 'Test' },
            }),
          ),
        } as unknown as ReturnType<typeof OidcService.getOidcService>)

        jest
          .mocked(VerifiedContentService.getVerifiedContent)
          .mockReturnValue(ok({ uinFin: 'S1234567A' }))

        jest
          .mocked(VerifiedContentService.encryptVerifiedContent)
          .mockReturnValue(ok('encrypted-verified-content'))

        const mockDecryptFromSubmissionKey = formsgSdk.cryptoV3
          .decryptFromSubmissionKey as jest.Mock

        mockDecryptFromSubmissionKey.mockReturnValue({
          verified: {},
          submissionSecretKey: '',
          responses: {},
        })

        jest.mocked(SpcpUtil.createNdiResponsesV3FromRecord).mockReturnValue({
          'SingPass Validated NRIC': {
            fieldType: BasicField.Nric,
            answer: 'S9812379B',
          },
        })

        const mockNext = jest.fn()

        const mockReq = createMockReq({
          formId: MOCK_FORM_ID,
          submissionId: MOCK_SUBMISSION_ID,
        })
        mockReq.formsg = {
          formDef: {
            ...MOCK_FORM,
            authType: FormAuthType.CP,
          },
          mrfSubmission: MOCK_MRF_SUBMISSION,
          encryptedPayload: {
            submissionPublicKey: 'mockSubmissionPublicKey',
          },
        }

        const mockRes = createMockRes()

        await handleNdiResponses(mockReq, mockRes as any, mockNext)

        expect(mockNext).toHaveBeenCalled()
        expect(mockReq.formsg.encryptedPayload.hashedSubmitterId).toEqual(
          generateHashedSubmitterId('S1234567A', MOCK_FORM_ID),
        )
        expect(mockReq.formsg.encryptedPayload.submitterId).toEqual('S1234567A')
      })

      it('should not set submitterId or hashedSubmitterId in encryptedPayload if is step 1 submission with non-singpass auth type', async () => {
        const mockNext = jest.fn()

        const mockReq = createMockReq({
          formId: MOCK_FORM_ID,
          submissionId: MOCK_SUBMISSION_ID,
        })
        mockReq.formsg = {
          formDef: {
            ...MOCK_FORM,
            authType: FormAuthType.NIL,
          },
          mrfSubmission: MOCK_MRF_SUBMISSION,
          encryptedPayload: {
            submissionPublicKey: 'mockSubmissionPublicKey',
          },
        }

        const mockRes = createMockRes()

        await handleNdiResponses(mockReq, mockRes as any, mockNext)

        expect(mockNext).toHaveBeenCalled()
        expect(mockReq.formsg.encryptedPayload).not.toHaveProperty(
          'hashedSubmitterId',
        )
        expect(mockReq.formsg.encryptedPayload).not.toHaveProperty(
          'submitterId',
        )
      })

      it('should not set submitterId or hashedSubmitterId in encryptedPayload if is step >=2 submission', async () => {
        const mockNext = jest.fn()

        const mockReq = createMockReq({
          formId: MOCK_FORM_ID,
          submissionId: MOCK_SUBMISSION_ID,
        })
        mockReq.body.workflowStep = 1

        mockReq.formsg = {
          formDef: MOCK_FORM,
          mrfSubmission: {
            ...MOCK_MRF_SUBMISSION,
            workflowStep: 1,
          },
          encryptedPayload: {
            submissionPublicKey: 'mockSubmissionPublicKey',
          },
        }

        const mockRes = createMockRes()

        await handleNdiResponses(mockReq, mockRes as any, mockNext)

        expect(mockNext).toHaveBeenCalled()
        expect(mockReq.formsg.encryptedPayload).not.toHaveProperty(
          'hashedSubmitterId',
        )
        expect(mockReq.formsg.encryptedPayload).not.toHaveProperty(
          'submitterId',
        )
      })

      it('should return 500 internal server error if submitterId is not found for singpass auth type and is step 1 submission', async () => {
        jest
          .mocked(MyInfoUtil.extractMyInfoLoginJwt)
          .mockReturnValue(ok('mock-jwt-string'))

        jest.mocked(MyInfoService.verifyLoginJwt).mockReturnValue(
          ok({
            uinFin: '',
          }),
        )

        jest
          .mocked(VerifiedContentService.getVerifiedContent)
          .mockReturnValue(ok({}))

        const mockNext = jest.fn()

        const mockReq = createMockReq({
          formId: MOCK_FORM_ID,
          submissionId: MOCK_SUBMISSION_ID,
        })
        mockReq.formsg = {
          formDef: MOCK_FORM,
          mrfSubmission: MOCK_MRF_SUBMISSION,
          encryptedPayload: {
            submissionPublicKey: 'mockSubmissionPublicKey',
          },
        }

        const mockRes = createMockRes()

        await handleNdiResponses(mockReq, mockRes as any, mockNext)

        expect(mockNext).not.toHaveBeenCalled()
        expect(mockRes.status).toHaveBeenCalledWith(500)
        expect(mockRes.json).toHaveBeenCalledWith({
          message: 'Failed to retrieve submitter ID. Please try again.',
          messageKey:
            'features.publicForm.backendErrors.submission.mrf.missingSubmitterId',
        })
      })
    })

    it('should handle NDI responses for the first step correctly', async () => {
      // Arrange
      jest.mocked(OidcService.getOidcService).mockReturnValue({
        extractJwt: jest.fn().mockReturnValue({
          asyncAndThen: jest.fn().mockReturnValue(
            okAsync({
              userName: 'S1234567A',
              userInfo: { email: 'test@example.com', name: 'Test' },
            }),
          ),
        }),
        extractJwtPayload: jest.fn().mockReturnValue(
          okAsync({
            userName: 'S1234567A',
            userInfo: { email: 'test@example.com', name: 'Test' },
          }),
        ),
      } as unknown as ReturnType<typeof OidcService.getOidcService>)

      jest
        .mocked(MyInfoUtil.extractMyInfoLoginJwt)
        .mockReturnValue(ok('mock-jwt-string'))

      jest.mocked(MyInfoService.verifyLoginJwt).mockReturnValue(
        ok({
          uinFin: 'S1234567A',
        }),
      )

      jest
        .mocked(VerifiedContentService.getVerifiedContent)
        .mockReturnValue(ok({ uinFin: 'S1234567A' }))

      jest
        .mocked(VerifiedContentService.encryptVerifiedContent)
        .mockReturnValue(ok('encrypted-verified-content'))

      const mockDecryptFromSubmissionKey = formsgSdk.cryptoV3
        .decryptFromSubmissionKey as jest.Mock

      mockDecryptFromSubmissionKey.mockReturnValue({
        verified: {},
        submissionSecretKey: '',
        responses: {},
      })

      jest.mocked(SpcpUtil.createNdiResponsesV4FromRecord).mockReturnValue({
        'SingPass Validated NRIC': {
          fieldType: BasicField.Nric,
          answer: { value: 'S9812379B' },
          question: 'SingPass Validated NRIC',
          provenance: {},
        },
      } as any)

      const mockNext = jest.fn()

      const mockReq = createMockReq({
        formId: MOCK_FORM_ID,
        submissionId: MOCK_SUBMISSION_ID,
      })
      mockReq.formsg = {
        formDef: MOCK_FORM,
        mrfSubmission: MOCK_MRF_SUBMISSION,
        encryptedPayload: {
          submissionPublicKey: 'mockSubmissionPublicKey',
        },
      }

      const mockRes = createMockRes()

      // Act
      await handleNdiResponses(mockReq, mockRes as any, mockNext)

      // Assert
      expect(
        jest.mocked(SpcpUtil.createNdiResponsesV4FromRecord),
      ).toHaveBeenCalled()
      expect(mockReq.formsg.encryptedPayload.responses).toHaveProperty(
        'SingPass Validated NRIC',
      )
      expect(
        jest.mocked(VerifiedContentService.getVerifiedContent),
      ).toHaveBeenCalled()
      expect(
        jest.mocked(formsgSdk.cryptoV3.decryptFromSubmissionKey),
      ).not.toHaveBeenCalled()
      expect(mockNext).toHaveBeenCalled()

      expect(
        jest.mocked(VerifiedContentService.encryptVerifiedContent),
      ).toHaveBeenCalledWith({
        verifiedContent: { uinFin: 'S1234567A' },
        formPublicKey: 'mockSubmissionPublicKey',
      })
      expect(mockReq.formsg.encryptedPayload.verifiedContent).toEqual(
        'encrypted-verified-content',
      )
    })

    it('should handle NDI responses for a step 2 submission by using previous submission verifiedContent', async () => {
      // Arrange
      jest
        .mocked(MyInfoUtil.extractMyInfoLoginJwt)
        .mockReturnValue(ok('mock-jwt-string'))

      jest.mocked(MyInfoService.verifyLoginJwt).mockReturnValue(
        ok({
          uinFin: 'S1234567A',
        }),
      )

      const mockDecryptFromSubmissionKey = formsgSdk.cryptoV3
        .decryptFromSubmissionKey as jest.Mock

      mockDecryptFromSubmissionKey.mockReturnValue({
        // decrypted previous submission payload
        verified: { uinFin: 'S1234567A' },
        submissionSecretKey: 'prev-submission-secret',
        responses: {
          // previous submission had these responses
          '60f6c2b8a2e6f2a9b0d6c8e1': {
            fieldType: BasicField.Nric,
            answer: 'S1234567A',
          },
        },
      })

      jest.mocked(SpcpUtil.createNdiResponsesV4FromRecord).mockReturnValue({
        'SingPass Validated NRIC': {
          fieldType: BasicField.Nric,
          answer: { value: 'S1234567A' },
          question: 'SingPass Validated NRIC',
          provenance: {},
        },
      } as any)

      jest
        .mocked(VerifiedContentService.getVerifiedContent)
        .mockReturnValueOnce(ok({ uinFin: 'S1234567A' }))

      jest
        .mocked(VerifiedContentService.encryptVerifiedContent)
        .mockReturnValueOnce(ok('encrypted-verified-content'))

      const mockNext = jest.fn()

      const mockReq = createMockReq({
        formId: MOCK_FORM_ID,
        submissionId: MOCK_SUBMISSION_ID,
      })
      const mockRes = createMockRes()

      // for step 2+ mrf submissions prevSubmissionSecretKeys are supplied
      mockReq.body.submissionSecretKey = 'prev-submission-secret'

      const MOCK_MRF_SUBMISSION_UPDATED = {
        ...MOCK_MRF_SUBMISSION,
        workflowStep: 1,
        verifiedContent: 'verified-content',
      }

      mockReq.formsg = {
        formDef: MOCK_FORM,
        mrfSubmission: MOCK_MRF_SUBMISSION_UPDATED,
        encryptedPayload: {
          submissionPublicKey: 'mockSubmissionPublicKey',
        },
      }

      // Act
      await handleNdiResponses(mockReq, mockRes as any, mockNext)

      // Assert
      expect(mockNext).toHaveBeenCalled()

      // Previous submission must be decrypted to obtain verified content
      expect(mockDecryptFromSubmissionKey).toHaveBeenCalled()

      // Verified content must be derived from the decrypted previous submission
      expect(
        jest.mocked(VerifiedContentService.getVerifiedContent),
      ).toHaveBeenCalled()
      expect(
        jest.mocked(VerifiedContentService.encryptVerifiedContent),
      ).toHaveBeenCalledWith({
        verifiedContent: { uinFin: 'S1234567A' },
        formPublicKey: 'mockSubmissionPublicKey',
      })
      expect(mockReq.formsg.encryptedPayload.verifiedContent).toEqual(
        'encrypted-verified-content',
      )
      expect(mockReq.formsg.encryptedPayload.responses).toHaveProperty(
        'SingPass Validated NRIC',
      )
    })
  })

  describe('verifyMyInfoHashes', () => {
    const MOCK_FORM_ID = new ObjectId().toHexString()
    const MOCK_MYINFO_FIELD_ID = new ObjectId().toHexString()

    const MOCK_MYINFO_FORM_DEF = {
      _id: MOCK_FORM_ID,
      authType: FormAuthType.MyInfo,
      form_fields: [
        {
          _id: MOCK_MYINFO_FIELD_ID,
          fieldType: BasicField.ShortText,
          title: 'Name',
          myInfo: { attr: 'name' },
        },
      ],
    }

    const MOCK_MYINFO_RESPONSES = {
      [MOCK_MYINFO_FIELD_ID]: {
        fieldType: BasicField.ShortText,
        answer: { value: 'John Tan' },
        question: 'Name',
        provenance: {},
      },
    }

    const setupMyInfoLoginMocks = () => {
      jest
        .mocked(MyInfoUtil.extractMyInfoLoginJwt)
        .mockReturnValue(ok('mock-jwt-string'))
      jest
        .mocked(MyInfoService.verifyLoginJwt)
        .mockReturnValue(ok({ uinFin: 'S1234567A' }))
    }

    // A first-step (new) submission on a MyInfo-authed form.
    const createMyInfoMockReq = () => {
      const mockReq = createMockReq({ formId: MOCK_FORM_ID })
      mockReq.body.responses = MOCK_MYINFO_RESPONSES
      mockReq.formsg = {
        formDef: MOCK_MYINFO_FORM_DEF,
        mrfSubmission: undefined,
      }
      return mockReq
    }

    beforeEach(() => {
      jest.clearAllMocks()
      jest.resetAllMocks()
    })

    it('should retain verified field IDs when MyInfo hashes match', async () => {
      // Arrange
      setupMyInfoLoginMocks()
      jest
        .mocked(MyInfoService.fetchMyInfoHashes)
        .mockReturnValue(okAsync({ name: 'mock-hash' }))
      jest
        .mocked(MyInfoService.checkMyInfoHashes)
        .mockReturnValue(okAsync(new Set([MOCK_MYINFO_FIELD_ID])))

      const mockNext = jest.fn()
      const mockReq = createMyInfoMockReq()
      const mockRes = createMockRes()

      // Act
      await verifyMyInfoHashes(mockReq, mockRes as any, mockNext)

      // Assert
      expect(mockNext).toHaveBeenCalled()
      expect(jest.mocked(MyInfoService.fetchMyInfoHashes)).toHaveBeenCalledWith(
        'S1234567A',
        MOCK_FORM_ID,
      )
      expect(mockReq.formsg.myInfoReadOnlyFields).toEqual([
        MOCK_MYINFO_FIELD_ID,
      ])
      // The responses passed to the hash check must be adapted from the V4
      // shape, with the myInfo attribute sourced from the form definition.
      expect(jest.mocked(MyInfoService.checkMyInfoHashes)).toHaveBeenCalledWith(
        [
          expect.objectContaining({
            _id: MOCK_MYINFO_FIELD_ID,
            fieldType: BasicField.ShortText,
            answer: 'John Tan',
            myInfo: { attr: 'name' },
            isVisible: true,
          }),
        ],
        { name: 'mock-hash' },
      )
    })

    it('checks a later step’s Myinfo answers when its stored fields have ObjectId IDs', async () => {
      // Arrange: later-step fields come from the stored submission, so their
      // IDs are ObjectIds while response keys are strings.
      const identityFieldId = new ObjectId().toHexString()
      jest
        .mocked(MyInfoService.fetchMyInfoHashes)
        .mockReturnValue(okAsync({ name: 'mock-hash' }))
      jest
        .mocked(MyInfoService.checkMyInfoHashes)
        .mockReturnValue(okAsync(new Set([MOCK_MYINFO_FIELD_ID])))
      const mockReq = createMockReq({ formId: MOCK_FORM_ID })
      mockReq.body.responses = MOCK_MYINFO_RESPONSES
      mockReq.formsg = {
        formDef: MOCK_MYINFO_FORM_DEF,
        mrfSubmission: { myInfoReadOnlyFields: ['step-one-field'] },
        loginFilledFieldIds: [identityFieldId],
        stepAuth: {
          kind: 'verified',
          workflowStep: 1,
          stepFields: [
            {
              ...MOCK_MYINFO_FORM_DEF.form_fields[0],
              _id: new ObjectId(MOCK_MYINFO_FIELD_ID),
            },
          ],
          session: {
            authType: FormAuthType.MyInfo,
            uinFin: 'S1234567D',
            myInfoAuthSessionId: 'auth-session',
          },
        },
      }
      const mockNext = jest.fn()

      // Act
      await verifyMyInfoHashes(mockReq, createMockRes() as any, mockNext)

      // Assert
      expect(mockNext).toHaveBeenCalled()
      expect(MyInfoService.fetchMyInfoHashes).toHaveBeenCalledWith(
        'S1234567D',
        MOCK_FORM_ID,
        { authSessionId: 'auth-session', workflowStep: 1 },
      )
      expect(mockReq.formsg.myInfoReadOnlyFields).toEqual([
        'step-one-field',
        MOCK_MYINFO_FIELD_ID,
        identityFieldId,
      ])
    })

    it('stamps provenance.myinfoVerified on a later step’s login-filled identities', async () => {
      // Arrange: emails read provenance, not the read-only list, so later-step
      // identities need the stamp to show '[Myinfo]' like Step 1's do.
      const identityFieldId = new ObjectId().toHexString()
      const mockReq = createMockReq({ formId: MOCK_FORM_ID })
      mockReq.body.responses = {
        [identityFieldId]: {
          fieldType: BasicField.Nric,
          answer: { value: 'S1234567D' },
          question: 'NRIC/FIN',
          provenance: {},
        },
      }
      mockReq.formsg = {
        formDef: MOCK_MYINFO_FORM_DEF,
        mrfSubmission: { myInfoReadOnlyFields: [] },
        loginFilledFieldIds: [identityFieldId],
        stepAuth: {
          kind: 'verified',
          workflowStep: 1,
          stepFields: [
            {
              _id: new ObjectId(identityFieldId),
              fieldType: BasicField.Nric,
              title: 'NRIC/FIN',
            },
          ],
          session: { authType: FormAuthType.SP, uinFin: 'S1234567D' },
        },
      }
      const mockNext = jest.fn()

      // Act
      await verifyMyInfoHashes(mockReq, createMockRes() as any, mockNext)

      // Assert
      expect(mockNext).toHaveBeenCalled()
      expect(mockReq.formsg.myInfoReadOnlyFields).toEqual([identityFieldId])
      expect(mockReq.body.responses[identityFieldId].provenance).toEqual({
        myinfoVerified: true,
      })
    })

    it('should stamp provenance.myinfoVerified on responses whose child hash keys were verified', async () => {
      // Arrange
      setupMyInfoLoginMocks()
      const childrenFieldId = new ObjectId().toHexString()
      const childrenField = {
        _id: childrenFieldId,
        title: 'Children',
        fieldType: BasicField.Children,
        childrenSubFields: [MyInfoChildAttributes.ChildName],
        myInfo: { attr: MyInfoAttribute.ChildrenBirthRecords },
      }
      const childrenResponse = {
        fieldType: BasicField.Children,
        question: 'Children',
        provenance: {},
        answer: {
          child0: {
            value: {
              [MyInfoChildAttributes.ChildName]: { value: 'PHUA CHU KING' },
            },
          },
        },
      }
      jest.mocked(MyInfoService.fetchMyInfoHashes).mockReturnValue(okAsync({}))
      jest
        .mocked(MyInfoService.checkMyInfoHashes)
        .mockReturnValue(
          okAsync(
            new Set([
              `${MyInfoAttribute.ChildrenBirthRecords}.${childrenFieldId}.${MyInfoChildAttributes.ChildName}.0.PHUA CHU KING`,
            ]) as any,
          ),
        )

      const mockNext = jest.fn()
      const mockReq = createMyInfoMockReq()
      mockReq.formsg.formDef = {
        ...MOCK_MYINFO_FORM_DEF,
        form_fields: [childrenField],
      }
      mockReq.body.responses = { [childrenFieldId]: childrenResponse }
      const mockRes = createMockRes()

      // Act
      await verifyMyInfoHashes(mockReq, mockRes as any, mockNext)

      // Assert: the verification outcome is recorded on the responses inside
      // this middleware, i.e. before encryptSubmission snapshots them into
      // the stored encryptedContent.
      expect(mockNext).toHaveBeenCalled()
      expect(childrenResponse.provenance).toEqual({ myinfoVerified: true })
    })

    it('should reject the submission with 401 when a MyInfo answer does not match its hash', async () => {
      // Arrange
      setupMyInfoLoginMocks()
      jest
        .mocked(MyInfoService.fetchMyInfoHashes)
        .mockReturnValue(okAsync({ name: 'mock-hash' }))
      jest
        .mocked(MyInfoService.checkMyInfoHashes)
        .mockReturnValue(errAsync(new MyInfoHashDidNotMatchError()))

      const mockNext = jest.fn()
      const mockReq = createMyInfoMockReq()
      const mockRes = createMockRes()

      // Act
      await verifyMyInfoHashes(mockReq, mockRes as any, mockNext)

      // Assert
      expect(mockNext).not.toHaveBeenCalled()
      expect(mockRes.status).toHaveBeenCalledWith(StatusCodes.UNAUTHORIZED)
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'MyInfo verification failed.',
          messageKey:
            'features.publicForm.backendErrors.submission.myInfo.failed',
          spcpSubmissionFailure: true,
        }),
      )
    })

    it('should reject the submission with 401 when a child type disagrees with its Child type answer', async () => {
      // Arrange
      setupMyInfoLoginMocks()
      const childrenFieldId = new ObjectId().toHexString()
      const childrenField = {
        _id: childrenFieldId,
        title: 'Children',
        fieldType: BasicField.Children,
        childrenSubFields: [
          MyInfoChildAttributes.ChildName,
          MyInfoChildAttributes.ChildType,
        ],
        myInfo: { attr: MyInfoAttribute.ChildrenBirthRecords },
      }
      const childrenResponse = {
        fieldType: BasicField.Children,
        question: 'Children',
        provenance: {},
        answer: {
          child0: {
            value: {
              [MyInfoChildAttributes.ChildName]: { value: 'THRO RY' },
              [MyInfoChildAttributes.ChildType]: { value: 'SPONSORED' },
            },
            type: 'local',
          },
        },
      }
      const { getMyInfoChildHashKey } = jest.requireActual<typeof MyInfoUtil>(
        'src/app/modules/myinfo/myinfo.util',
      )
      jest
        .mocked(MyInfoUtil.getMyInfoChildHashKey)
        .mockImplementation(getMyInfoChildHashKey)
      jest.mocked(MyInfoService.fetchMyInfoHashes).mockReturnValue(okAsync({}))
      jest
        .mocked(MyInfoService.checkMyInfoHashes)
        .mockReturnValue(
          okAsync(
            new Set([
              getMyInfoChildHashKey(
                childrenFieldId,
                MyInfoChildAttributes.ChildType,
                0,
                'THRO RY',
              ),
            ]),
          ),
        )

      const mockNext = jest.fn()
      const mockReq = createMyInfoMockReq()
      mockReq.formsg.formDef = {
        ...MOCK_MYINFO_FORM_DEF,
        form_fields: [childrenField],
      }
      mockReq.body.responses = { [childrenFieldId]: childrenResponse }
      const mockRes = createMockRes()

      // Act
      await verifyMyInfoHashes(mockReq, mockRes as any, mockNext)

      // Assert
      expect(mockNext).not.toHaveBeenCalled()
      expect(mockRes.status).toHaveBeenCalledWith(StatusCodes.UNAUTHORIZED)
    })

    it('should reject the submission with 410 when MyInfo hashes are missing or expired', async () => {
      // Arrange
      setupMyInfoLoginMocks()
      jest
        .mocked(MyInfoService.fetchMyInfoHashes)
        .mockReturnValue(errAsync(new MyInfoMissingHashError()))

      const mockNext = jest.fn()
      const mockReq = createMyInfoMockReq()
      const mockRes = createMockRes()

      // Act
      await verifyMyInfoHashes(mockReq, mockRes as any, mockNext)

      // Assert
      expect(mockNext).not.toHaveBeenCalled()
      expect(
        jest.mocked(MyInfoService.checkMyInfoHashes),
      ).not.toHaveBeenCalled()
      expect(mockRes.status).toHaveBeenCalledWith(StatusCodes.GONE)
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: 'MyInfo verification expired, please refresh and try again.',
          messageKey:
            'features.publicForm.backendErrors.submission.myInfo.expired',
          spcpSubmissionFailure: true,
        }),
      )
    })

    it('should skip the hash check for non-MyInfo forms', async () => {
      // Arrange
      const mockNext = jest.fn()
      const mockReq = createMyInfoMockReq()
      mockReq.formsg.formDef = {
        ...MOCK_MYINFO_FORM_DEF,
        authType: FormAuthType.NIL,
      }
      const mockRes = createMockRes()

      // Act
      await verifyMyInfoHashes(mockReq, mockRes as any, mockNext)

      // Assert
      expect(mockNext).toHaveBeenCalled()
      expect(
        jest.mocked(MyInfoService.fetchMyInfoHashes),
      ).not.toHaveBeenCalled()
      expect(
        jest.mocked(MyInfoService.checkMyInfoHashes),
      ).not.toHaveBeenCalled()
    })

    it('should skip the hash check for updates to an existing submission (steps >= 2)', async () => {
      // Arrange: an existing submission means the incoming submission is for
      // step >= 2; MyInfo prefill only happens on the first step.
      const mockNext = jest.fn()
      const mockReq = createMyInfoMockReq()
      mockReq.formsg.mrfSubmission = { workflowStep: 0 }
      const mockRes = createMockRes()

      // Act
      await verifyMyInfoHashes(mockReq, mockRes as any, mockNext)

      // Assert
      expect(mockNext).toHaveBeenCalled()
      expect(
        jest.mocked(MyInfoService.fetchMyInfoHashes),
      ).not.toHaveBeenCalled()
      expect(
        jest.mocked(MyInfoService.checkMyInfoHashes),
      ).not.toHaveBeenCalled()
    })
  })

  describe('ensureMrfStepLoginNotSuspended', () => {
    const STEP = { workflow_type: 'static', emails: [], edit: [] }
    const NO_LATER_LOGIN = [STEP, STEP]
    const LATER_LOGIN = [STEP, { ...STEP, auth: { auth_type: 'MyInfo' } }]

    it.each([
      {
        name: 'blocks a new submission on a form with a later-step login',
        formWorkflow: LATER_LOGIN,
        savedWorkflow: undefined,
        isBlocked: true,
      },
      {
        name: 'blocks an update whose saved workflow has one, even if the form dropped it',
        formWorkflow: NO_LATER_LOGIN,
        savedWorkflow: LATER_LOGIN,
        isBlocked: true,
      },
      {
        name: 'allows an update whose saved workflow has none',
        formWorkflow: LATER_LOGIN,
        savedWorkflow: NO_LATER_LOGIN,
        isBlocked: false,
      },
      {
        name: 'allows a new submission on a form without one',
        formWorkflow: NO_LATER_LOGIN,
        savedWorkflow: undefined,
        isBlocked: false,
      },
    ])(
      'with the kill switch on, $name',
      ({ formWorkflow, savedWorkflow, isBlocked }) => {
        const mockReq = createMockReq({ formId: 'form-id' })
        mockReq.growthbook.isOn.mockImplementation(
          (flag: string) => flag === featureFlags.mrfStepLoginKillSwitch,
        )
        mockReq.formsg = {
          formDef: { _id: 'form-id', workflow: formWorkflow },
          mrfSubmission: savedWorkflow && {
            _id: 'submission-id',
            workflow: savedWorkflow,
          },
        }
        const mockNext = jest.fn()
        const mockRes = createMockRes()

        ensureMrfStepLoginNotSuspended(mockReq, mockRes as any, mockNext)

        expect(mockNext).toHaveBeenCalledTimes(isBlocked ? 0 : 1)
        expect(mockRes.status.mock.calls).toEqual(
          isBlocked ? [[StatusCodes.UNPROCESSABLE_ENTITY]] : [],
        )
      },
    )

    it('lets a later-step login through while the kill switch is off', () => {
      const mockReq = createMockReq({ formId: 'form-id' })
      mockReq.formsg = { formDef: { _id: 'form-id', workflow: LATER_LOGIN } }
      const mockNext = jest.fn()

      ensureMrfStepLoginNotSuspended(mockReq, createMockRes() as any, mockNext)

      expect(mockNext).toHaveBeenCalled()
    })
  })

  describe('verifyLoginIdentityAnswers', () => {
    const MOCK_FORM_ID = new ObjectId().toHexString()
    const UID_FIELD_ID = new ObjectId().toHexString()
    const UEN_FIELD_ID = new ObjectId().toHexString()
    const CP_FORM_DEF = {
      _id: MOCK_FORM_ID,
      authType: FormAuthType.CP,
      form_fields: [
        {
          _id: UID_FIELD_ID,
          fieldType: BasicField.Nric,
          title: 'NRIC/FIN',
          corppass: { attr: CorppassAttribute.Uid },
        },
        {
          _id: UEN_FIELD_ID,
          fieldType: BasicField.Uen,
          title: 'UEN',
          corppass: { attr: CorppassAttribute.Uen },
        },
      ],
    }
    const createIdentityMockReq = (
      uid: string,
      formsg: Record<string, unknown> = {},
    ) => {
      const mockReq = createMockReq({ formId: MOCK_FORM_ID })
      mockReq.body.responses = {
        [UID_FIELD_ID]: {
          fieldType: BasicField.Nric,
          answer: { value: uid },
          provenance: {},
        },
        [UEN_FIELD_ID]: {
          fieldType: BasicField.Uen,
          answer: { value: '201912345A' },
          provenance: {},
        },
      }
      mockReq.formsg = {
        formDef: CP_FORM_DEF,
        myInfoReadOnlyFields: [],
        ...formsg,
      }
      return mockReq
    }

    beforeEach(() => {
      jest.resetAllMocks()
      jest.mocked(OidcService.getOidcService).mockReturnValue({
        extractJwt: () => ok('jwt'),
        extractJwtPayload: () =>
          okAsync({ userName: '201912345A', userInfo: 'FOREIGN12345' }),
      } as any)
    })

    it('marks Step 1 identity answers that match the login as verified', async () => {
      const mockNext = jest.fn()
      const mockReq = createIdentityMockReq('FOREIGN12345')

      await verifyLoginIdentityAnswers(
        mockReq,
        createMockRes() as any,
        mockNext,
      )

      expect(mockNext).toHaveBeenCalled()
      expect(mockReq.formsg.myInfoReadOnlyFields).toEqual([
        UID_FIELD_ID,
        UEN_FIELD_ID,
      ])
    })

    it('stamps provenance.myinfoVerified on verified identity answers', async () => {
      const mockNext = jest.fn()
      const mockReq = createIdentityMockReq('FOREIGN12345')

      await verifyLoginIdentityAnswers(
        mockReq,
        createMockRes() as any,
        mockNext,
      )

      expect(mockNext).toHaveBeenCalled()
      expect(mockReq.body.responses[UID_FIELD_ID].provenance).toEqual({
        myinfoVerified: true,
      })
      expect(mockReq.body.responses[UEN_FIELD_ID].provenance).toEqual({
        myinfoVerified: true,
      })
    })

    it('does not stamp provenance when verification is rejected', async () => {
      const mockNext = jest.fn()
      const mockReq = createIdentityMockReq('S9999999Z')

      await verifyLoginIdentityAnswers(
        mockReq,
        createMockRes() as any,
        mockNext,
      )

      expect(mockNext).not.toHaveBeenCalled()
      expect(mockReq.body.responses[UID_FIELD_ID].provenance).toEqual({})
    })

    it('rejects an identity answer that differs from the login', async () => {
      const mockNext = jest.fn()
      const mockRes = createMockRes()

      await verifyLoginIdentityAnswers(
        createIdentityMockReq('S9999999Z'),
        mockRes as any,
        mockNext,
      )

      expect(mockNext).not.toHaveBeenCalled()
      expect(mockRes.status).toHaveBeenCalledWith(StatusCodes.UNAUTHORIZED)
    })

    it('skips forms without identity fields', async () => {
      const mockNext = jest.fn()
      const mockReq = createIdentityMockReq('S9999999Z', {
        formDef: { ...CP_FORM_DEF, form_fields: [] },
      })

      await verifyLoginIdentityAnswers(
        mockReq,
        createMockRes() as any,
        mockNext,
      )

      expect(mockNext).toHaveBeenCalled()
      expect(OidcService.getOidcService).not.toHaveBeenCalled()
    })
  })

  describe('encryptSubmission', () => {
    const MOCK_FORM_ID = new ObjectId().toHexString()

    const MOCK_FORM_KEYPAIR = nacl.box.keyPair()
    const MOCK_FORM_PUBLIC_KEY = encodeBase64(MOCK_FORM_KEYPAIR.publicKey)
    const MOCK_FORM_SECRET_KEY = encodeBase64(MOCK_FORM_KEYPAIR.secretKey)

    const MOCK_FORM_BASE = {
      _id: MOCK_FORM_ID,
      publicKey: MOCK_FORM_PUBLIC_KEY,
      admin: { email: 'admin@example.com' },
      form_fields: [
        { _id: 'field1', fieldType: BasicField.ShortText, title: 'Field 1' },
      ],
    } as any

    const MOCK_RESPONSES = {
      field1: {
        fieldType: BasicField.ShortText,
        answer: 'hello',
        question: 'Field 1',
        provenance: {},
      },
    }

    const createMockEncryptReq = (hasWebhook: boolean) =>
      ({
        params: { formId: MOCK_FORM_ID },
        body: {
          responses: { ...MOCK_RESPONSES },
          version: 1,
          workflowStep: 0,
          responseMetadata: {},
        },
        formsg: {
          formDef: hasWebhook
            ? {
                ...MOCK_FORM_BASE,
                webhook: { url: 'https://example.com/webhook' },
              }
            : MOCK_FORM_BASE,
        },
        growthbook: {
          isOn: jest.fn().mockReturnValue(false),
          setAttributes: jest.fn().mockResolvedValue(undefined),
          getAttributes: jest.fn().mockReturnValue({}),
        },
        get: jest.fn((name: string) => {
          if (name === 'cf-connecting-ip') return '127.0.0.1'
          if (name === 'cf-ray') return 'mock-cf-ray'
          return undefined
        }),
        ip: '127.0.0.1',
        id: 'mock-request-id',
        headers: {
          'cf-connecting-ip': '127.0.0.1',
          'cf-ray': 'mock-cf-ray',
          'x-request-id': 'mock-request-id',
        },
        baseUrl: '/api/v3',
        path: '/forms/mock-form-id/submissions',
        originalUrl: '/api/v3/forms/mock-form-id/submissions',
      }) as any

    beforeEach(() => {
      jest.clearAllMocks()
      jest.resetAllMocks()
      ;(formsgSdk.cryptoV3.encrypt as jest.Mock).mockReturnValue({
        encryptedContent: 'mock-encrypted-content',
        encryptedSubmissionSecretKey: 'mock-esk',
        submissionSecretKey: 'mock-ssk',
        submissionPublicKey: 'mock-spk',
      })
      const mockDecrypt = formsgSdk.cryptoV3
        .decryptFromSubmissionKey as jest.Mock
      mockDecrypt.mockReturnValue({ responses: MOCK_RESPONSES })
    })

    it('should encrypt responses as V4 and set mrfVersion to 2 when the form has a generic webhook url', async () => {
      jest.mocked(adaptV4ToV3).mockReturnValue({
        field1: { fieldType: BasicField.ShortText, answer: 'hello' },
      } as any)

      const mockReq = createMockEncryptReq(true)
      const mockNext = jest.fn()
      const mockRes = createMockRes()

      await encryptSubmission(mockReq, mockRes as any, mockNext)

      expect(jest.mocked(adaptV4ToV3)).not.toHaveBeenCalled()
      expect(mockReq.formsg.encryptedPayload.mrfVersion).toBe(2)
      expect(mockNext).toHaveBeenCalled()
    })

    it('carries verified field IDs through encryption and NDI handling without fetching hashes again', async () => {
      const mockReq = createMockEncryptReq(false)
      mockReq.formsg.formDef.authType = FormAuthType.MyInfo
      jest
        .mocked(MyInfoService.fetchMyInfoHashes)
        .mockReturnValue(okAsync({ name: 'hash' }))
      jest
        .mocked(MyInfoService.checkMyInfoHashes)
        .mockReturnValue(okAsync(new Set(['field1'])))
      jest
        .mocked(VerifiedContentService.getVerifiedContent)
        .mockReturnValue(ok({ uinFin: 'S1234567A' }))
      jest.mocked(MyInfoUtil.extractMyInfoLoginJwt).mockReturnValue(ok('jwt'))
      jest
        .mocked(MyInfoService.verifyLoginJwt)
        .mockReturnValue(ok({ uinFin: 'S1234567A' }))
      const mockRes = createMockRes()

      await verifyMyInfoHashes(mockReq, mockRes as any, jest.fn())
      await encryptSubmission(mockReq, mockRes as any, jest.fn())
      await handleNdiResponses(mockReq, mockRes as any, jest.fn())

      expect(mockReq.formsg.encryptedPayload.myInfoReadOnlyFields).toEqual([
        'field1',
      ])
      expect(MyInfoService.fetchMyInfoHashes).toHaveBeenCalledTimes(1)
    })

    it('should return 500 and not call next() when decryptFromSubmissionKey returns falsy', async () => {
      const mockDecrypt = formsgSdk.cryptoV3
        .decryptFromSubmissionKey as jest.Mock
      mockDecrypt.mockReturnValue(null)

      const mockReq = createMockEncryptReq(false)
      const mockNext = jest.fn()
      const mockRes = createMockRes()

      await encryptSubmission(mockReq, mockRes as any, mockNext)

      expect(mockRes.status).toHaveBeenCalledWith(
        StatusCodes.INTERNAL_SERVER_ERROR,
      )
      expect(mockRes.json).toHaveBeenCalled()
      expect(mockNext).not.toHaveBeenCalled()
    })

    describe('step-token mint', () => {
      const unwrapStepToken = (
        encryptedStepToken: string,
        formSecretKey: string,
      ): string | null => {
        const [senderPublicKey, nonceAndCipher] = encryptedStepToken.split(';')
        const [nonce, cipher] = nonceAndCipher.split(':').map(decodeBase64)
        const opened = nacl.box.open(
          cipher,
          nonce,
          decodeBase64(senderPublicKey),
          decodeBase64(formSecretKey),
        )
        return opened ? encodeUTF8(opened) : null
      }

      it('should mint a step token whose hash and wrapped copy match the raw token', async () => {
        const mockReq = createMockEncryptReq(false)
        const mockNext = jest.fn()
        const mockRes = createMockRes()

        await encryptSubmission(mockReq, mockRes as any, mockNext)

        const payload = mockReq.formsg.encryptedPayload
        expect(payload.stepToken).toEqual(expect.any(String))
        // Hash on the row verifies against the raw token in the link.
        expect(payload.stepTokenHash).toBe(stepToken.hash(payload.stepToken))
        // Wrapped copy unwraps (with the form secret key) to the same raw token.
        expect(
          unwrapStepToken(payload.encryptedStepToken, MOCK_FORM_SECRET_KEY),
        ).toBe(payload.stepToken)
        expect(mockNext).toHaveBeenCalled()
      })

      it('should mint a fresh, unique token on each advance (rotation)', async () => {
        const run = async () => {
          const mockReq = createMockEncryptReq(false)
          await encryptSubmission(mockReq, createMockRes() as any, jest.fn())
          return mockReq.formsg.encryptedPayload.stepToken as string
        }
        expect(await run()).not.toBe(await run())
      })
    })

    describe('mrf version gate', () => {
      const PLUMBER_URL = 'https://plumber.gov.sg/webhooks/abc'
      const ZAPIER_URL = 'https://hooks.zapier.com/hooks/catch/123/abc'
      const GENERIC_URL = 'https://example.com/hook'
      const V3_ADAPTED = {
        field1: { fieldType: BasicField.ShortText, answer: 'hello' },
      }

      const runGate = async ({
        webhookUrl,
        webhookFormat,
      }: {
        webhookUrl?: string
        webhookFormat?: 'v1' | 'v4'
      } = {}) => {
        jest.mocked(adaptV4ToV3).mockClear()
        jest.mocked(adaptV4ToV3).mockReturnValue(V3_ADAPTED as any)
        jest.mocked(formsgSdk.cryptoV3.encrypt).mockClear()
        const mockReq = createMockEncryptReq(false)
        if (webhookUrl) {
          mockReq.formsg.formDef = {
            ...MOCK_FORM_BASE,
            webhook: { url: webhookUrl, isRetryEnabled: false, webhookFormat },
          }
        }
        mockReq.growthbook.isOn = jest.fn(() => false)
        await encryptSubmission(mockReq, createMockRes() as any, jest.fn())
        return mockReq
      }

      const expectEncryptedAs = (
        mockReq: Awaited<ReturnType<typeof runGate>>,
        expected: 1 | 2,
      ) => {
        expect(mockReq.formsg.encryptedPayload.mrfVersion).toBe(expected)
        if (expected === 2) {
          // V4: encrypt the in-process responses as-is; do not downgrade.
          expect(jest.mocked(adaptV4ToV3)).not.toHaveBeenCalled()
          expect(jest.mocked(formsgSdk.cryptoV3.encrypt)).toHaveBeenCalledWith(
            MOCK_RESPONSES,
            MOCK_FORM_PUBLIC_KEY,
          )
        } else {
          // V3: downgrade via adaptV4ToV3, then encrypt the adapted shape.
          expect(jest.mocked(adaptV4ToV3)).toHaveBeenCalledWith(MOCK_RESPONSES)
          expect(jest.mocked(formsgSdk.cryptoV3.encrypt)).toHaveBeenCalledWith(
            V3_ADAPTED,
            MOCK_FORM_PUBLIC_KEY,
          )
        }
      }

      describe('always V4 regardless of webhook URL', () => {
        it('plumber.gov.sg is V4', async () => {
          expectEncryptedAs(await runGate({ webhookUrl: PLUMBER_URL }), 2)
        })

        it('example.com is V4', async () => {
          expectEncryptedAs(await runGate({ webhookUrl: GENERIC_URL }), 2)
        })

        it('hooks.zapier.com is V4', async () => {
          expectEncryptedAs(await runGate({ webhookUrl: ZAPIER_URL }), 2)
        })

        it('no webhook URL is V4', async () => {
          expectEncryptedAs(await runGate(), 2)
        })
      })

      describe('ignored inputs that never affect the row version', () => {
        it('ignores webhookFormat on plumber (v1 still V4)', async () => {
          expectEncryptedAs(
            await runGate({
              webhookUrl: PLUMBER_URL,
              webhookFormat: 'v1',
            }),
            2,
          )
        })

        it.each([
          ['generic', GENERIC_URL],
          ['zapier', ZAPIER_URL],
        ])(
          'ignores webhookFormat on %s (V4 either way)',
          async (_name, webhookUrl) => {
            expectEncryptedAs(
              await runGate({ webhookUrl, webhookFormat: 'v1' }),
              2,
            )
            expectEncryptedAs(
              await runGate({ webhookUrl, webhookFormat: 'v4' }),
              2,
            )
          },
        )
      })
    })
  })

  describe('validateMultirespondentSubmission', () => {
    const MOCK_FORM_ID = new ObjectId().toHexString()
    const MOCK_SUBMISSION_ID = new ObjectId().toHexString()

    const EDITABLE_FIELD_ID = 'field1'
    const NON_EDITABLE_FIELD_ID = 'field2'

    const SNAPSHOT_FORM_FIELDS = [
      {
        _id: EDITABLE_FIELD_ID,
        fieldType: BasicField.ShortText,
        title: 'Editable Field',
      },
      {
        _id: NON_EDITABLE_FIELD_ID,
        fieldType: BasicField.ShortText,
        title: 'Non-editable Field',
      },
    ]

    const SNAPSHOT_WORKFLOW = [
      { step: 0, edit: [EDITABLE_FIELD_ID, NON_EDITABLE_FIELD_ID] },
      { step: 1, edit: [EDITABLE_FIELD_ID] }, // only field1 editable at step 1
    ]

    // mrfVersion: 1 means previous submission was encrypted in V3 format
    // workflowStep: 0 means the current incoming submission is at step 1
    const MOCK_MRF_SUBMISSION_V1 = {
      form: MOCK_FORM_ID,
      encryptedContent: 'v3-encrypted-content',
      version: 1,
      mrfVersion: 1,
      form_fields: SNAPSHOT_FORM_FIELDS,
      form_logics: [],
      workflow: SNAPSHOT_WORKFLOW,
      workflowStep: 0,
      _id: new ObjectId(),
      created: new Date(),
      modified: new Date(),
      submissionType: 'Multirespondent',
      authType: FormAuthType.NIL,
      getWebhookView: jest.fn(),
    } as any

    // V3 decrypted responses returned by decryptFromSubmissionKey for a V3-encrypted previous submission
    const MOCK_V3_DECRYPTED_RESPONSES = {
      [EDITABLE_FIELD_ID]: {
        fieldType: BasicField.ShortText,
        answer: 'original',
      },
      [NON_EDITABLE_FIELD_ID]: {
        fieldType: BasicField.ShortText,
        answer: 'locked-value',
      },
    }

    // V4 responses produced by adaptV3ToV4 (V4 shape with provenance)
    const MOCK_V4_ADAPTED_RESPONSES = {
      [EDITABLE_FIELD_ID]: {
        fieldType: BasicField.ShortText,
        answer: { value: 'original' },
        question: 'Editable Field',
        provenance: {},
      },
      [NON_EDITABLE_FIELD_ID]: {
        fieldType: BasicField.ShortText,
        answer: { value: 'locked-value' },
        question: 'Non-editable Field',
        provenance: {},
      },
    }

    const ALL_VISIBLE_FIELD_IDS = new Set([
      EDITABLE_FIELD_ID,
      NON_EDITABLE_FIELD_ID,
    ])

    beforeEach(() => {
      jest.clearAllMocks()
      jest.resetAllMocks()
      ;(
        formsgSdk.cryptoV3.decryptFromSubmissionKey as jest.Mock
      ).mockReturnValue({
        responses: MOCK_V3_DECRYPTED_RESPONSES,
        verified: {},
        submissionSecretKey: '',
      })

      // Previous decrypted responses are V3-shaped, so isFieldResponsesV4 must return false
      // to trigger the V3->V4 adaptation path
      jest.mocked(isFieldResponsesV4).mockReturnValue(false)

      jest.mocked(adaptV3ToV4).mockReturnValue(MOCK_V4_ADAPTED_RESPONSES as any)

      // adaptV4ToV3 is still called once on req.body.responses for logic evaluation
      jest
        .mocked(adaptV4ToV3)
        .mockReturnValue(MOCK_V3_DECRYPTED_RESPONSES as any)

      jest
        .mocked(LogicAdaptor.getVisibleFieldIdsV3)
        .mockReturnValue(ok(ALL_VISIBLE_FIELD_IDS) as any)

      jest
        .mocked(LogicAdaptor.getLogicUnitPreventingSubmitV3)
        .mockReturnValue(ok(undefined) as any)

      jest
        .mocked(MrfUtils.validateMrfFieldResponses)
        .mockReturnValue(ok(MOCK_V4_ADAPTED_RESPONSES) as any)
    })

    it('should call adaptV3ToV4 and call next when previous mrfVersion is 1 and non-editable fields match', async () => {
      const mockReq = createMockReq({
        formId: MOCK_FORM_ID,
        submissionId: MOCK_SUBMISSION_ID,
      })
      mockReq.body.responses = {
        [EDITABLE_FIELD_ID]: {
          fieldType: BasicField.ShortText,
          answer: { value: 'updated' },
          question: 'Editable Field',
          provenance: {},
        },
        [NON_EDITABLE_FIELD_ID]: {
          fieldType: BasicField.ShortText,
          answer: { value: 'locked-value' },
          question: 'Non-editable Field',
          provenance: {},
        },
      }
      mockReq.body.submissionSecretKey = 'submission-secret-key'
      mockReq.formsg = {
        formDef: {
          _id: MOCK_FORM_ID,
          form_fields: SNAPSHOT_FORM_FIELDS,
          form_logics: [],
          workflow: SNAPSHOT_WORKFLOW,
        },
        mrfSubmission: MOCK_MRF_SUBMISSION_V1,
      }

      const mockNext = jest.fn()
      const mockRes = createMockRes()

      await validateMultirespondentSubmission(mockReq, mockRes as any, mockNext)

      expect(jest.mocked(adaptV3ToV4)).toHaveBeenCalledWith(
        MOCK_V3_DECRYPTED_RESPONSES,
        { formFields: {}, provenance: {} },
      )
      expect(mockNext).toHaveBeenCalled()
    })

    it('should reject submission when a non-editable field is tampered after V3-to-V4 conversion', async () => {
      const mockReq = createMockReq({
        formId: MOCK_FORM_ID,
        submissionId: MOCK_SUBMISSION_ID,
      })
      mockReq.body.responses = {
        [EDITABLE_FIELD_ID]: {
          fieldType: BasicField.ShortText,
          answer: { value: 'updated' },
          question: 'Editable Field',
          provenance: {},
        },
        [NON_EDITABLE_FIELD_ID]: {
          fieldType: BasicField.ShortText,
          answer: { value: 'tampered' }, // differs from 'locked-value'
          question: 'Non-editable Field',
          provenance: {},
        },
      }
      mockReq.body.submissionSecretKey = 'submission-secret-key'
      mockReq.formsg = {
        formDef: {
          _id: MOCK_FORM_ID,
          form_fields: SNAPSHOT_FORM_FIELDS,
          form_logics: [],
          workflow: SNAPSHOT_WORKFLOW,
        },
        mrfSubmission: MOCK_MRF_SUBMISSION_V1,
      }

      const mockNext = jest.fn()
      const mockRes = createMockRes()

      await validateMultirespondentSubmission(mockReq, mockRes as any, mockNext)

      expect(jest.mocked(adaptV3ToV4)).toHaveBeenCalledWith(
        MOCK_V3_DECRYPTED_RESPONSES,
        { formFields: {}, provenance: {} },
      )
      expect(mockNext).not.toHaveBeenCalled()
      expect(mockRes.status).toHaveBeenCalledWith(400)
    })

    it('should reject submission when a non-editable field has no previous response', async () => {
      jest.mocked(adaptV3ToV4).mockReturnValue({
        [EDITABLE_FIELD_ID]: MOCK_V4_ADAPTED_RESPONSES[EDITABLE_FIELD_ID],
      } as any)
      const mockReq = createMockReq({
        formId: MOCK_FORM_ID,
        submissionId: MOCK_SUBMISSION_ID,
      })
      mockReq.body.responses = {
        [EDITABLE_FIELD_ID]: {
          fieldType: BasicField.ShortText,
          answer: { value: 'updated' },
          question: 'Editable Field',
          provenance: {},
        },
        [NON_EDITABLE_FIELD_ID]: {
          fieldType: BasicField.ShortText,
          answer: { value: 'injected' },
          question: 'Non-editable Field',
          provenance: {},
        },
      }
      mockReq.body.submissionSecretKey = 'submission-secret-key'
      mockReq.formsg = {
        formDef: {
          _id: MOCK_FORM_ID,
          form_fields: SNAPSHOT_FORM_FIELDS,
          form_logics: [],
          workflow: SNAPSHOT_WORKFLOW,
        },
        mrfSubmission: MOCK_MRF_SUBMISSION_V1,
      }

      const mockNext = jest.fn()
      const mockRes = createMockRes()

      await validateMultirespondentSubmission(mockReq, mockRes as any, mockNext)

      expect(mockNext).not.toHaveBeenCalled()
      expect(mockRes.status).toHaveBeenCalledWith(400)
    })

    describe('previous answers left out of the submission', () => {
      const submitEditableFieldOnly = async (
        mergedVisibleFieldIds: Set<string>,
      ) => {
        jest
          .mocked(LogicAdaptor.getVisibleFieldIdsV3)
          .mockReturnValueOnce(ok(new Set([EDITABLE_FIELD_ID])) as any)
          .mockReturnValueOnce(ok(mergedVisibleFieldIds) as any)
        const mockReq = createMockReq({
          formId: MOCK_FORM_ID,
          submissionId: MOCK_SUBMISSION_ID,
        })
        mockReq.body.responses = {
          [EDITABLE_FIELD_ID]: {
            fieldType: BasicField.ShortText,
            answer: { value: 'updated' },
            question: 'Editable Field',
            provenance: {},
          },
        }
        mockReq.body.submissionSecretKey = 'submission-secret-key'
        mockReq.formsg = {
          formDef: {
            _id: MOCK_FORM_ID,
            form_fields: SNAPSHOT_FORM_FIELDS,
            form_logics: [],
            workflow: SNAPSHOT_WORKFLOW,
          },
          mrfSubmission: MOCK_MRF_SUBMISSION_V1,
        }
        const mockNext = jest.fn()

        const mockRes = createMockRes()
        await validateMultirespondentSubmission(
          mockReq,
          mockRes as any,
          mockNext,
        )

        return { responses: mockReq.body.responses, mockNext, mockRes }
      }

      it('logs field identifiers without returning them to the respondent', async () => {
        const error = new ValidateFieldErrorV4(
          'Invalid answer submitted',
        ).withField({
          _id: EDITABLE_FIELD_ID,
          fieldType: BasicField.ShortText,
        })
        jest
          .mocked(MrfUtils.validateMrfFieldResponses)
          .mockReturnValueOnce(err(error))

        const { mockRes } = await submitEditableFieldOnly(ALL_VISIBLE_FIELD_IDS)

        expect(createLoggerWithLabel(module).error).toHaveBeenCalledWith({
          message: 'Validation failed on incoming multirespondent submission',
          meta: expect.objectContaining({
            formId: MOCK_FORM_ID,
            fieldId: EDITABLE_FIELD_ID,
            fieldType: BasicField.ShortText,
          }),
          error,
        })
        expect(mockRes.status).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST)
        expect(mockRes.json).toHaveBeenCalledTimes(1)
        expect(JSON.stringify(mockRes.json.mock.calls[0])).not.toMatch(
          /fieldId|fieldType|field1/,
        )
      })

      it('puts back a non-editable answer that is still visible', async () => {
        const { responses, mockNext } = await submitEditableFieldOnly(
          ALL_VISIBLE_FIELD_IDS,
        )

        expect(responses[NON_EDITABLE_FIELD_ID]).toEqual(
          MOCK_V4_ADAPTED_RESPONSES[NON_EDITABLE_FIELD_ID],
        )
        expect(mockNext).toHaveBeenCalled()
      })

      it('drops a non-editable answer whose field is now hidden', async () => {
        const { responses, mockNext } = await submitEditableFieldOnly(
          new Set([EDITABLE_FIELD_ID]),
        )

        expect(responses).not.toHaveProperty(NON_EDITABLE_FIELD_ID)
        expect(
          jest.mocked(MrfUtils.validateMrfFieldResponses),
        ).toHaveBeenCalledWith(
          expect.objectContaining({
            responses: { [EDITABLE_FIELD_ID]: expect.anything() },
          }),
        )
        expect(mockNext).toHaveBeenCalled()
      })
    })

    it('should carry forward server-owned provenance from the previous response on re-submitted non-editable fields', async () => {
      // Previous submission is V4-encrypted, with myinfoVerified stamped at
      // step 1 on the non-editable field.
      const previousV4Responses = {
        [EDITABLE_FIELD_ID]: {
          fieldType: BasicField.ShortText,
          answer: { value: 'original' },
          question: 'Editable Field',
          provenance: {},
        },
        [NON_EDITABLE_FIELD_ID]: {
          fieldType: BasicField.ShortText,
          answer: { value: 'locked-value' },
          question: 'Non-editable Field',
          provenance: { myinfoVerified: true },
        },
      }
      ;(
        formsgSdk.cryptoV3.decryptFromSubmissionKey as jest.Mock
      ).mockReturnValue({
        responses: previousV4Responses,
        verified: {},
        submissionSecretKey: '',
      })
      jest.mocked(isFieldResponsesV4).mockReturnValue(true)

      const mockReq = createMockReq({
        formId: MOCK_FORM_ID,
        submissionId: MOCK_SUBMISSION_ID,
      })
      // Step-2 carry-forward: client re-submits the non-editable field, but
      // Joi has stripped its provenance.
      mockReq.body.responses = {
        [EDITABLE_FIELD_ID]: {
          fieldType: BasicField.ShortText,
          answer: { value: 'updated' },
          question: 'Editable Field',
          provenance: {},
        },
        [NON_EDITABLE_FIELD_ID]: {
          fieldType: BasicField.ShortText,
          answer: { value: 'locked-value' },
          question: 'Non-editable Field',
          provenance: {},
        },
      }
      mockReq.body.submissionSecretKey = 'submission-secret-key'
      mockReq.formsg = {
        formDef: {
          _id: MOCK_FORM_ID,
          form_fields: SNAPSHOT_FORM_FIELDS,
          form_logics: [],
          workflow: SNAPSHOT_WORKFLOW,
        },
        mrfSubmission: { ...MOCK_MRF_SUBMISSION_V1, mrfVersion: 2 },
      }

      const mockNext = jest.fn()
      const mockRes = createMockRes()

      await validateMultirespondentSubmission(mockReq, mockRes as any, mockNext)

      expect(mockNext).toHaveBeenCalled()
      expect(mockReq.body.responses[NON_EDITABLE_FIELD_ID].provenance).toEqual({
        myinfoVerified: true,
      })
    })

    it('keeps every file of a re-submitted non-editable multi-file answer', async () => {
      const [first, second] = [1, 2].map(() => new ObjectId().toHexString())
      const files = {
        [first]: {
          order: 0,
          value: { filename: 'a.pdf', hasBeenScanned: true, md5Hash: 'aa' },
        },
        [second]: {
          order: 1,
          value: { filename: 'b.pdf', hasBeenScanned: true, md5Hash: 'bb' },
        },
      }
      const multiFileResponse = (answer: object) => ({
        fieldType: BasicField.Attachment,
        answer,
        question: 'Non-editable Field',
        provenance: {},
      })
      ;(
        formsgSdk.cryptoV3.decryptFromSubmissionKey as jest.Mock
      ).mockReturnValue({
        responses: {
          [EDITABLE_FIELD_ID]: MOCK_V4_ADAPTED_RESPONSES[EDITABLE_FIELD_ID],
          [NON_EDITABLE_FIELD_ID]: multiFileResponse(files),
        },
        verified: {},
        submissionSecretKey: '',
      })
      jest.mocked(isFieldResponsesV4).mockReturnValue(true)

      const mockReq = createMockReq({
        formId: MOCK_FORM_ID,
        submissionId: MOCK_SUBMISSION_ID,
      })
      mockReq.body.responses = {
        [EDITABLE_FIELD_ID]: MOCK_V4_ADAPTED_RESPONSES[EDITABLE_FIELD_ID],
        [NON_EDITABLE_FIELD_ID]: multiFileResponse({
          ...files,
          filename: 'a.pdf;b.pdf',
          content: [],
        }),
      }
      mockReq.body.submissionSecretKey = 'submission-secret-key'
      mockReq.formsg = {
        formDef: {
          _id: MOCK_FORM_ID,
          form_fields: SNAPSHOT_FORM_FIELDS,
          form_logics: [],
          workflow: SNAPSHOT_WORKFLOW,
        },
        mrfSubmission: { ...MOCK_MRF_SUBMISSION_V1, mrfVersion: 2 },
      }

      const mockNext = jest.fn()
      const mockRes = createMockRes()

      await validateMultirespondentSubmission(mockReq, mockRes as any, mockNext)

      expect(mockNext).toHaveBeenCalled()
      expect(
        getOrderedAttachmentFiles(
          mockReq.body.responses[NON_EDITABLE_FIELD_ID].answer,
        )?.map(({ id }) => id),
      ).toEqual([first, second])
    })

    describe('step-token write-guard', () => {
      const RAW_STEP_TOKEN = stepToken.generate()

      // Build a request whose decrypt-gate will pass (matching the beforeEach
      // mocks), varying only the step-token bits.
      const createGuardReq = ({
        stepTokenHash,
        presentedToken,
      }: {
        stepTokenHash?: string
        presentedToken?: string
      }) => {
        const mockReq = createMockReq({
          formId: MOCK_FORM_ID,
          submissionId: MOCK_SUBMISSION_ID,
        })
        mockReq.body.responses = {
          [EDITABLE_FIELD_ID]: {
            fieldType: BasicField.ShortText,
            answer: { value: 'updated' },
            question: 'Editable Field',
            provenance: {},
          },
          [NON_EDITABLE_FIELD_ID]: {
            fieldType: BasicField.ShortText,
            answer: { value: 'locked-value' },
            question: 'Non-editable Field',
            provenance: {},
          },
        }
        mockReq.body.submissionSecretKey = 'submission-secret-key'
        mockReq.body.stepToken = presentedToken
        mockReq.growthbook = { isOn: jest.fn(() => false) }
        mockReq.formsg = {
          formDef: {
            _id: MOCK_FORM_ID,
            form_fields: SNAPSHOT_FORM_FIELDS,
            form_logics: [],
            workflow: SNAPSHOT_WORKFLOW,
          },
          mrfSubmission: { ...MOCK_MRF_SUBMISSION_V1, stepTokenHash },
        }
        return mockReq
      }

      it('should advance when a valid step token accompanies a valid decrypt', async () => {
        const mockReq = createGuardReq({
          stepTokenHash: stepToken.hash(RAW_STEP_TOKEN),
          presentedToken: RAW_STEP_TOKEN,
        })
        const mockNext = jest.fn()
        const mockRes = createMockRes()

        await validateMultirespondentSubmission(
          mockReq,
          mockRes as any,
          mockNext,
        )

        expect(mockNext).toHaveBeenCalled()
        expect(mockRes.status).not.toHaveBeenCalled()
      })

      it('should return 403 and not advance when the presented token is wrong (decrypt still valid)', async () => {
        const mockReq = createGuardReq({
          stepTokenHash: stepToken.hash(RAW_STEP_TOKEN),
          presentedToken: stepToken.generate(), // wrong token
        })
        const mockNext = jest.fn()
        const mockRes = createMockRes()

        await validateMultirespondentSubmission(
          mockReq,
          mockRes as any,
          mockNext,
        )

        expect(mockNext).not.toHaveBeenCalled()
        expect(mockRes.status).toHaveBeenCalledWith(StatusCodes.FORBIDDEN)
      })

      it('should return 403 when the token is absent but the row carries a hash (decrypt-gate alone no longer advances)', async () => {
        const mockReq = createGuardReq({
          stepTokenHash: stepToken.hash(RAW_STEP_TOKEN),
          presentedToken: undefined, // absent
        })
        const mockNext = jest.fn()
        const mockRes = createMockRes()

        await validateMultirespondentSubmission(
          mockReq,
          mockRes as any,
          mockNext,
        )

        expect(mockNext).not.toHaveBeenCalled()
        expect(mockRes.status).toHaveBeenCalledWith(StatusCodes.FORBIDDEN)
      })

      it('should reject a tokenless update to a zero-step submission (hash on row, raw token never delivered)', async () => {
        // The guard itself is purely token-based — it knows nothing about
        // payments. The payment-terminality guarantee (no post-payment edits)
        // falls out of it structurally: a payment-enabled form is necessarily
        // zero-step, the step token is minted at creation but its raw value
        // is only ever delivered via next-step email links, and a zero-step
        // form sends none — so no caller can ever present a valid token.
        const mockReq = createGuardReq({
          stepTokenHash: stepToken.hash(RAW_STEP_TOKEN),
          presentedToken: undefined, // nobody ever received the raw token
        })
        // Zero-step everywhere it is recorded: the form definition and the
        // submission's workflow snapshot must agree for the fixture to
        // describe a real row (updates read the snapshot, creates the form).
        mockReq.formsg.formDef.workflow = []
        mockReq.formsg.mrfSubmission = {
          ...mockReq.formsg.mrfSubmission,
          workflow: [],
          workflowStep: 0,
        }
        const mockNext = jest.fn()
        const mockRes = createMockRes()

        await validateMultirespondentSubmission(
          mockReq,
          mockRes as any,
          mockNext,
        )

        expect(mockNext).not.toHaveBeenCalled()
        expect(mockRes.status).toHaveBeenCalledWith(StatusCodes.FORBIDDEN)
      })

      it('should advance on a legacy row without a hash even with no token (migration grace)', async () => {
        const mockReq = createGuardReq({
          stepTokenHash: undefined, // legacy in-flight row
          presentedToken: undefined,
        })
        const mockNext = jest.fn()
        const mockRes = createMockRes()

        await validateMultirespondentSubmission(
          mockReq,
          mockRes as any,
          mockNext,
        )

        expect(mockNext).toHaveBeenCalled()
        expect(mockRes.status).not.toHaveBeenCalled()
      })
    })
  })

  describe('validatePaymentSubmission', () => {
    const MOCK_FORM_ID = new ObjectId().toHexString()
    const PRODUCT_ID = new ObjectId().toHexString()

    const PRODUCT_DEFINITION = {
      _id: PRODUCT_ID,
      name: 'Product A',
      description: 'A product',
      multi_qty: false,
      min_qty: 1,
      max_qty: 1,
      amount_cents: 100_00,
    }

    // Uses the real PaymentsService.validatePaymentProducts, so these tests
    // pin the full tamper-rejection behavior, not just the wiring.
    const createPaymentReq = ({
      formProducts,
      paymentProducts,
    }: {
      formProducts?: unknown
      paymentProducts?: unknown
    }) => {
      const req = createMockReq({ formId: MOCK_FORM_ID })
      req.formsg = {
        formDef: {
          toObject: () => ({
            _id: MOCK_FORM_ID,
            payments_field: formProducts
              ? { enabled: true, products: formProducts }
              : undefined,
          }),
        },
      }
      if (paymentProducts) req.body.paymentProducts = paymentProducts
      return req
    }

    it('should call next when the submission carries no payment products', async () => {
      const mockReq = createPaymentReq({
        formProducts: [PRODUCT_DEFINITION],
      })
      const mockRes = createMockRes()
      const mockNext = jest.fn()

      await validatePaymentSubmission(mockReq, mockRes as any, mockNext)

      expect(mockNext).toHaveBeenCalled()
      expect(mockRes.status).not.toHaveBeenCalled()
    })

    it('should call next when submitted products match the form definition', async () => {
      const mockReq = createPaymentReq({
        formProducts: [PRODUCT_DEFINITION],
        paymentProducts: [
          { data: PRODUCT_DEFINITION, selected: true, quantity: 1 },
        ],
      })
      const mockRes = createMockRes()
      const mockNext = jest.fn()

      await validatePaymentSubmission(mockReq, mockRes as any, mockNext)

      expect(mockNext).toHaveBeenCalled()
      expect(mockRes.status).not.toHaveBeenCalled()
    })

    it('should return 400 when payment products are submitted to a form without product definitions', async () => {
      const mockReq = createPaymentReq({
        paymentProducts: [
          { data: PRODUCT_DEFINITION, selected: true, quantity: 1 },
        ],
      })
      const mockRes = createMockRes()
      const mockNext = jest.fn()

      await validatePaymentSubmission(mockReq, mockRes as any, mockNext)

      expect(mockNext).not.toHaveBeenCalled()
      expect(mockRes.status).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST)
    })

    it('should return 400 when a submitted product price is tampered', async () => {
      const mockReq = createPaymentReq({
        formProducts: [PRODUCT_DEFINITION],
        paymentProducts: [
          {
            data: { ...PRODUCT_DEFINITION, amount_cents: 50 },
            selected: true,
            quantity: 1,
          },
        ],
      })
      const mockRes = createMockRes()
      const mockNext = jest.fn()

      await validatePaymentSubmission(mockReq, mockRes as any, mockNext)

      expect(mockNext).not.toHaveBeenCalled()
      expect(mockRes.status).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST)
    })

    it('should return 400 when quantity exceeds the single-quantity limit', async () => {
      const mockReq = createPaymentReq({
        formProducts: [PRODUCT_DEFINITION],
        paymentProducts: [
          { data: PRODUCT_DEFINITION, selected: true, quantity: 2 },
        ],
      })
      const mockRes = createMockRes()
      const mockNext = jest.fn()

      await validatePaymentSubmission(mockReq, mockRes as any, mockNext)

      expect(mockNext).not.toHaveBeenCalled()
      expect(mockRes.status).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST)
    })

    it('should return 400 when the same product is selected twice', async () => {
      const mockReq = createPaymentReq({
        formProducts: [PRODUCT_DEFINITION],
        paymentProducts: [
          { data: PRODUCT_DEFINITION, selected: true, quantity: 1 },
          { data: PRODUCT_DEFINITION, selected: true, quantity: 1 },
        ],
      })
      const mockRes = createMockRes()
      const mockNext = jest.fn()

      await validatePaymentSubmission(mockReq, mockRes as any, mockNext)

      expect(mockNext).not.toHaveBeenCalled()
      expect(mockRes.status).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST)
    })
  })
})
