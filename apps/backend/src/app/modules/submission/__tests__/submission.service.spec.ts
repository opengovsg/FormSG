/* eslint-disable @typescript-eslint/ban-ts-comment */
import {
  generateDefaultField,
  generateNewAttachmentResponse,
  generateNewSingleAnswerResponse,
} from '__tests__/unit/backend/helpers/generate-form-data'
import dbHandler from '__tests__/unit/backend/helpers/jest-db'
import { ObjectId } from 'bson'
import {
  AutoReplyOptions,
  BasicField,
  FormResponseMode,
  FormWorkflowStepDto,
  SubmissionId,
  SubmissionMetadata,
  SubmissionType,
  SubmittedNonApprovalStep,
  WorkflowType,
} from 'formsg-shared/types'
import { MAX_ZIP_UNZIPPED_BYTES } from 'formsg-shared/utils/file-validation'
import { readFileSync } from 'fs'
import JSZip from 'jszip'
import { clone, omit, times } from 'lodash'
import mongoose from 'mongoose'
import { errAsync, ok, okAsync } from 'neverthrow'
import path from 'path'
import { PassThrough, Transform } from 'stream'

import { aws } from 'src/app/config/config'
import getPendingSubmissionModel from 'src/app/models/pending_submission.server.model'
import getSubmissionModel, {
  getEncryptSubmissionModel,
  getMultirespondentSubmissionModel,
} from 'src/app/models/submission.server.model'
import {
  DatabaseError,
  MalformedParametersError,
} from 'src/app/modules/core/core.errors'
import { InvalidSubmissionIdError } from 'src/app/modules/feedback/feedback.errors'
import * as SubmissionService from 'src/app/modules/submission/submission.service'
import MailService from 'src/app/services/mail/mail.service'
import { CreatePresignedPostError, s3Operations } from 'src/app/utils/aws-s3'
import { createQueryWithDateParam } from 'src/app/utils/date'
import { formatErrorRecoveryMessage } from 'src/app/utils/handle-mongo-error'
import {
  IAttachmentInfo,
  IFormDocument,
  IPaymentSchema,
  IPopulatedForm,
  ISubmissionSchema,
  StorageModeSubmissionCursorData,
  StorageModeSubmissionData,
} from 'src/types'
import { ParsedClearAttachmentFieldResponseV4 } from 'src/types/api'

import { PaymentNotFoundError } from '../../payments/payments.errors'
import * as PaymentsService from '../../payments/payments.service'
import {
  AttachmentSizeLimitExceededError,
  AttachmentTooLargeError,
  DownloadCleanFileFailedError,
  GuardDutyFileAlreadyScannedError,
  GuardDutyInvalidFileKeyError,
  InvalidFieldIdError,
  InvalidFileExtensionError,
  InvalidFileKeyError,
  ParseVirusScannerLambdaPayloadError,
  PendingSubmissionNotFoundError,
  SendEmailConfirmationError,
  SubmissionNotFoundError,
  VirusScanFailedError,
} from '../submission.errors'
import {
  CLEAN_FILE_DOWNLOAD_RETRY_DELAY_MS,
  downloadCleanFile,
  getQuarantinePresignedPostData,
  transformAttachmentMetasToSignedUrls,
  triggerGuardDutyScanning,
  triggerGuardDutyScanThenDownloadCleanFileChainV4,
} from '../submission.service'
import {
  buildMrfMetadata,
  extractEmailConfirmationData,
} from '../submission.utils'

const RESOURCES = path.join(
  __dirname,
  '../../../../../../../__tests__/resources',
)

jest.mock('src/app/services/mail/mail.service')
const MockMailService = jest.mocked(MailService)

const PendingSubmission = getPendingSubmissionModel(mongoose)
const Submission = getSubmissionModel(mongoose)
const EncryptSubmission = getEncryptSubmissionModel(mongoose)
const MultirespondentSubmission = getMultirespondentSubmissionModel(mongoose)

const MOCK_FORM_ID = new ObjectId().toHexString()
const MOCK_SUBMISSION = {
  _id: new ObjectId().toHexString(),
  form: MOCK_FORM_ID,
} as ISubmissionSchema
const MOCK_AUTOREPLY_DATA = [
  {
    question: 'Email',
    answerTemplate: ['a@abc.com'],
    fieldType: BasicField.Email,
  },
]
const AUTOREPLY_OPTIONS_1: AutoReplyOptions = {
  hasAutoReply: true,
  autoReplySubject: 'subject1',
  autoReplySender: 'sender1',
  autoReplyMessage: 'message1',
  includeFormSummary: true,
}

const AUTOREPLY_OPTIONS_2: AutoReplyOptions = {
  hasAutoReply: true,
  autoReplySubject: 'subject2',
  autoReplySender: 'sender2',
  autoReplyMessage: 'message2',
  includeFormSummary: false,
}

const MOCK_EMAIL_1 = 'a@abc.com'
const MOCK_EMAIL_2 = 'b@abc.com'

const EXPECTED_AUTOREPLY_DATA_1 = {
  email: MOCK_EMAIL_1,
  subject: AUTOREPLY_OPTIONS_1.autoReplySubject,
  sender: AUTOREPLY_OPTIONS_1.autoReplySender,
  body: AUTOREPLY_OPTIONS_1.autoReplyMessage,
  includeFormSummary: AUTOREPLY_OPTIONS_1.includeFormSummary,
}

const EXPECTED_AUTOREPLY_DATA_2 = {
  email: MOCK_EMAIL_2,
  subject: AUTOREPLY_OPTIONS_2.autoReplySubject,
  sender: AUTOREPLY_OPTIONS_2.autoReplySender,
  body: AUTOREPLY_OPTIONS_2.autoReplyMessage,
  includeFormSummary: AUTOREPLY_OPTIONS_2.includeFormSummary,
}

const MOCK_ATTACHMENTS: IAttachmentInfo[] = [
  {
    filename: 'filename',
    content: Buffer.from('attachment1'),
    fieldId: new ObjectId().toHexString(),
  },
]

describe('submission.service', () => {
  beforeAll(async () => await dbHandler.connect())
  afterAll(async () => await dbHandler.closeDatabase())
  beforeEach(() => jest.clearAllMocks())

  describe('getFormSubmissionsCount', () => {
    const countSpy = jest.spyOn(Submission, 'countDocuments')
    const MOCK_FORM_ID = new ObjectId()

    beforeEach(async () => {
      await dbHandler.clearCollection(Submission.collection.name)
    })
    afterEach(() => jest.clearAllMocks())

    it('should return correct all form counts when not providing date range', async () => {
      // Arrange
      // Insert 4 submissions
      const expectedSubmissionCount = 4
      const subPromises = times(expectedSubmissionCount, () =>
        Submission.create({
          submissionType: SubmissionType.Encrypt,
          form: MOCK_FORM_ID,
          encryptedContent: 'some random encrypted content',
          version: 1,
          responseHash: 'hash',
          responseSalt: 'salt',
        }),
      )
      await Promise.all(subPromises)

      // Act
      const actualResult = await SubmissionService.getFormSubmissionsCount({
        formId: MOCK_FORM_ID.toHexString(),
      })

      // Assert
      expect(actualResult.isOk()).toEqual(true)
      expect(actualResult._unsafeUnwrap()).toEqual(expectedSubmissionCount)
    })

    it('should return correct all form counts when not providing submission type', async () => {
      // Arrange
      const encryptSubmissionCount = 4
      const emailSubmissionCount = 2
      const multirespondentSubmissionCount = 3

      const subEncryptPromise = times(encryptSubmissionCount, () =>
        Submission.create({
          submissionType: SubmissionType.Encrypt,
          form: MOCK_FORM_ID,
          version: 1,
          encryptedContent: 'some random encrypted content',
        }),
      )
      const subEmailPromise = times(emailSubmissionCount, () =>
        Submission.create({
          submissionType: SubmissionType.Email,
          form: MOCK_FORM_ID,
          responseHash: 'hash',
          responseSalt: 'salt',
          created: new Date('2019-01-01'),
          recipientEmails: [],
        }),
      )
      const subMultirespondentPromise = times(
        multirespondentSubmissionCount,
        () =>
          Submission.create({
            submissionType: SubmissionType.Multirespondent,
            form: MOCK_FORM_ID,
            workflowStep: 0,
            version: 1,
            encryptedContent: 'some random encrypted content',
            encryptedSubmissionSecretKey:
              'some random encrypted submission secret key',
            submissionPublicKey: 'some random submission public key',
          }),
      )
      await Promise.all([
        ...subEncryptPromise,
        ...subEmailPromise,
        ...subMultirespondentPromise,
      ])

      const expectedSubmissionCount =
        encryptSubmissionCount +
        emailSubmissionCount +
        multirespondentSubmissionCount

      const actualResult = await SubmissionService.getFormSubmissionsCount({
        formId: MOCK_FORM_ID.toHexString(),
      })

      expect(actualResult.isOk()).toEqual(true)
      expect(actualResult._unsafeUnwrap()).toEqual(expectedSubmissionCount)
    })

    it('should count both encrypt and multirespondent submissions for storage mode forms', async () => {
      // Arrange
      // A storage mode form reverted from multirespondent mode retains its
      // multirespondent submissions; only email submissions stay excluded.
      const encryptSubmissionCount = 4
      const expectedSubmissionCount = encryptSubmissionCount + 1
      const subEncryptPromise = times(encryptSubmissionCount, () =>
        Submission.create({
          submissionType: SubmissionType.Encrypt,
          form: MOCK_FORM_ID,
          version: 1,
          encryptedContent: 'some random encrypted content',
        }),
      )
      const subEmailPromise = Submission.create({
        submissionType: SubmissionType.Email,
        form: MOCK_FORM_ID,
        responseHash: 'hash',
        responseSalt: 'salt',
        created: new Date('2019-01-01'),
        recipientEmails: [],
      })
      const subMultirespondentPromise = Submission.create({
        submissionType: SubmissionType.Multirespondent,
        form: MOCK_FORM_ID,
        workflowStep: 0,
        version: 1,
        encryptedContent: 'some random encrypted content',
        encryptedSubmissionSecretKey:
          'some random encrypted submission secret key',
        submissionPublicKey: 'some random submission public key',
      })
      await Promise.all([
        ...subEncryptPromise,
        subEmailPromise,
        subMultirespondentPromise,
      ])

      const actualResult = await SubmissionService.getFormSubmissionsCount({
        formId: MOCK_FORM_ID.toHexString(),
        formResponseMode: FormResponseMode.Encrypt,
      })

      expect(actualResult.isOk()).toEqual(true)
      expect(actualResult._unsafeUnwrap()).toEqual(expectedSubmissionCount)
    })

    it('should count both encrypt and multirespondent submissions for multirespondent forms', async () => {
      // Arrange
      // A mode-migrated multirespondent form holds encrypt submissions
      // alongside multirespondent ones; the count must span both while
      // still excluding email submissions.
      const encryptSubmissionCount = 4
      const multirespondentSubmissionCount = 3
      const subEncryptPromise = times(encryptSubmissionCount, () =>
        Submission.create({
          submissionType: SubmissionType.Encrypt,
          form: MOCK_FORM_ID,
          version: 1,
          encryptedContent: 'some random encrypted content',
        }),
      )
      const subEmailPromise = Submission.create({
        submissionType: SubmissionType.Email,
        form: MOCK_FORM_ID,
        responseHash: 'hash',
        responseSalt: 'salt',
        recipientEmails: [],
      })
      const subMultirespondentPromise = times(
        multirespondentSubmissionCount,
        () =>
          Submission.create({
            submissionType: SubmissionType.Multirespondent,
            form: MOCK_FORM_ID,
            workflowStep: 0,
            version: 3,
            encryptedContent: 'some random encrypted content',
            encryptedSubmissionSecretKey:
              'some random encrypted submission secret key',
            submissionPublicKey: 'some random submission public key',
          }),
      )
      await Promise.all([
        ...subEncryptPromise,
        subEmailPromise,
        ...subMultirespondentPromise,
      ])

      // Act
      const actualResult = await SubmissionService.getFormSubmissionsCount({
        formId: MOCK_FORM_ID.toHexString(),
        formResponseMode: FormResponseMode.Multirespondent,
      })

      // Assert
      expect(actualResult.isOk()).toEqual(true)
      expect(actualResult._unsafeUnwrap()).toEqual(
        encryptSubmissionCount + multirespondentSubmissionCount,
      )
    })

    it('should return correct form counts in range when date range is provided', async () => {
      // Arrange
      const expectedSubmissionCount = 4
      // Insert submissions created now.
      const subPromisesNow = times(2, () =>
        Submission.create({
          submissionType: SubmissionType.Encrypt,
          form: MOCK_FORM_ID,
          version: 1,
          encryptedContent: 'some random encrypted content',
        }),
      )
      // Insert submissions created in 1 Jan 2019.
      const subPromises2019 = times(expectedSubmissionCount, () =>
        Submission.create({
          form: MOCK_FORM_ID,
          submissionType: SubmissionType.Email,
          responseHash: 'hash',
          responseSalt: 'salt',
          created: new Date('2019-01-01'),
          recipientEmails: [],
        }),
      )

      // Insert one more submission for defaultEmailForm in 2 January 2019.
      const subPromiseDayAfter = Submission.create({
        form: MOCK_FORM_ID,
        submissionType: SubmissionType.Email,
        responseHash: 'hash',
        responseSalt: 'salt',
        created: new Date('2019-01-02'),
        recipientEmails: [],
      })

      // Execute creation in DB.
      await Promise.all([
        ...subPromises2019,
        ...subPromisesNow,
        subPromiseDayAfter,
      ])

      // Act
      const actualResult = await SubmissionService.getFormSubmissionsCount({
        formId: MOCK_FORM_ID.toHexString(),
        dateRange: { startDate: '2019-01-01', endDate: '2019-01-01' },
      })

      // Assert
      expect(actualResult.isOk()).toEqual(true)
      // Should only return submissions on given day.
      expect(actualResult._unsafeUnwrap()).toEqual(expectedSubmissionCount)
    })

    it('should return 0 form count when no forms are in range', async () => {
      // Arrange
      // Insert submissions created 2019-12-12
      const subPromises = times(2, () =>
        Submission.create({
          submissionType: SubmissionType.Encrypt,
          form: MOCK_FORM_ID,
          version: 1,
          encryptedContent: 'some random encrypted content',
          created: new Date('2019-12-12'),
        }),
      )

      await Promise.all(subPromises)

      // Act
      const queryDateRange = { startDate: '2020-01-01', endDate: '2020-01-01' }
      const actualResult = await SubmissionService.getFormSubmissionsCount({
        formId: MOCK_FORM_ID.toHexString(),
        dateRange: queryDateRange,
      })

      // Assert
      expect(countSpy).toHaveBeenCalledWith({
        form: MOCK_FORM_ID.toHexString(),
        ...createQueryWithDateParam(
          queryDateRange.startDate,
          queryDateRange.endDate,
        ),
      })
      expect(actualResult.isOk()).toEqual(true)
      // No submissions expected to be returned..
      expect(actualResult._unsafeUnwrap()).toEqual(0)
    })

    it('should return MalformedParametersError when date range provided is malformed', async () => {
      // Act
      const actualResult = await SubmissionService.getFormSubmissionsCount({
        formId: MOCK_FORM_ID.toHexString(),
        dateRange: {
          startDate: 'some malformed start date',
          endDate: '2020-01-01',
        },
      })

      // Assert
      expect(countSpy).not.toHaveBeenCalled()
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toBeInstanceOf(
        MalformedParametersError,
      )
    })

    it('should return DatabaseError when error occurs whilst querying database', async () => {
      // Arrange
      countSpy.mockImplementationOnce(
        () =>
          ({
            exec: () => Promise.reject(new Error('boom')),
          }) as unknown as mongoose.Query<any, any>,
      )

      // Act
      const actualResult = await SubmissionService.getFormSubmissionsCount({
        formId: MOCK_FORM_ID.toHexString(),
      })

      // Assert
      expect(countSpy).toHaveBeenCalledWith({
        form: MOCK_FORM_ID.toHexString(),
      })
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toBeInstanceOf(DatabaseError)
    })
  })

  describe('sendEmailConfirmations', () => {
    it('should call mail service and return true when email confirmations are sent successfully', async () => {
      const mockForm = {
        _id: MOCK_FORM_ID,
        form_fields: [
          {
            ...generateDefaultField(BasicField.Email),
            autoReplyOptions: AUTOREPLY_OPTIONS_1,
          },
          {
            ...generateDefaultField(BasicField.Email),
            autoReplyOptions: AUTOREPLY_OPTIONS_2,
          },
        ],
      } as unknown as IFormDocument
      MockMailService.sendAutoReplyEmails.mockResolvedValueOnce([
        {
          status: 'fulfilled',
          value: ok(true),
        },
        {
          status: 'fulfilled',
          value: ok(true),
        },
      ])

      const responses = [
        {
          ...generateNewSingleAnswerResponse(BasicField.Email, {
            _id: mockForm.form_fields![0]._id,
            answer: MOCK_EMAIL_1,
          }),
        },
        {
          ...generateNewSingleAnswerResponse(BasicField.Email, {
            _id: mockForm.form_fields![1]._id,
            answer: MOCK_EMAIL_2,
          }),
        },
      ]
      const recipientData = extractEmailConfirmationData(
        responses,
        mockForm.form_fields,
      )
      const result = await SubmissionService.sendEmailConfirmations({
        form: mockForm,
        recipientData,
        submission: MOCK_SUBMISSION,
        submissionAttachments: MOCK_ATTACHMENTS,
        pdfAttachment: undefined,
        isPaymentEnabled: false,
        responsesData: MOCK_AUTOREPLY_DATA,
      })

      const expectedAutoReplyData = [
        EXPECTED_AUTOREPLY_DATA_1,
        EXPECTED_AUTOREPLY_DATA_2,
      ]

      expect(MockMailService.sendAutoReplyEmails).toHaveBeenCalledWith({
        form: mockForm,
        submission: MOCK_SUBMISSION,
        submissionAttachments: MOCK_ATTACHMENTS,
        pdfAttachment: undefined,
        isPaymentEnabled: false,
        responsesData: MOCK_AUTOREPLY_DATA,
        autoReplyMailDatas: expectedAutoReplyData,
      })
      expect(result._unsafeUnwrap()).toBe(true)
    })

    it('should not call mail service when there are no email fields', async () => {
      const mockForm = {
        _id: MOCK_FORM_ID,
        form_fields: [generateDefaultField(BasicField.Number)],
      } as unknown as IPopulatedForm

      const responses = [
        {
          ...generateNewSingleAnswerResponse(BasicField.Number, {
            _id: mockForm.form_fields![0]._id,
          }),
        },
      ]
      const recipientData = extractEmailConfirmationData(
        responses,
        mockForm.form_fields,
      )

      const result = await SubmissionService.sendEmailConfirmations({
        form: mockForm,
        recipientData,
        submission: MOCK_SUBMISSION,
        submissionAttachments: MOCK_ATTACHMENTS,
        pdfAttachment: undefined,
        isPaymentEnabled: false,
        responsesData: MOCK_AUTOREPLY_DATA,
      })

      expect(MockMailService.sendAutoReplyEmails).not.toHaveBeenCalled()
      expect(result._unsafeUnwrap()).toBe(true)
    })

    it('should not call mail service when there are email fields but all without email confirmation', async () => {
      const mockForm = {
        _id: MOCK_FORM_ID,
        form_fields: [
          {
            ...generateDefaultField(BasicField.Email),
            autoReplyOptions: { hasAutoReply: false },
          },
          {
            ...generateDefaultField(BasicField.Email),
            autoReplyOptions: { hasAutoReply: false },
          },
        ],
      } as unknown as IPopulatedForm

      const responses = [
        {
          ...generateNewSingleAnswerResponse(BasicField.Email, {
            _id: mockForm.form_fields![0]._id,
            answer: MOCK_EMAIL_1,
          }),
        },
        {
          ...generateNewSingleAnswerResponse(BasicField.Email, {
            _id: mockForm.form_fields![1]._id,
            answer: MOCK_EMAIL_2,
          }),
        },
      ]
      const recipientData = extractEmailConfirmationData(
        responses,
        mockForm.form_fields,
      )
      const result = await SubmissionService.sendEmailConfirmations({
        form: mockForm,
        recipientData,
        submission: MOCK_SUBMISSION,
        submissionAttachments: MOCK_ATTACHMENTS,
        pdfAttachment: undefined,
        isPaymentEnabled: false,
        responsesData: MOCK_AUTOREPLY_DATA,
      })

      expect(MockMailService.sendAutoReplyEmails).not.toHaveBeenCalled()
      expect(result._unsafeUnwrap()).toBe(true)
    })

    it('should call mail service when there is a mix of email fields with and without confirmation', async () => {
      const mockForm = {
        _id: MOCK_FORM_ID,
        form_fields: [
          {
            ...generateDefaultField(BasicField.Email),
            autoReplyOptions: AUTOREPLY_OPTIONS_1,
          },
          {
            ...generateDefaultField(BasicField.Email),
            autoReplyOptions: { hasAutoReply: false },
          },
        ],
      } as unknown as IPopulatedForm
      MockMailService.sendAutoReplyEmails.mockResolvedValueOnce([
        {
          status: 'fulfilled',
          value: ok(true),
        },
      ])

      const responses = [
        {
          ...generateNewSingleAnswerResponse(BasicField.Email, {
            _id: mockForm.form_fields![0]._id,
            answer: MOCK_EMAIL_1,
          }),
        },
        {
          ...generateNewSingleAnswerResponse(BasicField.Email, {
            _id: mockForm.form_fields![1]._id,
            answer: MOCK_EMAIL_2,
          }),
        },
      ]
      const recipientData = extractEmailConfirmationData(
        responses,
        mockForm.form_fields,
      )
      const result = await SubmissionService.sendEmailConfirmations({
        form: mockForm,
        recipientData,
        submission: MOCK_SUBMISSION,
        submissionAttachments: MOCK_ATTACHMENTS,
        pdfAttachment: undefined,
        isPaymentEnabled: false,
        responsesData: MOCK_AUTOREPLY_DATA,
      })

      const expectedAutoReplyData = [EXPECTED_AUTOREPLY_DATA_1]

      expect(MockMailService.sendAutoReplyEmails).toHaveBeenCalledWith({
        form: mockForm,
        submission: MOCK_SUBMISSION,
        submissionAttachments: MOCK_ATTACHMENTS,
        pdfAttachment: undefined,
        isPaymentEnabled: false,
        responsesData: MOCK_AUTOREPLY_DATA,
        autoReplyMailDatas: expectedAutoReplyData,
      })
      expect(result._unsafeUnwrap()).toBe(true)
    })

    it('should call mail service with responsesData empty when autoReplyData is undefined', async () => {
      const mockForm = {
        _id: MOCK_FORM_ID,
        form_fields: [
          {
            ...generateDefaultField(BasicField.Email),
            autoReplyOptions: AUTOREPLY_OPTIONS_1,
          },
          {
            ...generateDefaultField(BasicField.Email),
            autoReplyOptions: AUTOREPLY_OPTIONS_2,
          },
        ],
      } as unknown as IPopulatedForm
      MockMailService.sendAutoReplyEmails.mockResolvedValueOnce([
        {
          status: 'fulfilled',
          value: ok(true),
        },
        {
          status: 'fulfilled',
          value: ok(true),
        },
      ])

      const responses = [
        {
          ...generateNewSingleAnswerResponse(BasicField.Email, {
            _id: mockForm.form_fields![0]._id,
            answer: MOCK_EMAIL_1,
          }),
        },
        {
          ...generateNewSingleAnswerResponse(BasicField.Email, {
            _id: mockForm.form_fields![1]._id,
            answer: MOCK_EMAIL_2,
          }),
        },
      ]
      const recipientData = extractEmailConfirmationData(
        responses,
        mockForm.form_fields,
      )
      const result = await SubmissionService.sendEmailConfirmations({
        form: mockForm,
        recipientData,
        submission: MOCK_SUBMISSION,
        submissionAttachments: MOCK_ATTACHMENTS,
        pdfAttachment: undefined,
        isPaymentEnabled: false,
        responsesData: [],
      })

      const expectedAutoReplyData = [
        EXPECTED_AUTOREPLY_DATA_1,
        EXPECTED_AUTOREPLY_DATA_2,
      ]

      expect(MockMailService.sendAutoReplyEmails).toHaveBeenCalledWith({
        form: mockForm,
        submission: MOCK_SUBMISSION,
        submissionAttachments: MOCK_ATTACHMENTS,
        responsesData: [],
        autoReplyMailDatas: expectedAutoReplyData,
        pdfAttachment: undefined,
        isPaymentEnabled: false,
      })
      expect(result._unsafeUnwrap()).toBe(true)
    })

    it('should call mail service with pdfAttachment when a pdfAttachment is provided', async () => {
      const mockForm = {
        _id: MOCK_FORM_ID,
        form_fields: [
          {
            ...generateDefaultField(BasicField.Email),
            autoReplyOptions: AUTOREPLY_OPTIONS_1,
          },
          {
            ...generateDefaultField(BasicField.Email),
            autoReplyOptions: AUTOREPLY_OPTIONS_2,
          },
        ],
      } as unknown as IPopulatedForm
      MockMailService.sendAutoReplyEmails.mockResolvedValueOnce([
        {
          status: 'fulfilled',
          value: ok(true),
        },
        {
          status: 'fulfilled',
          value: ok(true),
        },
      ])

      const responses = [
        {
          ...generateNewSingleAnswerResponse(BasicField.Email, {
            _id: mockForm.form_fields![0]._id,
            answer: MOCK_EMAIL_1,
          }),
        },
        {
          ...generateNewSingleAnswerResponse(BasicField.Email, {
            _id: mockForm.form_fields![1]._id,
            answer: MOCK_EMAIL_2,
          }),
        },
      ]
      const recipientData = extractEmailConfirmationData(
        responses,
        mockForm.form_fields,
      )

      const MOCK_PDF_ATTACHMENT = {
        content: Buffer.from('mock pdf buffer'),
        filename: 'response.pdf',
      }
      const result = await SubmissionService.sendEmailConfirmations({
        form: mockForm,
        recipientData,
        submission: MOCK_SUBMISSION,
        submissionAttachments: undefined,
        responsesData: MOCK_AUTOREPLY_DATA,
        isPaymentEnabled: false,
        pdfAttachment: MOCK_PDF_ATTACHMENT,
      })

      const expectedAutoReplyData = [
        EXPECTED_AUTOREPLY_DATA_1,
        EXPECTED_AUTOREPLY_DATA_2,
      ]

      expect(MockMailService.sendAutoReplyEmails).toHaveBeenCalledWith({
        form: mockForm,
        submission: MOCK_SUBMISSION,
        submissionAttachments: undefined,
        pdfAttachment: MOCK_PDF_ATTACHMENT,
        isPaymentEnabled: false,
        responsesData: MOCK_AUTOREPLY_DATA,
        autoReplyMailDatas: expectedAutoReplyData,
      })
      expect(result._unsafeUnwrap()).toBe(true)
    })

    it('should call mail service with submissionAttachments undefined and pdfAttachment undefined when there are no submissionAttachments or pdfAttachment', async () => {
      const mockForm = {
        _id: MOCK_FORM_ID,
        form_fields: [
          {
            ...generateDefaultField(BasicField.Email),
            autoReplyOptions: AUTOREPLY_OPTIONS_1,
          },
          {
            ...generateDefaultField(BasicField.Email),
            autoReplyOptions: AUTOREPLY_OPTIONS_2,
          },
        ],
      } as unknown as IPopulatedForm
      MockMailService.sendAutoReplyEmails.mockResolvedValueOnce([
        {
          status: 'fulfilled',
          value: ok(true),
        },
        {
          status: 'fulfilled',
          value: ok(true),
        },
      ])

      const responses = [
        {
          ...generateNewSingleAnswerResponse(BasicField.Email, {
            _id: mockForm.form_fields![0]._id,
            answer: MOCK_EMAIL_1,
          }),
        },
        {
          ...generateNewSingleAnswerResponse(BasicField.Email, {
            _id: mockForm.form_fields![1]._id,
            answer: MOCK_EMAIL_2,
          }),
        },
      ]
      const recipientData = extractEmailConfirmationData(
        responses,
        mockForm.form_fields,
      )
      const result = await SubmissionService.sendEmailConfirmations({
        form: mockForm,
        recipientData,
        submission: MOCK_SUBMISSION,
        submissionAttachments: undefined,
        responsesData: MOCK_AUTOREPLY_DATA,
        isPaymentEnabled: false,
        pdfAttachment: undefined,
      })

      const expectedAutoReplyData = [
        EXPECTED_AUTOREPLY_DATA_1,
        EXPECTED_AUTOREPLY_DATA_2,
      ]

      expect(MockMailService.sendAutoReplyEmails).toHaveBeenCalledWith({
        form: mockForm,
        submission: MOCK_SUBMISSION,
        submissionAttachments: undefined,
        pdfAttachment: undefined,
        isPaymentEnabled: false,
        responsesData: MOCK_AUTOREPLY_DATA,
        autoReplyMailDatas: expectedAutoReplyData,
      })
      expect(result._unsafeUnwrap()).toBe(true)
    })

    it('should return SendEmailConfirmationError when mail service errors', async () => {
      const mockForm = {
        _id: MOCK_FORM_ID,
        form_fields: [
          {
            ...generateDefaultField(BasicField.Email),
            autoReplyOptions: AUTOREPLY_OPTIONS_1,
          },
          {
            ...generateDefaultField(BasicField.Email),
            autoReplyOptions: AUTOREPLY_OPTIONS_2,
          },
        ],
      } as unknown as IPopulatedForm
      MockMailService.sendAutoReplyEmails.mockImplementationOnce(() =>
        Promise.reject('rejected'),
      )

      const responses = [
        {
          ...generateNewSingleAnswerResponse(BasicField.Email, {
            _id: mockForm.form_fields![0]._id,
            answer: MOCK_EMAIL_1,
          }),
        },
        {
          ...generateNewSingleAnswerResponse(BasicField.Email, {
            _id: mockForm.form_fields![1]._id,
            answer: MOCK_EMAIL_2,
          }),
        },
      ]
      const recipientData = extractEmailConfirmationData(
        responses,
        mockForm.form_fields,
      )
      const result = await SubmissionService.sendEmailConfirmations({
        form: mockForm,
        recipientData,
        submission: MOCK_SUBMISSION,
        submissionAttachments: MOCK_ATTACHMENTS,
        responsesData: MOCK_AUTOREPLY_DATA,
        isPaymentEnabled: false,
        pdfAttachment: undefined,
      })

      const expectedAutoReplyData = [
        EXPECTED_AUTOREPLY_DATA_1,
        EXPECTED_AUTOREPLY_DATA_2,
      ]

      expect(MockMailService.sendAutoReplyEmails).toHaveBeenCalledWith({
        form: mockForm,
        submission: MOCK_SUBMISSION,
        submissionAttachments: MOCK_ATTACHMENTS,
        pdfAttachment: undefined,
        isPaymentEnabled: false,
        responsesData: MOCK_AUTOREPLY_DATA,
        autoReplyMailDatas: expectedAutoReplyData,
      })
      expect(result._unsafeUnwrapErr()).toEqual(
        new SendEmailConfirmationError(),
      )
    })

    it('should return SendEmailConfirmationError when any email confirmations fail', async () => {
      const mockForm = {
        _id: MOCK_FORM_ID,
        form_fields: [
          {
            ...generateDefaultField(BasicField.Email),
            autoReplyOptions: AUTOREPLY_OPTIONS_1,
          },
          {
            ...generateDefaultField(BasicField.Email),
            autoReplyOptions: AUTOREPLY_OPTIONS_2,
          },
        ],
      } as unknown as IPopulatedForm
      const mockReason = 'reason'
      MockMailService.sendAutoReplyEmails.mockResolvedValueOnce([
        {
          status: 'fulfilled',
          value: ok(true),
        },
        {
          status: 'rejected',
          reason: mockReason,
        },
      ])

      const responses = [
        {
          ...generateNewSingleAnswerResponse(BasicField.Email, {
            _id: mockForm.form_fields![0]._id,
            answer: MOCK_EMAIL_1,
          }),
        },
        {
          ...generateNewSingleAnswerResponse(BasicField.Email, {
            _id: mockForm.form_fields![1]._id,
            answer: MOCK_EMAIL_2,
          }),
        },
      ]
      const recipientData = extractEmailConfirmationData(
        responses,
        mockForm.form_fields,
      )
      const result = await SubmissionService.sendEmailConfirmations({
        form: mockForm,
        recipientData,
        submission: MOCK_SUBMISSION,
        submissionAttachments: MOCK_ATTACHMENTS,
        responsesData: MOCK_AUTOREPLY_DATA,
        isPaymentEnabled: false,
        pdfAttachment: undefined,
      })

      const expectedAutoReplyData = [
        EXPECTED_AUTOREPLY_DATA_1,
        EXPECTED_AUTOREPLY_DATA_2,
      ]

      expect(MockMailService.sendAutoReplyEmails).toHaveBeenCalledWith({
        form: mockForm,
        submission: MOCK_SUBMISSION,
        submissionAttachments: MOCK_ATTACHMENTS,
        responsesData: MOCK_AUTOREPLY_DATA,
        autoReplyMailDatas: expectedAutoReplyData,
        pdfAttachment: undefined,
        isPaymentEnabled: false,
      })
      expect(result._unsafeUnwrapErr()).toEqual(
        new SendEmailConfirmationError(),
      )
    })
  })

  describe('doesSubmissionIdExist', () => {
    const MOCK_SUBMISSION_ID = MOCK_SUBMISSION._id

    beforeEach(async () => {
      await dbHandler.clearCollection(Submission.collection.name)
    })
    afterEach(() => jest.clearAllMocks())

    it('should return true if submissionId already exists', async () => {
      await Submission.create({
        _id: MOCK_SUBMISSION_ID,
        submissionType: SubmissionType.Encrypt,
        form: MOCK_FORM_ID,
        encryptedContent: 'some random encrypted content',
        version: 1,
        responseHash: 'hash',
        responseSalt: 'salt',
      })

      const actualResult =
        await SubmissionService.doesSubmissionIdExist(MOCK_SUBMISSION_ID)

      expect(actualResult.isOk()).toEqual(true)
      expect(actualResult._unsafeUnwrap()).toEqual(true)
    })

    it('should return false if submissionId does not exist', async () => {
      await Submission.create({
        _id: MOCK_SUBMISSION_ID,
        submissionType: SubmissionType.Encrypt,
        form: MOCK_FORM_ID,
        encryptedContent: 'some random encrypted content',
        version: 1,
        responseHash: 'hash',
        responseSalt: 'salt',
      })

      const actualResult = await SubmissionService.doesSubmissionIdExist(
        new ObjectId().toHexString(),
      )

      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toBeInstanceOf(
        InvalidSubmissionIdError,
      )
    })

    it('should return DatabaseError when error occurs whilst querying database', async () => {
      const existSpy = jest.spyOn(Submission, 'exists')
      existSpy.mockImplementationOnce(
        () =>
          ({
            exec: () => Promise.reject(new Error('boom')),
          }) as unknown as mongoose.Query<any, any>,
      )

      const actualResult =
        await SubmissionService.doesSubmissionIdExist(MOCK_SUBMISSION_ID)

      expect(existSpy).toHaveBeenCalledWith({
        _id: MOCK_SUBMISSION_ID,
      })
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toBeInstanceOf(DatabaseError)
    })
  })

  describe('getSubmissionMetadata', () => {
    const MOCK_FORM_ID = new ObjectId().toHexString()

    it('should return metadata successfully', async () => {
      // Arrange
      const mockSubmissionId = new ObjectId().toHexString()
      const expectedMetadata: SubmissionMetadata = {
        number: 200,
        refNo: mockSubmissionId as SubmissionId,
        submissionTime: 'some submission time',
        payments: {
          paymentAmt: 0,
          email: '',
          payoutDate: null,
          transactionFee: null,
        },
      }
      const getMetaSpy = jest
        .spyOn(Submission, 'findEncryptedOrMultirespondentSingleMetadata')
        .mockResolvedValueOnce(expectedMetadata)
      // A storage mode form reverted from multirespondent mode retains its
      // multirespondent submissions, so the encrypt discriminator must not be
      // used.
      const encryptMetaSpy = jest.spyOn(EncryptSubmission, 'findSingleMetadata')

      // Act
      const actualResult = await SubmissionService.getSubmissionMetadata(
        FormResponseMode.Encrypt,
        MOCK_FORM_ID,
        mockSubmissionId,
      )

      // Assert
      expect(actualResult.isOk()).toEqual(true)
      expect(actualResult._unsafeUnwrap()).toEqual(expectedMetadata)
      expect(getMetaSpy).toHaveBeenCalledWith(MOCK_FORM_ID, mockSubmissionId)
      expect(encryptMetaSpy).not.toHaveBeenCalled()
    })

    it('should look up multirespondent form metadata across both submission types via the base model', async () => {
      // Arrange
      const mockSubmissionId = new ObjectId().toHexString()
      const expectedMetadata: SubmissionMetadata = {
        number: 1,
        refNo: mockSubmissionId as SubmissionId,
        submissionTime: 'some submission time',
        payments: null,
      }
      const mixedMetaSpy = jest
        .spyOn(Submission, 'findEncryptedOrMultirespondentSingleMetadata')
        .mockResolvedValueOnce(expectedMetadata)
      const mrfMetaSpy = jest.spyOn(
        MultirespondentSubmission,
        'findSingleMetadata',
      )

      // Act
      const actualResult = await SubmissionService.getSubmissionMetadata(
        FormResponseMode.Multirespondent,
        MOCK_FORM_ID,
        mockSubmissionId,
      )

      // Assert
      expect(actualResult.isOk()).toEqual(true)
      expect(actualResult._unsafeUnwrap()).toEqual(expectedMetadata)
      expect(mixedMetaSpy).toHaveBeenCalledWith(MOCK_FORM_ID, mockSubmissionId)
      expect(mrfMetaSpy).not.toHaveBeenCalled()
    })

    it('should return null when given submissionId is not valid', async () => {
      // Arrange
      const invalidSubmissionId = 'not an id at all'

      // Act
      const actualResult = await SubmissionService.getSubmissionMetadata(
        FormResponseMode.Encrypt,
        MOCK_FORM_ID,
        invalidSubmissionId,
      )

      // Assert
      expect(actualResult.isOk()).toEqual(true)
      expect(actualResult._unsafeUnwrap()).toEqual(null)
    })

    it('should return null when query returns null', async () => {
      // Arrange
      const mockSubmissionId = new ObjectId().toHexString()
      const getMetaSpy = jest
        .spyOn(Submission, 'findEncryptedOrMultirespondentSingleMetadata')
        .mockResolvedValueOnce(null)

      // Act
      const actualResult = await SubmissionService.getSubmissionMetadata(
        FormResponseMode.Encrypt,
        MOCK_FORM_ID,
        mockSubmissionId,
      )

      // Assert
      expect(actualResult.isOk()).toEqual(true)
      expect(actualResult._unsafeUnwrap()).toEqual(null)
      expect(getMetaSpy).toHaveBeenCalledWith(MOCK_FORM_ID, mockSubmissionId)
    })

    it('should return DatabaseError when database error occurs', async () => {
      // Arrange
      const mockSubmissionId = new ObjectId().toHexString()
      const mockErrorString = 'some database error message'
      const getMetaSpy = jest
        .spyOn(Submission, 'findEncryptedOrMultirespondentSingleMetadata')
        .mockRejectedValueOnce(new Error(mockErrorString))

      // Act
      const actualResult = await SubmissionService.getSubmissionMetadata(
        FormResponseMode.Encrypt,
        MOCK_FORM_ID,
        mockSubmissionId,
      )

      // Assert
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toEqual(
        new DatabaseError(formatErrorRecoveryMessage(mockErrorString)),
      )
      expect(getMetaSpy).toHaveBeenCalledWith(MOCK_FORM_ID, mockSubmissionId)
    })
  })

  describe('getSubmissionMetadataList', () => {
    const MOCK_FORM_ID = new ObjectId().toHexString()

    it('should return metadata list successfully without page param', async () => {
      // Arrange
      const expectedResult = {
        metadata: [
          {
            number: 200,
            refNo: new ObjectId().toHexString(),
            submissionTime: 'some submission time',
          },
        ] as SubmissionMetadata[],
        count: 1,
      }
      const getMetaSpy = jest
        .spyOn(Submission, 'findAllEncryptedOrMultirespondentMetadataByFormId')
        .mockResolvedValueOnce(expectedResult)
      // See getSubmissionMetadata: the encrypt discriminator would hide
      // multirespondent rows on a reverted storage mode form.
      const encryptMetaSpy = jest.spyOn(
        EncryptSubmission,
        'findAllMetadataByFormId',
      )

      // Act
      const actualResult = await SubmissionService.getSubmissionMetadataList(
        FormResponseMode.Encrypt,
        MOCK_FORM_ID,
      )

      // Assert
      expect(actualResult.isOk()).toEqual(true)
      expect(actualResult._unsafeUnwrap()).toEqual(expectedResult)
      expect(getMetaSpy).toHaveBeenCalledWith(MOCK_FORM_ID, {
        page: undefined,
      })
      expect(encryptMetaSpy).not.toHaveBeenCalled()
    })

    it('should list multirespondent form metadata across both submission types via the base model', async () => {
      // Arrange
      const expectedResult = {
        metadata: [
          {
            number: 2,
            refNo: new ObjectId().toHexString(),
            submissionTime: 'some submission time',
          },
        ] as SubmissionMetadata[],
        count: 2,
      }
      const mixedMetaSpy = jest
        .spyOn(Submission, 'findAllEncryptedOrMultirespondentMetadataByFormId')
        .mockResolvedValueOnce(expectedResult)
      const mrfMetaSpy = jest.spyOn(
        MultirespondentSubmission,
        'findAllMetadataByFormId',
      )

      // Act
      const actualResult = await SubmissionService.getSubmissionMetadataList(
        FormResponseMode.Multirespondent,
        MOCK_FORM_ID,
      )

      // Assert
      expect(actualResult.isOk()).toEqual(true)
      expect(actualResult._unsafeUnwrap()).toEqual(expectedResult)
      expect(mixedMetaSpy).toHaveBeenCalledWith(MOCK_FORM_ID, {
        page: undefined,
      })
      expect(mrfMetaSpy).not.toHaveBeenCalled()
    })

    it('should filter multirespondent form metadata by the date range', async () => {
      // Arrange
      const mixedMetaSpy = jest
        .spyOn(Submission, 'findAllEncryptedOrMultirespondentMetadataByFormId')
        .mockResolvedValueOnce({ metadata: [], count: 0 })
      const dateRange = { startDate: '2026-10-06', endDate: '2026-10-08' }

      // Act
      const actualResult = await SubmissionService.getSubmissionMetadataList(
        FormResponseMode.Multirespondent,
        MOCK_FORM_ID,
        1,
        10,
        dateRange,
      )

      // Assert
      expect(actualResult.isOk()).toEqual(true)
      expect(mixedMetaSpy).toHaveBeenCalledWith(MOCK_FORM_ID, {
        page: 1,
        pageSize: 10,
        ...dateRange,
      })
    })

    it('should return metadata list successfully with page param', async () => {
      // Arrange
      const mockPageNumber = 200
      const expectedResult = {
        metadata: [
          {
            number: 9,
            refNo: new ObjectId().toHexString(),
            submissionTime: 'another submission time',
          },
        ] as SubmissionMetadata[],
        count: 1,
      }
      const getMetaSpy = jest
        .spyOn(Submission, 'findAllEncryptedOrMultirespondentMetadataByFormId')
        .mockResolvedValueOnce(expectedResult)

      // Act
      const actualResult = await SubmissionService.getSubmissionMetadataList(
        FormResponseMode.Encrypt,
        MOCK_FORM_ID,
        mockPageNumber,
      )

      // Assert
      expect(actualResult.isOk()).toEqual(true)
      expect(actualResult._unsafeUnwrap()).toEqual(expectedResult)
      expect(getMetaSpy).toHaveBeenCalledWith(MOCK_FORM_ID, {
        page: mockPageNumber,
      })
    })

    it('should return DatabaseError when database error occurs', async () => {
      // Arrange
      const mockErrorString = 'some database error message'
      const getMetaSpy = jest
        .spyOn(Submission, 'findAllEncryptedOrMultirespondentMetadataByFormId')
        .mockRejectedValueOnce(new Error(mockErrorString))

      // Act
      const actualResult = await SubmissionService.getSubmissionMetadataList(
        FormResponseMode.Encrypt,
        MOCK_FORM_ID,
      )

      // Assert
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toEqual(
        new DatabaseError(formatErrorRecoveryMessage(mockErrorString)),
      )
      expect(getMetaSpy).toHaveBeenCalledWith(MOCK_FORM_ID, {
        page: undefined,
      })
    })
  })

  describe('getEncryptedSubmissionData', () => {
    it('should return submission data successfully', async () => {
      // Arrange
      const expected = {
        submissionType: SubmissionType.Encrypt,
        encryptedContent: 'mock encrypted content',
        verifiedContent: 'mock verified content',
        attachmentMetadata: new Map([
          ['key1', 'objectPath1'],
          ['key2', 'objectPath2'],
        ]),
        created: new Date(),
      } as StorageModeSubmissionData

      const getSubmissionSpy = jest
        .spyOn(Submission, 'findEncryptedOrMultirespondentSubmissionById')
        .mockResolvedValueOnce(expected)
      // See getSubmissionMetadata: the encrypt discriminator would hide
      // multirespondent rows on a reverted storage mode form.
      const encryptLookupSpy = jest.spyOn(
        EncryptSubmission,
        'findEncryptedSubmissionById',
      )
      const mockFormId = new ObjectId().toHexString()
      const mockSubmissionId = new ObjectId().toHexString()

      // Act
      const actualResult = await SubmissionService.getEncryptedSubmissionData(
        FormResponseMode.Encrypt,
        mockFormId,
        mockSubmissionId,
      )

      // Assert
      expect(actualResult.isOk()).toEqual(true)
      expect(actualResult._unsafeUnwrap()).toEqual(expected)
      expect(getSubmissionSpy).toHaveBeenCalledWith(
        mockFormId,
        mockSubmissionId,
      )
      expect(encryptLookupSpy).not.toHaveBeenCalled()
    })

    it('should return SubmissionNotFoundError when submissionId does not exist in the database', async () => {
      // Arrange
      // Return null submission.
      const getSubmissionSpy = jest
        .spyOn(Submission, 'findEncryptedOrMultirespondentSubmissionById')
        .mockResolvedValueOnce(null)
      const mockFormId = new ObjectId().toHexString()
      const mockSubmissionId = new ObjectId().toHexString()

      // Act
      const actualResult = await SubmissionService.getEncryptedSubmissionData(
        FormResponseMode.Encrypt,
        mockFormId,
        mockSubmissionId,
      )

      // Assert
      // Should be error.
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toEqual(
        new SubmissionNotFoundError(
          'Unable to find encrypted submission from database',
        ),
      )
      expect(getSubmissionSpy).toHaveBeenCalledWith(
        mockFormId,
        mockSubmissionId,
      )
    })

    it('should return DatabaseError when error occurs during query', async () => {
      // Arrange
      // Return error when querying for submission.
      const mockErrorString = 'some error'
      const getSubmissionSpy = jest
        .spyOn(Submission, 'findEncryptedOrMultirespondentSubmissionById')
        .mockRejectedValueOnce(new Error(mockErrorString))
      const mockFormId = new ObjectId().toHexString()
      const mockSubmissionId = new ObjectId().toHexString()

      // Act
      const actualResult = await SubmissionService.getEncryptedSubmissionData(
        FormResponseMode.Encrypt,
        mockFormId,
        mockSubmissionId,
      )

      // Assert
      // Should be error.
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toEqual(
        new DatabaseError(formatErrorRecoveryMessage(mockErrorString)),
      )
      expect(getSubmissionSpy).toHaveBeenCalledWith(
        mockFormId,
        mockSubmissionId,
      )
    })

    it('should look up multirespondent forms across both submission types via the base model', async () => {
      // Arrange
      // A mode-migrated multirespondent form can hold a pre-migration encrypt
      // submission; the multirespondent read path must still find it.
      const expected = {
        submissionType: SubmissionType.Encrypt,
        encryptedContent: 'mock encrypted content',
        verifiedContent: 'mock verified content',
        attachmentMetadata: new Map(),
        created: new Date(),
        version: 1,
      } as unknown as StorageModeSubmissionData

      const mixedLookupSpy = jest
        .spyOn(Submission, 'findEncryptedOrMultirespondentSubmissionById')
        .mockResolvedValueOnce(expected)
      const mrfLookupSpy = jest.spyOn(
        MultirespondentSubmission,
        'findEncryptedSubmissionById',
      )
      const mockFormId = new ObjectId().toHexString()
      const mockSubmissionId = new ObjectId().toHexString()

      // Act
      const actualResult = await SubmissionService.getEncryptedSubmissionData(
        FormResponseMode.Multirespondent,
        mockFormId,
        mockSubmissionId,
      )

      // Assert
      expect(actualResult.isOk()).toEqual(true)
      expect(actualResult._unsafeUnwrap()).toEqual(expected)
      expect(mixedLookupSpy).toHaveBeenCalledWith(mockFormId, mockSubmissionId)
      expect(mrfLookupSpy).not.toHaveBeenCalled()
    })

    it('should return SubmissionNotFoundError when the mixed-type lookup finds nothing', async () => {
      // Arrange
      jest
        .spyOn(Submission, 'findEncryptedOrMultirespondentSubmissionById')
        .mockResolvedValueOnce(null)
      const mockFormId = new ObjectId().toHexString()
      const mockSubmissionId = new ObjectId().toHexString()

      // Act
      const actualResult = await SubmissionService.getEncryptedSubmissionData(
        FormResponseMode.Multirespondent,
        mockFormId,
        mockSubmissionId,
      )

      // Assert
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toEqual(
        new SubmissionNotFoundError(
          'Unable to find encrypted submission from database',
        ),
      )
    })
  })

  describe('getSubmissionCursor', () => {
    it('should stream storage mode forms across both submission types via the base model', async () => {
      // Arrange
      // A storage mode form reverted from multirespondent mode retains its
      // multirespondent submissions; the encrypt discriminator cursor would
      // silently omit them from the download stream.
      const encryptCursorSpy = jest.spyOn(
        EncryptSubmission,
        'getSubmissionCursorByFormId',
      )
      const mockCursor = jest.fn() as unknown as ReturnType<
        typeof Submission.getEncryptedOrMultirespondentSubmissionCursorByFormId
      >
      const getSubmissionSpy = jest
        .spyOn(
          Submission,
          'getEncryptedOrMultirespondentSubmissionCursorByFormId',
        )
        .mockReturnValueOnce(mockCursor)
      const mockFormId = new ObjectId().toHexString()

      // Act
      const actualResult = SubmissionService.getSubmissionCursor(
        FormResponseMode.Encrypt,
        mockFormId,
      )

      // Assert
      expect(getSubmissionSpy).toHaveBeenCalledTimes(1)
      expect(getSubmissionSpy).toHaveBeenCalledWith(
        mockFormId,
        {},
        undefined,
        undefined,
      )
      expect(encryptCursorSpy).not.toHaveBeenCalled()
      expect(actualResult.isOk()).toEqual(true)
      expect(actualResult._unsafeUnwrap()).toEqual(mockCursor)
    })

    it('should stream multirespondent forms across both submission types via the base model', async () => {
      // Arrange
      // A mode-migrated multirespondent form can hold pre-migration encrypt
      // submissions; a single-discriminator cursor would silently omit them
      // from the download stream.
      const mockCursor = jest.fn() as unknown as ReturnType<
        typeof Submission.getEncryptedOrMultirespondentSubmissionCursorByFormId
      >
      const mixedCursorSpy = jest
        .spyOn(
          Submission,
          'getEncryptedOrMultirespondentSubmissionCursorByFormId',
        )
        .mockReturnValueOnce(mockCursor)
      const mrfCursorSpy = jest.spyOn(
        MultirespondentSubmission,
        'getSubmissionCursorByFormId',
      )
      const mockFormId = new ObjectId().toHexString()

      // Act
      const actualResult = SubmissionService.getSubmissionCursor(
        FormResponseMode.Multirespondent,
        mockFormId,
      )

      // Assert
      expect(mixedCursorSpy).toHaveBeenCalledTimes(1)
      expect(mixedCursorSpy).toHaveBeenCalledWith(
        mockFormId,
        {},
        undefined,
        undefined,
      )
      expect(mrfCursorSpy).not.toHaveBeenCalled()
      expect(actualResult.isOk()).toEqual(true)
      expect(actualResult._unsafeUnwrap()).toEqual(mockCursor)
    })

    it('should return cursor successfully when date range is provided', async () => {
      // Arrange
      const mockCursor = jest.fn() as unknown as ReturnType<
        typeof Submission.getEncryptedOrMultirespondentSubmissionCursorByFormId
      >
      const getSubmissionSpy = jest
        .spyOn(
          Submission,
          'getEncryptedOrMultirespondentSubmissionCursorByFormId',
        )
        .mockReturnValueOnce(mockCursor)
      const mockFormId = new ObjectId().toHexString()
      const mockDateRange = {
        startDate: '2020-01-01',
        endDate: '2020-10-10',
      }

      // Act
      const actualResult = SubmissionService.getSubmissionCursor(
        FormResponseMode.Encrypt,
        mockFormId,
        mockDateRange,
      )

      // Assert
      expect(getSubmissionSpy).toHaveBeenCalledTimes(1)
      expect(getSubmissionSpy).toHaveBeenCalledWith(
        mockFormId,
        mockDateRange,
        undefined,
        undefined,
      )
      expect(actualResult.isOk()).toEqual(true)
      expect(actualResult._unsafeUnwrap()).toEqual(mockCursor)
    })

    it('should return MalformedParametersError when start date is invalid', async () => {
      // Arrange
      const getSubmissionSpy = jest.spyOn(
        Submission,
        'getEncryptedOrMultirespondentSubmissionCursorByFormId',
      )

      const mockFormId = new ObjectId().toHexString()
      const invalidDateRange = {
        startDate: 'invalid',
        endDate: '2020-10-10',
      }

      // Act
      const actualResult = SubmissionService.getSubmissionCursor(
        FormResponseMode.Encrypt,
        mockFormId,
        invalidDateRange,
      )

      // Assert
      expect(getSubmissionSpy).not.toHaveBeenCalled()
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toEqual(
        new MalformedParametersError('Malformed date parameter'),
      )
    })

    it('should return MalformedParametersError when end date is invalid', async () => {
      // Arrange
      const getSubmissionSpy = jest.spyOn(
        Submission,
        'getEncryptedOrMultirespondentSubmissionCursorByFormId',
      )

      const mockFormId = new ObjectId().toHexString()
      const invalidDateRange = {
        startDate: '2019-12-12',
        endDate: 'not-a-date',
      }

      // Act
      const actualResult = SubmissionService.getSubmissionCursor(
        FormResponseMode.Encrypt,
        mockFormId,
        invalidDateRange,
      )

      // Assert
      expect(getSubmissionSpy).not.toHaveBeenCalled()
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toEqual(
        new MalformedParametersError('Malformed date parameter'),
      )
    })

    it('should return cursor successfully when isSortByLatest and limit are provided', () => {
      // Arrange
      // Multirespondent forms stream via the base-model mixed-type cursor.
      const mockCursor = jest.fn() as unknown as ReturnType<
        typeof Submission.getEncryptedOrMultirespondentSubmissionCursorByFormId
      >
      const getSubmissionSpy = jest
        .spyOn(
          Submission,
          'getEncryptedOrMultirespondentSubmissionCursorByFormId',
        )
        .mockReturnValueOnce(mockCursor)
      const mockFormId = new ObjectId().toHexString()
      const mockDateRange = {
        startDate: '2020-01-01',
        endDate: '2020-10-10',
      }
      const isSortByLatest = true
      const limit = 100

      // Act
      const actualResult = SubmissionService.getSubmissionCursor(
        FormResponseMode.Multirespondent,
        mockFormId,
        mockDateRange,
        isSortByLatest,
        limit,
      )

      // Assert
      expect(getSubmissionSpy).toHaveBeenCalledTimes(1)
      expect(getSubmissionSpy).toHaveBeenCalledWith(
        mockFormId,
        mockDateRange,
        isSortByLatest,
        limit,
      )
      expect(actualResult.isOk()).toEqual(true)
      expect(actualResult._unsafeUnwrap()).toEqual(mockCursor)
    })

    it('should return MalformedParametersError when limit is invalid ie, negative', () => {
      // Arrange
      const getSubmissionSpy = jest.spyOn(
        Submission,
        'getEncryptedOrMultirespondentSubmissionCursorByFormId',
      )
      const mockFormId = new ObjectId().toHexString()
      const mockDateRange = {
        startDate: '2020-01-01',
        endDate: '2020-10-10',
      }

      // Act
      const actualResult = SubmissionService.getSubmissionCursor(
        FormResponseMode.Encrypt,
        mockFormId,
        mockDateRange,
        true,
        -1,
      )

      // Assert
      expect(getSubmissionSpy).not.toHaveBeenCalled()
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toEqual(
        new MalformedParametersError('Invalid limit parameter'),
      )
    })

    it('should return MalformedParametersError when limit is not an integer eg, decimal', () => {
      // Arrange
      const getSubmissionSpy = jest.spyOn(
        MultirespondentSubmission,
        'getSubmissionCursorByFormId',
      )
      const mockFormId = new ObjectId().toHexString()
      const mockDateRange = {
        startDate: '2020-01-01',
        endDate: '2020-10-10',
      }

      // Act
      const actualResult = SubmissionService.getSubmissionCursor(
        FormResponseMode.Multirespondent,
        mockFormId,
        mockDateRange,
        true,
        1.5,
      )

      // Assert
      expect(getSubmissionSpy).not.toHaveBeenCalled()
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toEqual(
        new MalformedParametersError('Invalid limit parameter'),
      )
    })
  })

  describe('transformAttachmentMetaStream', () => {
    const MOCK_SUB_CURSOR_DATA_1: Partial<StorageModeSubmissionCursorData> = {
      attachmentMetadata: { mockId1: 'mock metadata 1' },
    }
    const MOCK_SUB_CURSOR_DATA_2: Partial<StorageModeSubmissionCursorData> = {
      attachmentMetadata: { mockId2: 'mock metadata 2' },
    }

    const EMPTY_METADATA = {
      attachmentMetadata: {},
    }

    beforeEach(() => jest.resetAllMocks())

    it('should successfully transform metadata to signed URL', async () => {
      // Arrange
      const mockFirstS3Url =
        'http://localhost:4566/local-attachment-bucket/path/to/attachment/1?AWSAccessKeyId=fakeKey&Expires=1605248842&Signature=some_signature'
      const mockSecondS3Url =
        'http://localhost:4566/local-attachment-bucket/path/to/attachment/2?AWSAccessKeyId=fakeKey2&Expires=1605248842&Signature=some_signature'
      const mockInput = new PassThrough()
      const expectedExpiry = 20

      const actualTransformedData: any[] = []

      const awsSpy = jest
        .spyOn(s3Operations, 'getSignedUrl')
        .mockResolvedValueOnce(mockFirstS3Url)
        .mockResolvedValueOnce(mockSecondS3Url)

      // Act
      // Build pipeline.
      mockInput
        .pipe(
          SubmissionService.transformAttachmentMetaStream({
            enabled: true,
            urlValidDuration: expectedExpiry,
          }),
        )
        .pipe(stringify())
        .on('data', (data) => {
          actualTransformedData.push(JSON.parse(data.toString()))
        })

      // Emit events.
      mockInput.emit('data', clone(MOCK_SUB_CURSOR_DATA_1))
      mockInput.emit('data', clone(MOCK_SUB_CURSOR_DATA_2))
      await flushPromises()

      // Assert
      // Data from end of pipe should have their attachment metadatas replaced
      // by s3 urls.
      expect(actualTransformedData).toEqual([
        {
          attachmentMetadata: {
            mockId1: mockFirstS3Url,
          },
        },
        {
          attachmentMetadata: {
            mockId2: mockSecondS3Url,
          },
        },
      ])
      // Check external service calls.
      expect(awsSpy).toHaveBeenNthCalledWith(
        1,
        {
          Bucket: aws.attachmentS3Bucket,
          Key: MOCK_SUB_CURSOR_DATA_1.attachmentMetadata!['mockId1'],
        },
        expectedExpiry,
      )
      expect(awsSpy).toHaveBeenNthCalledWith(
        2,
        {
          Bucket: aws.attachmentS3Bucket,
          Key: MOCK_SUB_CURSOR_DATA_2.attachmentMetadata!['mockId2'],
        },
        expectedExpiry,
      )
    })

    it('should return empty data.attachmentMetadata when disabled', async () => {
      // Arrange
      const mockInput = new PassThrough()
      const expectedExpiry = 400
      const actualTransformedData: any[] = []
      const awsSpy = jest.spyOn(s3Operations, 'getSignedUrl')

      // Act
      // Build pipeline.
      mockInput
        .pipe(
          SubmissionService.transformAttachmentMetaStream({
            // Disabled pipeline.
            enabled: false,
            urlValidDuration: expectedExpiry,
          }),
        )
        .pipe(stringify())
        .on('data', (data) => {
          actualTransformedData.push(JSON.parse(data.toString()))
        })

      // Emit events.
      mockInput.emit('data', clone(MOCK_SUB_CURSOR_DATA_1))

      // Assert
      expect(actualTransformedData).toEqual([EMPTY_METADATA])
      expect(awsSpy).not.toHaveBeenCalled()
    })

    it('should return empty data.attachmentMetadata when nothing to transform', async () => {
      // Arrange
      const mockInput = new PassThrough()
      const awsSpy = jest.spyOn(s3Operations, 'getSignedUrl')
      const expectedExpiry = 1

      const actualTransformedData: any[] = []

      // Act
      // Build pipeline.
      mockInput
        .pipe(
          SubmissionService.transformAttachmentMetaStream({
            enabled: true,
            urlValidDuration: expectedExpiry,
          }),
        )
        .pipe(stringify())
        .on('data', (data) => {
          actualTransformedData.push(JSON.parse(data.toString()))
        })

      // Emit events.
      mockInput.emit('data', EMPTY_METADATA)

      // Assert
      expect(actualTransformedData).toEqual([EMPTY_METADATA])
      expect(awsSpy).not.toHaveBeenCalled()
    })

    it('should return empty data.attachmentMetadata when original metadata is undefined', async () => {
      // Arrange
      const mockInput = new PassThrough()
      const expectedExpiry = 400
      const actualTransformedData: any[] = []
      const awsSpy = jest.spyOn(s3Operations, 'getSignedUrl')

      // Act
      // Build pipeline.
      mockInput
        .pipe(
          SubmissionService.transformAttachmentMetaStream({
            enabled: true,
            urlValidDuration: expectedExpiry,
          }),
        )
        .pipe(stringify())
        .on('data', (data) => {
          actualTransformedData.push(JSON.parse(data.toString()))
        })

      // Emit event with empty object.
      mockInput.emit('data', {})

      // Assert
      expect(actualTransformedData).toEqual([EMPTY_METADATA])
      expect(awsSpy).not.toHaveBeenCalled()
    })

    it('should return error when stream errors occurs', async () => {
      // Arrange
      const expectedError = new Error('streams are being crossed right now!!!!')
      const expectedExpiry = 1000
      // Mock AWS S3 error.
      const awsSpy = jest
        .spyOn(s3Operations, 'getSignedUrl')
        .mockRejectedValueOnce(expectedError)
      const mockInput = new PassThrough()

      // Act
      // Build (promisified) pipeline for testing.
      const streamPromise = new Promise((resolve, reject) => {
        mockInput
          .pipe(
            SubmissionService.transformAttachmentMetaStream({
              enabled: true,
              urlValidDuration: expectedExpiry,
            }),
          )
          .on('finish', resolve)
          .on('error', reject)
      })

      // Emit events.
      mockInput.emit('data', clone(MOCK_SUB_CURSOR_DATA_2))

      // Assert
      // Should reject since error is returned from callback.
      await expect(streamPromise).rejects.toEqual(expectedError)
      expect(awsSpy).toHaveBeenCalledWith(
        {
          Bucket: aws.attachmentS3Bucket,
          Key: MOCK_SUB_CURSOR_DATA_2.attachmentMetadata!['mockId2'],
        },
        expectedExpiry,
      )
    })
  })

  describe('addPaymentDataStream', () => {
    const MOCK_SUB_CURSOR_DATA_1: Partial<StorageModeSubmissionCursorData> = {
      encryptedContent: 'some encrypted content 1',
      paymentId: 'mockPaymentId1',
    }

    const MOCK_SUB_CURSOR_DATA_2: Partial<StorageModeSubmissionCursorData> = {
      encryptedContent: 'some encrypted content 2',
      paymentId: 'mockPaymentId2',
    }

    const MOCK_PAYMENT_1 = {
      _id: 'mockPaymentId1',
      paymentIntentId: 'pi_MOCK_PAYMENT_INTENT_ID_1',
      status: 'succeeded',
      email: 'form@tech.gov.sg',
      amount: 3141,

      completedPayment: {
        paymentDate: new Date(1680770362473),
        transactionFee: 600,
        receiptUrl: 'https://some.random.url.com',
      },

      payout: {
        payoutId: 'po_MOCK_PAYOUT_ID_1',
        payoutDate: new Date(1680870362473),
      },
    } as IPaymentSchema

    const MOCK_SUBMISSION_PAYMENT_DTO_1 = {
      id: 'mockPaymentId1',
      paymentIntentId: 'pi_MOCK_PAYMENT_INTENT_ID_1',
      email: 'form@tech.gov.sg',
      amount: 3141,
      status: 'succeeded',

      paymentDate: 'Thu, 6 Apr 2023, 04:39:22 PM',
      transactionFee: 600,
      receiptUrl: 'https://some.random.url.com',

      payoutId: 'po_MOCK_PAYOUT_ID_1',
      payoutDate: 'Fri, 7 Apr 2023',
    }

    const MOCK_PAYMENT_2 = {
      _id: 'mockPaymentId2',
      paymentIntentId: 'pi_MOCK_PAYMENT_INTENT_ID_2',
      status: 'succeeded',
      email: 'open@tech.gov.sg',
      amount: 12345,

      completedPayment: {
        paymentDate: new Date(1680771362473),
        transactionFee: 123,
        receiptUrl: 'https://some.random.url-2.com',
      },

      payout: {
        payoutId: 'po_MOCK_PAYOUT_ID_2',
        payoutDate: new Date(1680871362473),
      },
    } as IPaymentSchema

    const MOCK_SUBMISSION_PAYMENT_DTO_2 = {
      id: 'mockPaymentId2',
      paymentIntentId: 'pi_MOCK_PAYMENT_INTENT_ID_2',
      email: 'open@tech.gov.sg',
      amount: 12345,
      status: 'succeeded',

      paymentDate: 'Thu, 6 Apr 2023, 04:56:02 PM',
      transactionFee: 123,
      receiptUrl: 'https://some.random.url-2.com',

      payoutId: 'po_MOCK_PAYOUT_ID_2',
      payoutDate: 'Fri, 7 Apr 2023',
    }

    beforeEach(() => jest.resetAllMocks())

    it('should successfully transform payment id to submission payment DTO', async () => {
      // Arrange
      const mockInput = new PassThrough()

      const actualTransformedData: any[] = []

      const findSpy = jest
        .spyOn(PaymentsService, 'findPaymentById')
        .mockImplementationOnce(() => okAsync(MOCK_PAYMENT_1 as IPaymentSchema))
        .mockImplementationOnce(() => okAsync(MOCK_PAYMENT_2 as IPaymentSchema))

      // Act
      // Build (promisified) pipeline for testing.
      const streamPromise = new Promise((resolve) => {
        mockInput
          .pipe(SubmissionService.addPaymentDataStream())
          .on('data', (data) => actualTransformedData.push(data))
          .on('end', resolve)
      })

      // Emit events.
      mockInput.emit('data', clone(MOCK_SUB_CURSOR_DATA_1))
      mockInput.emit('data', clone(MOCK_SUB_CURSOR_DATA_2))
      mockInput.end()
      await streamPromise

      // Assert
      // Data from end of pipe should have their paymentIds replaced by
      // submission payment objects.
      expect(actualTransformedData).toEqual([
        {
          ...omit(MOCK_SUB_CURSOR_DATA_1, 'paymentId'),
          payment: MOCK_SUBMISSION_PAYMENT_DTO_1,
        },
        {
          ...omit(MOCK_SUB_CURSOR_DATA_2, 'paymentId'),
          payment: MOCK_SUBMISSION_PAYMENT_DTO_2,
        },
      ])
      // Check external service calls.
      expect(findSpy).toHaveBeenNthCalledWith(
        1,
        MOCK_SUB_CURSOR_DATA_1.paymentId,
      )
      expect(findSpy).toHaveBeenNthCalledWith(
        2,
        MOCK_SUB_CURSOR_DATA_2.paymentId,
      )
    })

    it('should return empty payment when no payment id is present', async () => {
      // Arrange
      const mockInput = new PassThrough()
      const findSpy = jest.spyOn(PaymentsService, 'findPaymentById')

      const actualTransformedData: any[] = []

      // Act
      // Build pipeline.
      mockInput
        .pipe(SubmissionService.addPaymentDataStream())
        .pipe(stringify())
        .on('data', (data) => {
          actualTransformedData.push(JSON.parse(data.toString()))
        })

      // Emit events.
      mockInput.emit('data', {})

      // Assert
      expect(actualTransformedData).toEqual([{}])
      expect(findSpy).not.toHaveBeenCalled()
    })

    it('should return original object without payment id when stream errors occurs', async () => {
      // Arrange
      const expectedError = new Error('streams are being crossed right now!!!!')
      // Mock database error.
      const findSpy = jest
        .spyOn(PaymentsService, 'findPaymentById')
        .mockImplementationOnce(() => errAsync(expectedError))
      const mockInput = new PassThrough()

      const actualTransformedData: any[] = []

      // Act
      // Build (promisified) pipeline for testing.
      const streamPromise = new Promise((resolve) => {
        mockInput
          .pipe(SubmissionService.addPaymentDataStream())
          .on('data', (data) => actualTransformedData.push(data))
          .on('end', resolve)
      })

      // Emit events.
      mockInput.emit('data', clone(MOCK_SUB_CURSOR_DATA_1))
      mockInput.end()
      await streamPromise

      // Assert
      // Data from end of pipe should have their paymentIds replaced by
      // submission payment objects.
      expect(actualTransformedData).toEqual([
        omit(MOCK_SUB_CURSOR_DATA_1, 'paymentId'),
      ])
      // Check external service calls.
      expect(findSpy).toHaveBeenNthCalledWith(
        1,
        MOCK_SUB_CURSOR_DATA_1.paymentId,
      )
    })
  })

  describe('addMrfMetadata', () => {
    it('should return original object without mrf metadata when submission is not multirespondent submission type', () => {
      // Arrange
      const mockInput = new PassThrough()
      const actualTransformedData: any[] = []

      // Act
      // Build pipeline for testing
      mockInput.pipe(SubmissionService.addMrfMetadata()).on('data', (data) => {
        actualTransformedData.push(data)
      })

      // Emit events
      const mockData = {
        submissionType: SubmissionType.Encrypt,
        formId: 'mockFormId',
        submissionId: 'mockSubmissionId',
      }
      mockInput.emit('data', mockData)
      mockInput.end()

      // Assert
      expect(actualTransformedData).toEqual([mockData])
    })

    it('should add mrf metadata when submission is multirespondent type', () => {
      // Arrange
      const WORKFLOW_STEP_1: FormWorkflowStepDto = {
        _id: 'step_1_id',
        workflow_type: WorkflowType.Static,
        emails: ['example@example.com'],
        edit: [],
      }
      const WORKFLOW_STEP_2: FormWorkflowStepDto = {
        _id: 'step_2_id',
        workflow_type: WorkflowType.Static,
        emails: ['example@example.com'],
        edit: [],
      }

      const mockInput = new PassThrough()
      const actualTransformedData: any[] = []

      // Act
      // Build pipeline for testing
      mockInput.pipe(SubmissionService.addMrfMetadata()).on('data', (data) => {
        actualTransformedData.push(data)
      })

      // Emit events
      const mockData = {
        submissionType: SubmissionType.Multirespondent,
        formId: 'mockFormId',
        submissionId: 'mockSubmissionId',
        workflow: [WORKFLOW_STEP_1, WORKFLOW_STEP_2],
        workflowStep: 0,
        submittedSteps: [
          {
            isApproval: false,
            submittedAt: '2024-01-01T00:00:00.000Z',
          } as SubmittedNonApprovalStep,
        ],
      }
      mockInput.emit('data', mockData)
      mockInput.end()

      // Assert
      expect(actualTransformedData).toEqual([
        {
          submissionType: SubmissionType.Multirespondent,
          formId: 'mockFormId',
          submissionId: 'mockSubmissionId',
          mrfMeta: buildMrfMetadata({
            workflow: mockData.workflow,
            workflowStep: mockData.workflowStep,
            submittedSteps: mockData.submittedSteps,
          }),
        },
      ])
    })
  })

  describe('getSubmissionPaymentDto', () => {
    const MOCK_PAYMENT_ID = 'mockPaymentId'

    it('should return submission payment data successfully', async () => {
      // Arrange
      const payment = {
        _id: MOCK_PAYMENT_ID,
        paymentIntentId: 'pi_MOCK_PAYMENT_INTENT_ID',
        status: 'succeeded',
        email: 'form@tech.gov.sg',
        amount: 3141,

        completedPayment: {
          paymentDate: new Date(1680766919),
          transactionFee: 600,
          receiptUrl: 'https://some.random.url.com',
        },

        payout: {
          payoutId: 'po_MOCK_PAYOUT_ID',
          payoutDate: new Date(1681766919),
        },
      } as IPaymentSchema

      const expected = {
        id: MOCK_PAYMENT_ID,
        paymentIntentId: 'pi_MOCK_PAYMENT_INTENT_ID',
        email: 'form@tech.gov.sg',
        amount: 3141,
        status: 'succeeded',

        paymentDate: 'Tue, 20 Jan 1970, 06:22:46 PM',
        transactionFee: 600,
        receiptUrl: 'https://some.random.url.com',

        payoutId: 'po_MOCK_PAYOUT_ID',
        payoutDate: 'Tue, 20 Jan 1970',
      }

      const findSpy = jest
        .spyOn(PaymentsService, 'findPaymentById')
        .mockImplementationOnce(() => okAsync(payment))

      // Act
      const actualResult =
        await SubmissionService.getSubmissionPaymentDto(MOCK_PAYMENT_ID)

      // Assert
      expect(actualResult.isOk()).toEqual(true)
      expect(actualResult._unsafeUnwrap()).toEqual(expected)
      expect(findSpy).toHaveBeenCalledWith(MOCK_PAYMENT_ID)
    })

    it('should return PaymentNotFoundError when payment does not exist in the database', async () => {
      // Arrange
      const findSpy = jest
        .spyOn(PaymentsService, 'findPaymentById')
        .mockImplementationOnce(() => errAsync(new PaymentNotFoundError()))

      // Act
      const actualResult =
        await SubmissionService.getSubmissionPaymentDto(MOCK_PAYMENT_ID)

      // Assert
      // Should be error.
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toEqual(
        new PaymentNotFoundError(),
      )
      expect(findSpy).toHaveBeenCalledWith(MOCK_PAYMENT_ID)
    })
  })

  describe('copyPendingSubmissionToSubmissions', () => {
    const MOCK_PENDING_SUBMISSION_ID = MOCK_SUBMISSION._id

    const MOCK_PENDING_SUBMISSION = {
      _id: MOCK_PENDING_SUBMISSION_ID,
      submissionType: SubmissionType.Encrypt,
      form: MOCK_FORM_ID,
      encryptedContent: 'some random encrypted content',
      version: 1,
      responseHash: 'hash',
      responseSalt: 'salt',
    }

    beforeEach(async () => {
      await dbHandler.clearCollection(PendingSubmission.collection.name)
      await dbHandler.clearCollection(Submission.collection.name)
    })
    afterEach(() => jest.clearAllMocks())

    it('should return a submission document with the same ObjectID if copying from pending submissions to submissions was successful', async () => {
      // Arrange
      const pendingSubmission = await PendingSubmission.create(
        MOCK_PENDING_SUBMISSION,
      )

      // Act
      const session = await mongoose.startSession()
      const result = await SubmissionService.copyPendingSubmissionToSubmissions(
        MOCK_PENDING_SUBMISSION_ID,
        session,
      )
      void session.endSession()

      //Assert
      expect(result.isOk()).toEqual(true)

      const submission = result._unsafeUnwrap()
      Object.keys(pendingSubmission).forEach((key) => {
        if (['created', 'lastModified'].includes(key)) return
        expect(submission.get(key)).toEqual(pendingSubmission.get(key))
      })
    })

    it('should return a submission document with a different ObjectID if an ObjectID collision occurs while copying the pending submission to the submissions collection', async () => {
      // Arrange
      const pendingSubmission = await PendingSubmission.create(
        MOCK_PENDING_SUBMISSION,
      )
      await Submission.create(MOCK_PENDING_SUBMISSION)

      // Act
      const session = await mongoose.startSession()
      const result = await SubmissionService.copyPendingSubmissionToSubmissions(
        MOCK_PENDING_SUBMISSION_ID,
        session,
      )
      void session.endSession()

      // Assert
      expect(result.isOk()).toEqual(true)

      const submission = result._unsafeUnwrap()
      // Explicitly check the '_id' field to be different
      expect(submission.get('_id')).not.toEqual(pendingSubmission._id)
      Object.keys(pendingSubmission).forEach((key) => {
        if (['_id', 'created', 'lastModified'].includes(key)) return
        expect(submission.get(key)).toEqual(pendingSubmission.get(key))
      })
    })

    it('should return PendingSubmissionNotFoundError if pendingSubmissionId does not exist', async () => {
      // Act
      const session = await mongoose.startSession()
      const result = await SubmissionService.copyPendingSubmissionToSubmissions(
        new ObjectId().toHexString(),
        session,
      )
      void session.endSession()

      // Assert
      expect(result.isErr()).toEqual(true)
      expect(result._unsafeUnwrapErr()).toBeInstanceOf(
        PendingSubmissionNotFoundError,
      )
    })

    it('should return DatabaseError when error occurs whilst querying database', async () => {
      // Arrange
      const findSpy = jest.spyOn(PendingSubmission, 'findById')
      findSpy.mockImplementationOnce(
        () =>
          ({
            session: () => Promise.reject(new Error('boom')),
          }) as unknown as mongoose.Query<any, any>,
      )

      // Act
      const session = await mongoose.startSession()
      const result = await SubmissionService.copyPendingSubmissionToSubmissions(
        MOCK_PENDING_SUBMISSION_ID,
        session,
      )
      void session.endSession()

      // Assert
      expect(findSpy).toHaveBeenCalledWith(
        MOCK_PENDING_SUBMISSION_ID,
        null,
        expect.anything(),
      )
      expect(result.isErr()).toEqual(true)
      expect(result._unsafeUnwrapErr()).toBeInstanceOf(DatabaseError)
    })
  })

  describe('uploadAttachments', () => {
    const MOCK_FORM_ID = new ObjectId().toHexString()
    const MOCK_ATTACHMENTS = {
      fieldOne: { encryptedFile: { binary: 'one' } },
      fieldTwo: { encryptedFile: { binary: 'two' } },
    }

    afterEach(() => jest.restoreAllMocks())

    const upload = async (
      target?: SubmissionService.AttachmentUploadTarget,
    ) => {
      const putSpy = jest
        .spyOn(s3Operations, 'putObject')
        .mockResolvedValue({} as never)
      const result = await SubmissionService.uploadAttachments(
        MOCK_FORM_ID,
        MOCK_ATTACHMENTS,
        target,
      )
      return {
        metadata: Object.fromEntries(result._unsafeUnwrap()),
        puts: putSpy.mock.calls.map(([{ Bucket, Key, Body }]) => ({
          Bucket,
          Key,
          Body: String(Body),
        })),
      }
    }

    it.each([
      [
        'the attachment bucket with no key prefix by default',
        undefined,
        aws.attachmentS3Bucket,
        '',
      ],
      [
        'the given bucket under the given key prefix',
        { bucket: 'given-bucket', keyPrefix: 'webhook-v1/' },
        'given-bucket',
        'webhook-v1/',
      ],
    ])(
      'should upload each attachment keyed by form id to %s',
      async (_case, target, expectedBucket, expectedKeyStart) => {
        const { metadata, puts } = await upload(target)

        const key = expect.stringMatching(
          new RegExp(
            `^${expectedKeyStart}${MOCK_FORM_ID}/[0-9a-f]{40}/[0-9a-f]{64}$`,
          ),
        )
        expect(metadata).toEqual({ fieldOne: key, fieldTwo: key })
        expect(puts).toEqual([
          {
            Bucket: expectedBucket,
            Key: metadata.fieldOne,
            Body: JSON.stringify(MOCK_ATTACHMENTS.fieldOne),
          },
          {
            Bucket: expectedBucket,
            Key: metadata.fieldTwo,
            Body: JSON.stringify(MOCK_ATTACHMENTS.fieldTwo),
          },
        ])
      },
    )
  })

  describe('validateAttachments', () => {
    it('should reject email mode submissions when attachments are more than 7MB', async () => {
      const processedResponse1 = generateNewAttachmentResponse({
        content: Buffer.alloc(3000001),
      })
      const processedResponse2 = generateNewAttachmentResponse({
        content: Buffer.alloc(4000000),
      })

      // Omit attributes only present in processed fields
      const response1 = omit(processedResponse1, [
        'isVisible',
        'isUserVerified',
      ])
      const response2 = omit(processedResponse2, [
        'isVisible',
        'isUserVerified',
      ])

      const result = await SubmissionService.validateAttachments(
        [response1, response2],
        FormResponseMode.Email,
      )
      expect(result._unsafeUnwrapErr()).toEqual(new AttachmentTooLargeError())
    })

    it('should accept storage mode submissions when attachments are more than 7MB', async () => {
      const processedResponse1 = generateNewAttachmentResponse({
        content: Buffer.alloc(7000001),
        filename: 'moreThan7MB.jpg',
      })

      // Omit attributes only present in processed fields
      const response1 = omit(processedResponse1, [
        'isVisible',
        'isUserVerified',
      ])

      const result = await SubmissionService.validateAttachments(
        [response1],
        FormResponseMode.Encrypt,
      )
      expect(result._unsafeUnwrap()).toBeTrue()
    })

    it('should reject storage mode submissions when attachments are more than 20MB', async () => {
      const processedResponse1 = generateNewAttachmentResponse({
        content: Buffer.alloc(10000001),
      })
      const processedResponse2 = generateNewAttachmentResponse({
        content: Buffer.alloc(10000000),
      })

      // Omit attributes only present in processed fields
      const response1 = omit(processedResponse1, [
        'isVisible',
        'isUserVerified',
      ])
      const response2 = omit(processedResponse2, [
        'isVisible',
        'isUserVerified',
      ])

      const result = await SubmissionService.validateAttachments(
        [response1, response2],
        FormResponseMode.Encrypt,
      )
      expect(result._unsafeUnwrapErr()).toEqual(new AttachmentTooLargeError())
    })

    it('should reject submissions when file types are invalid', async () => {
      const processedResponse1 = generateNewAttachmentResponse({
        content: readFileSync(path.join(RESOURCES, 'invalid.py')),
        filename: 'invalid.py',
      })

      // Omit attributes only present in processed fields
      const response1 = omit(processedResponse1, [
        'isVisible',
        'isUserVerified',
      ])

      const result = await SubmissionService.validateAttachments(
        [response1],
        FormResponseMode.Email,
      )
      expect(result._unsafeUnwrapErr()).toEqual(new InvalidFileExtensionError())
    })

    it('should reject submissions when attachment responses are invalid', async () => {
      // Special case where we found instances where the filename was not a string
      // See https://www.notion.so/opengov/TypeError-Cannot-read-properties-of-undefined-reading-split-in-file-validation-js-6f4dcc17e6fc48319d8f7f0f997685c2?pvs=4
      // We can remove this test case when the issue is found and fixed
      const processedResponse1 = generateNewAttachmentResponse({
        content: readFileSync(path.join(RESOURCES, 'invalid.py')),
        filename: 'mock.jpg',
      })

      processedResponse1.filename = null as unknown as string

      // Omit attributes only present in processed fields
      const response1 = omit(processedResponse1, [
        'isVisible',
        'isUserVerified',
      ])

      const result = await SubmissionService.validateAttachments(
        [response1],
        FormResponseMode.Email,
      )
      expect(result._unsafeUnwrapErr()).toEqual(new InvalidFileExtensionError())
    })

    it('should reject submissions when there are invalid file types in zip', async () => {
      const processedResponse1 = generateNewAttachmentResponse({
        content: readFileSync(path.join(RESOURCES, 'nestedInvalid.zip')),
        filename: 'nestedInvalid.zip',
      })

      // Omit attributes only present in processed fields
      const response1 = omit(processedResponse1, [
        'isVisible',
        'isUserVerified',
      ])

      const result = await SubmissionService.validateAttachments(
        [response1],
        FormResponseMode.Email,
      )
      expect(result._unsafeUnwrapErr()).toEqual(new InvalidFileExtensionError())
    })

    it('should accept submissions when file types are valid', async () => {
      const processedResponse1 = generateNewAttachmentResponse({
        content: readFileSync(path.join(RESOURCES, 'govtech.jpg')),
        filename: 'govtech.jpg',
      })

      // Omit attributes only present in processed fields
      const response1 = omit(processedResponse1, [
        'isVisible',
        'isUserVerified',
      ])

      const result = await SubmissionService.validateAttachments(
        [response1],
        FormResponseMode.Email,
      )
      expect(result._unsafeUnwrap()).toEqual(true)
    })

    it('should accept submissions when file types in zip are valid', async () => {
      const processedResponse1 = generateNewAttachmentResponse({
        content: readFileSync(path.join(RESOURCES, 'nestedValid.zip')),
        filename: 'nestedValid.zip',
      })

      // Omit attributes only present in processed fields
      const response1 = omit(processedResponse1, [
        'isVisible',
        'isUserVerified',
      ])

      const result = await SubmissionService.validateAttachments(
        [response1],
        FormResponseMode.Email,
      )
      expect(result._unsafeUnwrap()).toEqual(true)
    })

    const halfBomb = async () =>
      new JSZip()
        .file(
          'zeros.zip',
          await new JSZip()
            .file('zeros.dat', Buffer.alloc(MAX_ZIP_UNZIPPED_BYTES * 0.6), {
              compression: 'STORE',
            })
            .generateAsync({ type: 'nodebuffer' }),
          { compression: 'DEFLATE' },
        )
        .generateAsync({ type: 'nodebuffer' })

    it('should reject submissions whose zips together unzip past the request limit', async () => {
      const content = await halfBomb()
      const responses = [
        generateNewAttachmentResponse({ content, filename: 'a.zip' }),
        generateNewAttachmentResponse({ content, filename: 'b.zip' }),
      ].map((response) => omit(response, ['isVisible', 'isUserVerified']))

      const result = await SubmissionService.validateAttachments(
        responses,
        FormResponseMode.Encrypt,
      )
      expect(result._unsafeUnwrapErr()).toEqual(new InvalidFileExtensionError())
    }, 30_000)

    it('should count a zip once when responses repeat its field id', async () => {
      const content = await halfBomb()
      const response = omit(
        generateNewAttachmentResponse({ content, filename: 'a.zip' }),
        ['isVisible', 'isUserVerified'],
      )

      const result = await SubmissionService.validateAttachments(
        [response, clone(response), clone(response)],
        FormResponseMode.Encrypt,
      )
      expect(result._unsafeUnwrap()).toEqual(true)
    }, 30_000)
  })

  describe('transformAttachmentMetasToSignedUrls', () => {
    const MOCK_METADATA = new Map([
      ['key1', 'objectPath1'],
      ['key2', 'objectPath2'],
    ])

    it('should return map with transformed signed urls', async () => {
      // Arrange
      // Mock promise implementation.
      jest
        .spyOn(s3Operations, 'getSignedUrl')
        .mockImplementation((params, expiresIn) => {
          return Promise.resolve(
            `https://some-fake-url/${params.Key}/${expiresIn}`,
          )
        })

      // Act
      const actualResult = await transformAttachmentMetasToSignedUrls(
        MOCK_METADATA,
        200,
      )

      // Assert
      expect(actualResult.isOk()).toEqual(true)
      // Should return signed urls mapped to original key.
      expect(actualResult._unsafeUnwrap()).toEqual({
        key1: 'https://some-fake-url/objectPath1/200',
        key2: 'https://some-fake-url/objectPath2/200',
      })
    })

    it('should return empty object when given attachmentMetadata is undefined', async () => {
      // Arrange
      // Mock promise implementation.
      const awsSpy = jest.spyOn(s3Operations, 'getSignedUrl')

      // Act
      const actualResult = await transformAttachmentMetasToSignedUrls(
        undefined,
        200,
      )

      // Assert
      expect(actualResult.isOk()).toEqual(true)
      // Should return empty object.
      expect(actualResult._unsafeUnwrap()).toEqual({})
      expect(awsSpy).not.toHaveBeenCalled()
    })

    it('should return empty object when given attachmentMetadata is empty map', async () => {
      // Arrange
      // Mock promise implementation.
      const awsSpy = jest.spyOn(s3Operations, 'getSignedUrl')

      // Act
      const actualResult = await transformAttachmentMetasToSignedUrls(
        new Map(),
        200,
      )

      // Assert
      expect(actualResult.isOk()).toEqual(true)
      // Should return empty object.
      expect(actualResult._unsafeUnwrap()).toEqual({})
      expect(awsSpy).not.toHaveBeenCalled()
    })

    it('should return CreatePresignedPostError when error occurs during the signed url creation process', async () => {
      // Arrange
      jest
        .spyOn(s3Operations, 'getSignedUrl')
        .mockResolvedValueOnce('this passed')
        .mockRejectedValueOnce(new Error('now this fails'))

      // Act
      const actualResult = await transformAttachmentMetasToSignedUrls(
        MOCK_METADATA,
        1000,
      )

      // Assert
      expect(actualResult.isErr()).toEqual(true)
      // Should reject even if there are some passing promises.
      expect(actualResult._unsafeUnwrapErr()).toEqual(
        new CreatePresignedPostError('Failed to create attachment URL'),
      )
    })
  })

  describe('getQuarantinePresignedPostData', () => {
    const fieldId1 = new mongoose.Types.ObjectId().toHexString()
    const fieldId2 = new mongoose.Types.ObjectId().toHexString()
    const multiFieldId = new mongoose.Types.ObjectId().toHexString()
    const MOCK_FORM = {
      form_fields: [
        generateDefaultField(BasicField.Attachment, { _id: fieldId1 }),
        generateDefaultField(BasicField.Attachment, { _id: fieldId2 }),
        generateDefaultField(BasicField.Attachment, {
          _id: multiFieldId,
          allowMultiple: true,
        }),
        generateDefaultField(BasicField.ShortText),
      ],
    }
    const MOCK_ATTACHMENT_SIZES = [
      { id: fieldId1, size: 1 },
      { id: fieldId2, size: 2 },
    ]

    const REGEX_UUID =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    const uuid1 = expect.stringMatching(REGEX_UUID)
    const uuid2 = expect.stringMatching(REGEX_UUID)

    afterEach(() => jest.restoreAllMocks())

    it('should return presigned post data', async () => {
      // Arrange
      const expectedPresignedPostDataGuardDuty = {
        url: `${aws.endPoint}/${aws.guarddutyQuarantineS3Bucket}`,
        fields: {
          key: 'mock-key',
          bucket: aws.guarddutyQuarantineS3Bucket,
        },
      }
      const awsSpy = jest
        .spyOn(s3Operations, 'createPresignedPost')
        .mockResolvedValue(expectedPresignedPostDataGuardDuty)

      // Act
      const actualResult = await getQuarantinePresignedPostData(
        MOCK_FORM,
        MOCK_ATTACHMENT_SIZES,
      )

      // Assert
      expect(actualResult.isOk()).toEqual(true)
      expect(awsSpy).toHaveBeenCalledTimes(2)
      expect(awsSpy.mock.calls).toEqual([
        [
          {
            Bucket: aws.guarddutyQuarantineS3Bucket,
            Key: uuid1,
            Expires: 1 * 60, // expires in 1 minutes
            Conditions: [['content-length-range', 1, 1]],
            Fields: {},
          },
        ],
        [
          {
            Bucket: aws.guarddutyQuarantineS3Bucket,
            Key: uuid2,
            Expires: 1 * 60, // expires in 1 minutes
            Conditions: [['content-length-range', 1, 2]],
            Fields: {},
          },
        ],
      ])
      const actualResultValue = actualResult._unsafeUnwrap()
      expect(actualResultValue).toEqual([
        {
          id: fieldId1,
          presignedPostData: expectedPresignedPostDataGuardDuty,
        },
        {
          id: fieldId2,
          presignedPostData: expectedPresignedPostDataGuardDuty,
        },
      ])
    })

    it('should return presigned post data for indexed ids of a multi-attachment field', async () => {
      // Arrange
      const awsSpy = jest
        .spyOn(s3Operations, 'createPresignedPost')
        .mockResolvedValue({ url: 'url', fields: {} })

      // Act
      const actualResult = await getQuarantinePresignedPostData(MOCK_FORM, [
        { id: `${multiFieldId}:0`, size: 1 },
        { id: `${multiFieldId}:1`, size: 1 },
      ])

      // Assert
      expect(actualResult.isOk()).toEqual(true)
      expect(awsSpy).toHaveBeenCalledTimes(2)
    })

    it('should return CreatePresignedPostError when s3Operations.createPresignedPost rejects', async () => {
      // Arrange
      const awsSpy = jest
        .spyOn(s3Operations, 'createPresignedPost')
        .mockRejectedValue(new Error('some error'))

      // Act
      const actualResult = await getQuarantinePresignedPostData(
        MOCK_FORM,
        MOCK_ATTACHMENT_SIZES,
      )

      // Assert
      expect(actualResult.isErr()).toEqual(true)
      expect(awsSpy).toHaveBeenCalled()
      expect(actualResult._unsafeUnwrapErr()).toEqual(
        new CreatePresignedPostError(),
      )
      expect(awsSpy).toHaveBeenCalledWith({
        Bucket: aws.guarddutyQuarantineS3Bucket,
        Key: expect.stringMatching(REGEX_UUID),
        Expires: 1 * 60, // expires in 1 minutes
        Conditions: [['content-length-range', 1, 1]],
        Fields: {},
      })
    })

    it.each([
      ['not valid mongodb object ids', 'test_file_1'],
      [
        'not attachment fields of the form',
        new mongoose.Types.ObjectId().toHexString(),
      ],
      ['indexed but the field is not multi-attachment', `${fieldId1}:0`],
      [
        'kept file ids rather than uploads',
        `${multiFieldId}:${new mongoose.Types.ObjectId().toHexString()}`,
      ],
    ])('should return InvalidFieldIdError when ids are %s', async (_, id) => {
      // Arrange
      const awsSpy = jest.spyOn(s3Operations, 'createPresignedPost')

      // Act
      const actualResult = await getQuarantinePresignedPostData(MOCK_FORM, [
        { id: fieldId1, size: 1 },
        { id, size: 1 },
      ])

      // Assert
      expect(actualResult.isErr()).toEqual(true)
      expect(awsSpy).not.toHaveBeenCalled()
      expect(actualResult._unsafeUnwrapErr()).toEqual(new InvalidFieldIdError())
    })

    it('should return AttachmentSizeLimitExceededError when total attachment size has exceeded 20MB', async () => {
      // Arrange
      const awsSpy = jest.spyOn(s3Operations, 'createPresignedPost')

      // Act
      const actualResult = await getQuarantinePresignedPostData(MOCK_FORM, [
        { id: fieldId1, size: 2 },
        { id: fieldId2, size: 19999999 },
      ])

      // Assert
      expect(actualResult.isErr()).toEqual(true)
      expect(awsSpy).not.toHaveBeenCalled()
      expect(actualResult._unsafeUnwrapErr()).toEqual(
        new AttachmentSizeLimitExceededError(),
      )
    })
  })

  describe('triggerGuarddutyScanning', () => {
    const MOCK_VALID_FILE_KEY = '1b90195b-ce8a-4590-810b-04ebaef8e4dd'
    const MOCK_SUCCESS_BODY_PAYLOAD = {
      cleanFileKey: 'cleanFileKey',
      destinationVersionId: 'destinationVersionId',
    }
    afterEach(() => jest.restoreAllMocks()) // Clear unused spies to prevent test pollution

    it('should return errAsync when quarantine file key is not a valid uuid', async () => {
      // Arrange
      const awsSpy = jest
        .spyOn(aws.guarddutyLambda, 'invoke')
        .mockImplementationOnce(() => {
          return Promise.reject()
        })
      const mockQuarantineFileKey = 'not a uuid'

      // Act
      const actualResult = await triggerGuardDutyScanning(mockQuarantineFileKey)

      // Assert
      expect(awsSpy).not.toHaveBeenCalled()
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toEqual(
        new GuardDutyInvalidFileKeyError(
          'GUARDDUTY Invalid file key. File keys should be valid UUIDs.',
        ),
      )
    })

    it('should return errAsync when lambda invocation fails', async () => {
      // Arrange
      const awsSpy = jest
        .spyOn(aws.guarddutyLambda, 'invoke')
        .mockImplementationOnce(() => {
          return Promise.reject()
        })

      // Act
      const actualResult = await triggerGuardDutyScanning(MOCK_VALID_FILE_KEY)

      // Assert
      expect(awsSpy).toHaveBeenCalledOnce()
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toEqual(
        new VirusScanFailedError(),
      )
    })

    it('should return errAsync when data is undefined', async () => {
      // Arrange
      const awsSpy = jest
        .spyOn(aws.guarddutyLambda, 'invoke')
        .mockImplementationOnce(() => {
          return Promise.resolve(undefined)
        })

      // Act
      const actualResult = await triggerGuardDutyScanning(MOCK_VALID_FILE_KEY)

      // Assert
      expect(awsSpy).toHaveBeenCalledOnce()
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toEqual(
        new ParseVirusScannerLambdaPayloadError(),
      )
    })

    it('should return errAsync when data.Payload is undefined', async () => {
      // Arrange
      const awsSpy = jest
        .spyOn(aws.guarddutyLambda, 'invoke')
        .mockImplementationOnce(() => {
          return Promise.resolve({ Payload: undefined })
        })

      // Act
      const actualResult = await triggerGuardDutyScanning(MOCK_VALID_FILE_KEY)

      // Assert
      expect(awsSpy).toHaveBeenCalledOnce()
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toEqual(
        new ParseVirusScannerLambdaPayloadError(),
      )
    })

    it('should return okAsync with cleanFileKey and destinationVersionId when data.Payload successful', async () => {
      // Arrange
      const successPayload = {
        statusCode: 200,
        body: JSON.stringify(MOCK_SUCCESS_BODY_PAYLOAD),
      }
      const awsSpy = jest
        .spyOn(aws.guarddutyLambda, 'invoke')
        .mockImplementationOnce(() => {
          return Promise.resolve({
            Payload: JSON.stringify(successPayload),
          })
        })
      const expectedSuccessOutput = {
        statusCode: 200,
        body: MOCK_SUCCESS_BODY_PAYLOAD,
      }

      // Act
      const actualResult = await triggerGuardDutyScanning(MOCK_VALID_FILE_KEY)

      // Assert
      expect(awsSpy).toHaveBeenCalledOnce()
      expect(actualResult.isOk()).toEqual(true)
      expect(actualResult._unsafeUnwrap()).toEqual(expectedSuccessOutput)
    })

    it('should return errAsync if payload cannot be parsed', async () => {
      // Arrange
      const awsSpy = jest
        .spyOn(aws.guarddutyLambda, 'invoke')
        .mockImplementationOnce(() => {
          return Promise.resolve({
            Payload: '{',
          })
        })

      // Act
      const actualResult = await triggerGuardDutyScanning(MOCK_VALID_FILE_KEY)

      // Assert
      expect(awsSpy).toHaveBeenCalledOnce()
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toEqual(
        new ParseVirusScannerLambdaPayloadError(),
      )
    })

    it('should return errAsync if payload.statusCode is not a number', async () => {
      // Arrange
      const successPayload = {
        statusCode: 'two hundred', // not a number
        body: JSON.stringify(MOCK_SUCCESS_BODY_PAYLOAD),
      }
      const awsSpy = jest
        .spyOn(aws.guarddutyLambda, 'invoke')
        .mockImplementationOnce(() => {
          return Promise.resolve({
            Payload: JSON.stringify(successPayload),
          })
        })

      // Act
      const actualResult = await triggerGuardDutyScanning(MOCK_VALID_FILE_KEY)

      // Assert
      expect(awsSpy).toHaveBeenCalledOnce()
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toEqual(
        new ParseVirusScannerLambdaPayloadError(),
      )
    })

    it('should return errAsync if payload.body is not a string', async () => {
      // Arrange
      const successPayload = {
        statusCode: 200,
        body: 2023, // not a string
      }
      const awsSpy = jest
        .spyOn(aws.guarddutyLambda, 'invoke')
        .mockImplementationOnce(() => {
          return Promise.resolve({
            Payload: JSON.stringify(successPayload),
          })
        })

      // Act
      const actualResult = await triggerGuardDutyScanning(MOCK_VALID_FILE_KEY)

      // Assert
      expect(awsSpy).toHaveBeenCalledOnce()
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toEqual(
        new ParseVirusScannerLambdaPayloadError(),
      )
    })

    it('should return errAsync if payload body cannot be parsed', async () => {
      // Arrange
      const invalidSuccessPayload = {
        statusCode: 200,
        body: '}',
      }
      const awsSpy = jest
        .spyOn(aws.guarddutyLambda, 'invoke')
        .mockImplementationOnce(() => {
          return Promise.resolve({
            Payload: JSON.stringify(invalidSuccessPayload),
          })
        })

      // Act
      const actualResult = await triggerGuardDutyScanning(MOCK_VALID_FILE_KEY)

      // Assert
      expect(awsSpy).toHaveBeenCalledOnce()
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toEqual(
        new ParseVirusScannerLambdaPayloadError(),
      )
    })

    it('should return errAsync if cleanFileKey is not a string', async () => {
      // Arrange
      const invalidSuccessPayload = {
        statusCode: 200,
        body: {
          ...MOCK_SUCCESS_BODY_PAYLOAD,
          cleanFileKey: true, // not a string
        },
      }
      const awsSpy = jest
        .spyOn(aws.guarddutyLambda, 'invoke')
        .mockImplementationOnce(() => {
          return Promise.resolve({
            Payload: JSON.stringify(invalidSuccessPayload),
          })
        })

      // Act
      const actualResult = await triggerGuardDutyScanning(MOCK_VALID_FILE_KEY)

      // Assert
      expect(awsSpy).toHaveBeenCalledOnce()
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toEqual(
        new ParseVirusScannerLambdaPayloadError(),
      )
    })

    it('should return errAsync if destinationVersionId is not a string', async () => {
      // Arrange
      const invalidSuccessPayload = {
        statusCode: 200,
        body: {
          ...MOCK_SUCCESS_BODY_PAYLOAD,
          destinationVersionId: 2023, // not a string
        },
      }
      const awsSpy = jest
        .spyOn(aws.guarddutyLambda, 'invoke')
        .mockImplementationOnce(() => {
          return Promise.resolve({
            Payload: JSON.stringify(invalidSuccessPayload),
          })
        })

      // Act
      const actualResult = await triggerGuardDutyScanning(MOCK_VALID_FILE_KEY)

      // Assert
      expect(awsSpy).toHaveBeenCalledOnce()
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toEqual(
        new ParseVirusScannerLambdaPayloadError(),
      )
    })

    it('should return GuardDutyFileAlreadyScannedError if lambda cannot find the file for a valid file key (e.g. replayed request)', async () => {
      // Arrange
      const failurePayload = {
        statusCode: 404,
        body: JSON.stringify({
          message: 'File not found',
        }),
      }
      const awsSpy = jest
        .spyOn(aws.guarddutyLambda, 'invoke')
        .mockImplementationOnce(() => {
          return Promise.resolve({
            Payload: JSON.stringify(failurePayload),
          })
        })

      // Act
      const actualResult = await triggerGuardDutyScanning(MOCK_VALID_FILE_KEY)

      // Assert
      expect(awsSpy).toHaveBeenCalledOnce()
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toEqual(
        new GuardDutyFileAlreadyScannedError(),
      )
    })

    it("should return errAsync if the lambda's errored response is not in the right format", async () => {
      // Arrange
      const failurePayload = {
        statusCode: 200,
        body: JSON.stringify({
          message: true, // not a string
        }),
      }
      const awsSpy = jest
        .spyOn(aws.guarddutyLambda, 'invoke')
        .mockImplementationOnce(() => {
          return Promise.resolve({
            Payload: JSON.stringify(failurePayload),
          })
        })

      // Act
      const actualResult = await triggerGuardDutyScanning(MOCK_VALID_FILE_KEY)

      // Assert
      expect(awsSpy).toHaveBeenCalledOnce()
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toEqual(
        new ParseVirusScannerLambdaPayloadError(),
      )
    })
  })

  describe('downloadCleanFile', () => {
    const MOCK_VALID_UUID = '0f3d2e22-d2aa-44f8-965a-27e46102936e'
    it('should return errAsync(InvalidFileKeyError) if cleanFileKey is invalid', async () => {
      // Arrange
      const awsSpy = jest.spyOn(s3Operations, 'getObject')

      // Act
      // empty string for version id to simulate failure
      const actualResult = await downloadCleanFile(
        'invalid-key',
        '',
        'mock-bucket-name',
      )

      // Assert
      expect(awsSpy).not.toHaveBeenCalled()
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toEqual(new InvalidFileKeyError())
    })

    // Run the retry backoff instantly so tests don't wait on real timers.
    const runDownloadCleanFile = async (
      ...args: Parameters<typeof downloadCleanFile>
    ) => {
      jest.useFakeTimers()
      try {
        const resultPromise = downloadCleanFile(...args)
        await jest.advanceTimersByTimeAsync(CLEAN_FILE_DOWNLOAD_RETRY_DELAY_MS)
        return await resultPromise
      } finally {
        jest.useRealTimers()
      }
    }

    it('should return errAsync(DownloadCleanFileFailedError) if file download failed after retrying once', async () => {
      // Arrange
      const awsSpy = jest
        .spyOn(s3Operations, 'getObject')
        .mockRejectedValueOnce(new Error('download failed'))
        .mockRejectedValueOnce(new Error('download failed again'))

      // Act
      // empty string for version id to simulate failure
      const actualResult = await runDownloadCleanFile(
        MOCK_VALID_UUID,
        '',
        'mock-bucket-name',
      )

      // Assert
      expect(awsSpy).toHaveBeenCalledTimes(2)
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toEqual(
        new DownloadCleanFileFailedError(),
      )
    })

    it('should return okAsync(buffer) if the first download fails transiently and the retry succeeds', async () => {
      // Arrange
      const content = 'Mock file content after retry'
      const dnsError = Object.assign(
        new Error('getaddrinfo EAI_AGAIN s3.ap-southeast-1.amazonaws.com'),
        { code: 'EAI_AGAIN' },
      )
      const awsSpy = jest
        .spyOn(s3Operations, 'getObject')
        .mockRejectedValueOnce(dnsError)
        .mockResolvedValueOnce({
          Body: {
            transformToByteArray: () => Promise.resolve(Buffer.from(content)),
          },
        } as never)

      // Act
      const actualResult = await runDownloadCleanFile(
        MOCK_VALID_UUID,
        'your-version-id',
        'mock-bucket-name',
      )

      // Assert
      expect(awsSpy).toHaveBeenCalledTimes(2)
      expect(actualResult.isOk()).toEqual(true)
      expect(actualResult._unsafeUnwrap().toString()).toEqual(content)
    })

    it('should not retry and return errAsync(DownloadCleanFileFailedError) on an S3 4xx error', async () => {
      // Arrange
      const noSuchKeyError = Object.assign(new Error('NoSuchKey'), {
        $metadata: { httpStatusCode: 404 },
      })
      const awsSpy = jest
        .spyOn(s3Operations, 'getObject')
        .mockRejectedValueOnce(noSuchKeyError)

      // Act
      const actualResult = await runDownloadCleanFile(
        MOCK_VALID_UUID,
        'your-version-id',
        'mock-bucket-name',
      )

      // Assert
      expect(awsSpy).toHaveBeenCalledOnce()
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toEqual(
        new DownloadCleanFileFailedError(),
      )
    })

    it('should return errAsync(DownloadCleanFileFailedError) if file download has no body', async () => {
      // Arrange
      const awsSpy = jest
        .spyOn(s3Operations, 'getObject')
        .mockResolvedValueOnce({})
        .mockResolvedValueOnce({})

      // Act
      const actualResult = await runDownloadCleanFile(
        MOCK_VALID_UUID,
        'your-version-id',
        'mock-bucket-name',
      )

      // Assert
      expect(awsSpy).toHaveBeenCalledTimes(2)
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toEqual(
        new DownloadCleanFileFailedError(),
      )
    })

    it('should return okAsync(buffer) if file has been successfully downloaded from the clean bucket', async () => {
      // Arrange
      const content = 'Mock file with a lot of text content!'
      const mockGetObject = jest.fn().mockResolvedValue({
        Body: {
          transformToByteArray: () => Promise.resolve(Buffer.from(content)),
        },
      })

      const awsSpy = jest
        .spyOn(s3Operations, 'getObject')
        .mockImplementationOnce(mockGetObject)

      const versionId = 'your-version-id'

      // Act
      // empty strings for invalid keys and version ids
      const actualResult = await downloadCleanFile(
        MOCK_VALID_UUID,
        versionId,
        'mock-bucket-name',
      )

      // Assert
      expect(awsSpy).toHaveBeenCalledOnce()
      expect(actualResult.isOk()).toEqual(true)
      expect(actualResult._unsafeUnwrap().toString()).toEqual(content)
    })
  })

  describe('triggerGuardDutyScanThenDownloadCleanFileChainV4', () => {
    // Regression guard for the MRF V4 wiring: after a clean scan the real
    // uploaded filename must land in `answer.value`, not just `answer.filename`.
    // Downstream sinks — email/PDF Q&A, response JSON, the V4->V3 webhook
    // adapter, the encrypted-at-rest answer, and the admin CSV/attachment
    // download name — all read `answer.value`. Previously it stayed as the
    // quarantine bucket key (a bare UUID), which dropped the filename and its
    // extension. This mirrors the V3 chain's `answer: response.filename`.
    const MOCK_QUARANTINE_KEY = '1b90195b-ce8a-4590-810b-04ebaef8e4dd'
    const MOCK_CLEAN_FILE_KEY = '0f3d2e22-d2aa-44f8-965a-27e46102936e'
    const MOCK_FILENAME = 'my report.pdf'
    const MOCK_CLEAN_CONTENT = 'clean file contents'

    afterEach(() => jest.restoreAllMocks())

    const makeV4AttachmentResponse = () =>
      ({
        fieldType: BasicField.Attachment,
        question: 'Upload file',
        answer: {
          value: MOCK_QUARANTINE_KEY,
          hasBeenScanned: false,
          filename: MOCK_FILENAME,
          content: Buffer.from(''),
        },
      }) as unknown as ParsedClearAttachmentFieldResponseV4

    const mockCleanScanAndDownload = () => {
      // Lambda returns a clean-bucket key (must be a valid UUID for downloadCleanFile).
      jest.spyOn(aws.guarddutyLambda, 'invoke').mockImplementationOnce(() => {
        return Promise.resolve({
          Payload: JSON.stringify({
            statusCode: 200,
            body: JSON.stringify({
              cleanFileKey: MOCK_CLEAN_FILE_KEY,
              destinationVersionId: 'version-id',
            }),
          }),
        })
      })
      // S3 v3 exposes a transformed response body rather than getObject().createReadStream().
      const mockGetObject = jest.fn().mockResolvedValue({
        Body: {
          transformToByteArray: () =>
            Promise.resolve(Buffer.from(MOCK_CLEAN_CONTENT)),
        },
      })
      jest
        .spyOn(s3Operations, 'getObject')
        .mockImplementationOnce(mockGetObject)
    }

    it('should promote the real filename (with extension) into answer.value after a clean scan', async () => {
      // Arrange
      mockCleanScanAndDownload()

      // Act
      const actualResult =
        await triggerGuardDutyScanThenDownloadCleanFileChainV4(
          makeV4AttachmentResponse(),
          MOCK_FORM_ID,
        )

      // Assert
      expect(actualResult.isOk()).toEqual(true)
      const scanned = actualResult._unsafeUnwrap()
      // The canonical, durable answer field must carry the filename — not the
      // quarantine bucket key that was used only to trigger the scan.
      expect(scanned.answer.value).toEqual(MOCK_FILENAME)
      expect(scanned.answer.value).not.toEqual(MOCK_QUARANTINE_KEY)
      expect(scanned.answer.filename).toEqual(MOCK_FILENAME)
      expect(scanned.answer.content.toString()).toEqual(MOCK_CLEAN_CONTENT)
    })
  })
})

/**
 * Helper function to create a transform stream that converts Buffers to strings.
 */
const flushPromises = () => new Promise((resolve) => setImmediate(resolve))

const stringify = () =>
  new Transform({
    objectMode: true,
    transform: function (chunk, _encoding, callback) {
      return callback(null, JSON.stringify(chunk, null, 4) + '\n')
    },
  })
