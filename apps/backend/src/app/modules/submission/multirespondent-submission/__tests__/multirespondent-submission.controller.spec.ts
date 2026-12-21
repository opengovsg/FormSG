import expressHandler from '__tests__/unit/backend/helpers/jest-express'
import { ObjectId } from 'bson'
import {
  BasicField,
  DropdownFieldBase,
  FormAuthType,
  FormFieldDto,
  FormMetadata,
  FormResponseMode,
  FormStatus,
  PaymentChannel,
  PaymentType,
  PublicMultirespondentSubmissionDto,
  SubmissionType,
  WorkflowEventType,
  WorkflowType,
} from 'formsg-shared/types'
import { StatusCodes } from 'http-status-codes'
import { merge, omit } from 'lodash'
import mongoose, { Document, Types } from 'mongoose'
import { errAsync, ok, okAsync } from 'neverthrow'
import { Except } from 'type-fest'

import getUserModel from 'src/app/models/user.server.model'
import * as AuthService from 'src/app/modules/auth/auth.service'
import { DatabaseError } from 'src/app/modules/core/core.errors'
import * as AdminFormService from 'src/app/modules/form/admin-form/admin-form.service'
import {
  ForbiddenFormError,
  FormNotFoundError,
  PrivateFormError,
} from 'src/app/modules/form/form.errors'
import * as FormService from 'src/app/modules/form/form.service'
import * as SubmissionService from 'src/app/modules/submission/submission.service'
import { MissingUserError } from 'src/app/modules/user/user.errors'
import * as UserService from 'src/app/modules/user/user.service'
import { MailSendError } from 'src/app/services/mail/mail.errors'
import {
  IMultirespondentSubmissionSchema,
  MultirespondentSubmissionData,
} from 'src/types'
import { SnapshottedFormDef } from 'src/types/api'

import {
  AttachmentUploadError,
  InvalidWorkflowTypeError,
  MrfReminderInvalidWorkflowStepError,
  MrfReminderRecipientEmailsEmptyError,
  SubmissionNotFoundError,
  SubmissionSaveError,
} from '../../submission.errors'
import {
  handleGetMultirespondentSubmissionForRespondent,
  sendPendingMrfSubmissionReminderForTest,
  submitMultirespondentFormForTest,
  updateMultirespondentSubmissionForTest,
} from '../multirespondent-submission.controller'
import * as MultiRespondentSubmissionService from '../multirespondent-submission.service'
import * as MultirespondentSubmissionUtils from '../multirespondent-submission.utils'
import * as StepToken from '../step-token'
import { SnapshotWriteError } from '../webhook/submission-snapshot.errors'

jest.mock('src/app/modules/datadog/datadog.utils')

jest.mock('src/app/modules/form/form.service')
const MockFormService = jest.mocked(FormService)

jest.mock('src/app/modules/submission/submission.service', () => ({
  ...jest.requireActual('src/app/modules/submission/submission.service'),
  getEncryptedSubmissionData: jest.fn(),
}))
const MockSubmissionService = jest.mocked(SubmissionService)

jest.mock('src/app/modules/form/admin-form/admin-form.service', () => ({
  ...jest.requireActual('src/app/modules/form/admin-form/admin-form.service'),
  updateFormMetadata: jest.fn(),
}))

jest.mock('src/app/modules/auth/auth.service', () => ({
  ...jest.requireActual('src/app/modules/auth/auth.service'),
  getFormAfterPermissionChecks: jest.fn(),
}))

jest.mock('src/app/modules/user/user.service', () => ({
  ...jest.requireActual('src/app/modules/user/user.service'),
  findUserById: jest.fn(),
}))

jest.mock(
  'src/app/modules/submission/multirespondent-submission/multirespondent-submission.service',
)
const MockMultiRespondentSubmissionService = jest.mocked(
  MultiRespondentSubmissionService,
)

const User = getUserModel(mongoose)
const mockAdmin = new User({ email: 'admin@example.gov.sg' })

const mockFormId = new ObjectId().toHexString()
const mockMrfForm = {
  _id: mockFormId,
  workflow: [],
}
const mockSubmissionId = new ObjectId().toHexString()
const mockMrfSubmission = {
  _id: mockSubmissionId,
} as IMultirespondentSubmissionSchema & { _id: Types.ObjectId }
const SUBMISSION_BACKEND_ERROR_KEY_PREFIX =
  'features.publicForm.backendErrors.submission'

const expectedSubmissionError = (
  key: string,
  message: string,
  extraBody: Record<string, unknown> = {},
) => ({
  message,
  messageKey: `${SUBMISSION_BACKEND_ERROR_KEY_PREFIX}.${key}`,
  ...extraBody,
})

describe('multirespondent-submision.controller', () => {
  beforeEach(() => {
    MockFormService.isFormPublic = jest.fn().mockReturnValue(ok(true))
    MockFormService.checkFormSubmissionLimitAndDeactivateForm = jest
      .fn()
      .mockReturnValue(okAsync(mockMrfForm))

    MockMultiRespondentSubmissionService.checkFormIsMultirespondent = jest
      .fn()
      .mockReturnValue(ok(mockMrfForm))

    MockMultiRespondentSubmissionService.createMultiRespondentFormSubmission =
      jest.fn().mockReturnValue(okAsync({ submission: mockMrfSubmission }))
    MockMultiRespondentSubmissionService.updateMultiRespondentFormSubmission =
      jest.fn().mockReturnValue(okAsync({ submission: mockMrfSubmission }))
    MockMultiRespondentSubmissionService.performMultiRespondentPostSubmissionCreateActions =
      jest.fn().mockReturnValue(okAsync(true))
    MockMultiRespondentSubmissionService.performMultiRespondentPostSubmissionUpdateActions =
      jest.fn().mockReturnValue(okAsync(true))
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('handleGetMultirespondentSubmissionForRespondent', () => {
    it('returns 200 ok with public multirespondent submission data response and invokes createPublicMultirespondentSubmissionDto to strip the sensitive information', async () => {
      // Arrange
      const mockReq = expressHandler.mockRequest({
        params: {
          formId: mockFormId,
          submissionId: mockSubmissionId,
        },
        session: {
          cookie: {
            maxAge: 1000,
          },
        },
        body: {} as any,
      })
      const mockRes = expressHandler.mockResponse()

      const staticWorkflowStep = {
        workflow_type: WorkflowType.Static,
        edit: [],
        emails: [],
        _id: new ObjectId().toHexString(),
      }
      const dynamicWorkflowStep = {
        workflow_type: WorkflowType.Dynamic,
        edit: [],
        field: new ObjectId().toHexString(),
        _id: new ObjectId().toHexString(),
      }
      const dropdownField = {
        _id: new ObjectId().toHexString(),
        fieldType: BasicField.Dropdown,
        title: 'Dropdown Field',
        description: 'Dropdown Field Description',
        required: true,
        disabled: false,
        fieldOptions: ['Option 1', 'Option 2'],
        optionsToRecipientsMap: {
          'Option 1': ['recipient1@example.com', 'recipient2@example.com'],
          'Option 2': ['recipient3@example.com'],
        },
      } as FormFieldDto<DropdownFieldBase>
      const mockSubmissionData = {
        _id: mockSubmissionId,
        form_fields: [dropdownField],
        form_logics: [],
        workflow: [staticWorkflowStep, dynamicWorkflowStep],
        attachmentMetadata: undefined,
        authType: FormAuthType.NIL,
        paymentId: undefined,
        workflowEvents: [],
        version: 1,
        mrfVersion: 1,
        submissionType: SubmissionType.Multirespondent,
        encryptedContent: 'encryptedContent',
        encryptedSubmissionSecretKey: 'encryptedSubmissionSecretKey',
        submissionPublicKey: 'submissionPublicKey',
        workflowStep: 0,
        submittedSteps: [],
        created: new Date('2025-10-21T06:19:33.527Z'),
      } as Except<MultirespondentSubmissionData, keyof Document>

      const mockStrippedPublicMultirespondentSubmissionDto = {
        ...omit(mockSubmissionData, [
          '_id',
          'created',
          'submittedSteps',
          'paymentId',
          'workflowEvents',
        ]),
        refNo: mockSubmissionId as any,
        submissionTime: 'Tue, 21 Oct 2025, 02:19:33 PM',
        attachmentMetadata: {},
        mrfMeta: {
          workflowCurrentStepNumber: 1,
          workflowNumTotalSteps: 2,
          workflowStatus: undefined,
          lastSubmittedAt: undefined,
          hasNextStepRecipientEmails: false,
        },
        workflow: [omit(staticWorkflowStep, 'emails'), dynamicWorkflowStep],
        form_fields: [omit(dropdownField, 'optionsToRecipientsMap')],
      } as PublicMultirespondentSubmissionDto

      MockFormService.retrieveFullFormById = jest.fn().mockReturnValue(
        okAsync({
          _id: mockFormId,
          responseMode: FormResponseMode.Multirespondent,
          title: 'Mock Form',
          status: FormStatus.Public,
        }),
      )

      MockSubmissionService.getEncryptedSubmissionData.mockReturnValue(
        okAsync(mockSubmissionData as MultirespondentSubmissionData),
      )
      const createPublicMultirespondentSubmissionDtoSpy = jest.spyOn(
        MultirespondentSubmissionUtils,
        'createPublicMultirespondentSubmissionDto',
      )

      // Act
      await handleGetMultirespondentSubmissionForRespondent(
        mockReq,
        mockRes,
        jest.fn(),
      )

      // Assert
      // Public multirespondent submission data response is stripped of sensitive information
      expect(mockRes.json).toHaveBeenCalledWith(
        mockStrippedPublicMultirespondentSubmissionDto,
      )
      // createPublicMultirespondentSubmissionDto is invoked to perform the stripping of sensitive information
      expect(createPublicMultirespondentSubmissionDtoSpy).toHaveBeenCalledWith(
        mockSubmissionData,
        {},
      )
    })

    it('returns 400 when the workflow has been stopped', async () => {
      const mockReq = expressHandler.mockRequest({
        params: { formId: mockFormId, submissionId: mockSubmissionId },
        session: { cookie: { maxAge: 1000 } },
        body: {} as any,
      })
      const mockRes = expressHandler.mockResponse()
      MockFormService.retrieveFullFormById = jest.fn().mockReturnValue(
        okAsync({
          _id: mockFormId,
          responseMode: FormResponseMode.Multirespondent,
          title: 'Mock Form',
          status: FormStatus.Public,
        }),
      )
      MockSubmissionService.getEncryptedSubmissionData.mockReturnValue(
        okAsync({
          submissionType: SubmissionType.Multirespondent,
          workflowStep: 0,
          workflow: [],
          stoppedAt: new Date('2026-10-07T08:00:00.000Z'),
        } as unknown as MultirespondentSubmissionData),
      )

      await handleGetMultirespondentSubmissionForRespondent(
        mockReq,
        mockRes,
        jest.fn(),
      )

      expect(mockRes.status).toHaveBeenCalledWith(400)
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: expect.stringContaining('This workflow has been stopped'),
          messageKey:
            'features.publicForm.backendErrors.submission.mrf.workflowStopped',
        }),
      )
      expect(mockRes.cookie).not.toHaveBeenCalled()
    })

    describe('with a step link token', () => {
      const sentBack = {
        type: WorkflowEventType.SentBack,
        stepNumber: 2,
        fromStepNumber: 3,
        actorEmail: 'admin@example.com',
        emails: [],
        created: new Date('2026-10-07T09:00:00.000Z'),
      }
      const loadWithStepToken = async (
        stepToken?: string,
        workflowEvents: unknown[] = [sentBack],
      ) => {
        const mockReq = expressHandler.mockRequest({
          params: { formId: mockFormId, submissionId: mockSubmissionId },
          query: stepToken === undefined ? {} : { stepToken },
          session: { cookie: { maxAge: 1000 } },
          body: {} as any,
        })
        const mockRes = expressHandler.mockResponse()
        MockFormService.retrieveFullFormById = jest.fn().mockReturnValue(
          okAsync({
            _id: mockFormId,
            responseMode: FormResponseMode.Multirespondent,
            title: 'Mock Form',
            status: FormStatus.Public,
          }),
        )
        MockSubmissionService.getEncryptedSubmissionData.mockReturnValue(
          okAsync({
            _id: mockSubmissionId,
            submissionType: SubmissionType.Multirespondent,
            form_fields: [],
            form_logics: [],
            workflow: [],
            submittedSteps: [],
            workflowStep: 0,
            version: 1,
            mrfVersion: 1,
            created: new Date('2026-10-07T08:00:00.000Z'),
            stepTokenHash: StepToken.hash('current-token'),
            workflowEvents,
          } as unknown as MultirespondentSubmissionData),
        )

        await handleGetMultirespondentSubmissionForRespondent(
          mockReq,
          mockRes,
          jest.fn(),
        )
        return mockRes
      }

      it('loads with the current link', async () => {
        const mockRes = await loadWithStepToken('current-token')

        expect(mockRes.status).not.toHaveBeenCalledWith(403)
        expect(mockRes.json).toHaveBeenCalledWith(
          expect.objectContaining({ refNo: mockSubmissionId }),
        )
      })

      it('loads without a token, as before step links', async () => {
        const mockRes = await loadWithStepToken()

        expect(mockRes.json).toHaveBeenCalledWith(
          expect.objectContaining({ refNo: mockSubmissionId }),
        )
      })

      it('returns 403 for a link a send back replaced', async () => {
        const mockRes = await loadWithStepToken('old-token')

        expect(mockRes.status).toHaveBeenCalledWith(403)
        expect(mockRes.json).toHaveBeenCalledWith(
          expect.objectContaining({
            message: expect.stringContaining('no longer in use'),
          }),
        )
        expect(mockRes.cookie).not.toHaveBeenCalled()
      })

      it('loads an old link when the response was never sent back', async () => {
        const mockRes = await loadWithStepToken('old-token', [])

        expect(mockRes.status).not.toHaveBeenCalledWith(403)
        expect(mockRes.json).toHaveBeenCalledWith(
          expect.objectContaining({ refNo: mockSubmissionId }),
        )
      })
    })
  })

  describe('submitMultirespondentForm', () => {
    beforeEach(() => {
      MockFormService.checkHasRespondentNotWhitelistedFailure.mockReturnValue(
        okAsync(false),
      )
    })
    it('returns 200 ok when form validation passes and invokes createMultiRespondentFormSubmission and performMultiRespondentPostSubmissionCreateActions', async () => {
      // Arrange
      const mockReq = expressHandler.mockRequest({
        params: {
          formId: mockFormId,
          submissionId: mockSubmissionId,
        },
        body: {} as any,
      })
      const mockSubmitMrfReq = merge(mockReq, {
        formsg: {
          formDef: {
            _id: mockFormId,
            authType: FormAuthType.NIL,
            getUniqueMyInfoAttrs: jest.fn().mockReturnValue([]),
          },
          encryptedPayload: {
            encryptedContent: 'encryptedContent',
            version: 1,
            submissionPublicKey: 'submissionPublicKey',
            encryptedSubmissionSecretKey: 'encryptedSubmissionSecretKey',
            responses: {},
            workflowStep: 0,
          },
        } as any,
      })
      const mockRes = expressHandler.mockResponse()

      // Act
      await submitMultirespondentFormForTest(mockSubmitMrfReq, mockRes)

      // Assert
      // save submission is invoked with correct args
      expect(
        MockMultiRespondentSubmissionService.createMultiRespondentFormSubmission,
      ).toHaveBeenCalledOnce()
      expect(
        omit(
          MockMultiRespondentSubmissionService
            .createMultiRespondentFormSubmission.mock.calls[0][0],
          'logMeta',
        ),
      ).toEqual({
        encryptedPayload: mockSubmitMrfReq.formsg.encryptedPayload,
        form: mockSubmitMrfReq.formsg.formDef,
      })

      // Assert post save actions are invoked with correct args
      expect(
        MockMultiRespondentSubmissionService.performMultiRespondentPostSubmissionCreateActions,
      ).toHaveBeenCalledOnce()
      expect(
        omit(
          MockMultiRespondentSubmissionService
            .performMultiRespondentPostSubmissionCreateActions.mock.calls[0][0],
          'logMeta',
        ),
      ).toEqual({
        form: mockSubmitMrfReq.formsg.formDef,
        encryptedPayload: mockSubmitMrfReq.formsg.encryptedPayload,
        submissionId: mockSubmissionId,
        submission: {
          _id: mockSubmissionId,
        },
      })
      // Expect 200 ok
      expect(mockRes.status).not.toHaveBeenCalled() // default is 200 ok
    })

    it('returns 400 bad request if attachment upload error occurs when createMultiRespondentFormSubmission', async () => {
      // Arrange
      const attachmentUploadError = new AttachmentUploadError()
      MockMultiRespondentSubmissionService.createMultiRespondentFormSubmission =
        jest.fn().mockReturnValue(errAsync(attachmentUploadError))

      const mockReq = expressHandler.mockRequest({
        params: {
          formId: mockFormId,
          submissionId: mockSubmissionId,
        },
        body: {} as any,
      })
      const mockSubmitMrfReq = merge(mockReq, {
        formsg: {
          formDef: {
            _id: mockFormId,
            authType: FormAuthType.NIL,
            getUniqueMyInfoAttrs: jest.fn().mockReturnValue([]),
          },
          encryptedPayload: {
            encryptedContent: 'encryptedContent',
            version: 1,
            submissionPublicKey: 'submissionPublicKey',
            encryptedSubmissionSecretKey: 'encryptedSubmissionSecretKey',
            responses: {},
            workflowStep: 0,
          },
        } as any,
      })
      const mockRes = expressHandler.mockResponse()

      // Act
      await submitMultirespondentFormForTest(mockSubmitMrfReq, mockRes)

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(400)
      expect(mockRes.json).toHaveBeenCalledWith(
        expectedSubmissionError(
          'files.uploadFailed',
          'Could not upload attachments for submission. For assistance, please contact the person who asked you to fill in this form.',
        ),
      )
    })

    it('returns 404 not found when form has reached submission limit', async () => {
      // Arrange
      const inactiveMessage =
        'Submission made after form submission limit was reached'
      MockFormService.checkFormSubmissionLimitAndDeactivateForm = jest
        .fn()
        .mockReturnValueOnce(
          errAsync(new PrivateFormError(inactiveMessage, 'Mock Form Title')),
        )

      const mockReq = expressHandler.mockRequest({
        params: {
          formId: mockFormId,
          submissionId: mockSubmissionId,
        },
        body: {} as any,
      })
      const mockSubmitMrfReq = merge(mockReq, {
        formsg: {
          formDef: {
            _id: mockFormId,
            authType: FormAuthType.NIL,
            getUniqueMyInfoAttrs: jest.fn().mockReturnValue([]),
            inactiveMessage,
          },
          encryptedPayload: {
            encryptedContent: 'encryptedContent',
            version: 1,
            submissionPublicKey: 'submissionPublicKey',
            encryptedSubmissionSecretKey: 'encryptedSubmissionSecretKey',
            responses: {},
            workflowStep: 0,
          },
        } as any,
      })
      const mockRes = expressHandler.mockResponse()

      // Act
      await submitMultirespondentFormForTest(mockSubmitMrfReq, mockRes)

      // Assert
      expect(
        MockFormService.checkFormSubmissionLimitAndDeactivateForm,
      ).toHaveBeenCalledWith(mockSubmitMrfReq.formsg.formDef)
      expect(
        MockMultiRespondentSubmissionService.createMultiRespondentFormSubmission,
      ).not.toHaveBeenCalled()
      expect(mockRes.status).toHaveBeenCalledWith(StatusCodes.NOT_FOUND)
      expect(mockRes.json).toHaveBeenCalledWith({
        message: inactiveMessage,
      })
      expect(mockRes.json).toHaveBeenCalledTimes(1)
    })

    it('returns 500 internal server error when submission fails to save', async () => {
      // Arrange
      const submissionSaveError = new SubmissionSaveError()
      MockMultiRespondentSubmissionService.createMultiRespondentFormSubmission =
        jest.fn().mockReturnValue(errAsync(submissionSaveError))

      const mockReq = expressHandler.mockRequest({
        params: {
          formId: mockFormId,
          submissionId: mockSubmissionId,
        },
        body: {} as any,
      })
      const mockSubmitMrfReq = merge(mockReq, {
        formsg: {
          formDef: {
            _id: mockFormId,
            authType: FormAuthType.NIL,
            getUniqueMyInfoAttrs: jest.fn().mockReturnValue([]),
          },
          encryptedPayload: {
            encryptedContent: 'encryptedContent',
            version: 1,
            submissionPublicKey: 'submissionPublicKey',
            encryptedSubmissionSecretKey: 'encryptedSubmissionSecretKey',
            responses: {},
            workflowStep: 0,
          },
        } as any,
      })
      const mockRes = expressHandler.mockResponse()

      // Act
      await submitMultirespondentFormForTest(mockSubmitMrfReq, mockRes)

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(500)
      expect(mockRes.json).toHaveBeenCalledWith(
        expectedSubmissionError('saveFailed', submissionSaveError.message),
      )
    })

    it('returns 500 when the snapshot write fails', async () => {
      // Arrange
      MockMultiRespondentSubmissionService.createMultiRespondentFormSubmission =
        jest.fn().mockReturnValue(errAsync(new SnapshotWriteError()))

      const mockReq = expressHandler.mockRequest({
        params: {
          formId: mockFormId,
          submissionId: mockSubmissionId,
        },
        body: {} as any,
      })
      const mockSubmitMrfReq = merge(mockReq, {
        formsg: {
          formDef: {
            _id: mockFormId,
            authType: FormAuthType.NIL,
            getUniqueMyInfoAttrs: jest.fn().mockReturnValue([]),
          },
          encryptedPayload: {
            encryptedContent: 'encryptedContent',
            version: 1,
            submissionPublicKey: 'submissionPublicKey',
            encryptedSubmissionSecretKey: 'encryptedSubmissionSecretKey',
            responses: {},
            workflowStep: 0,
          },
        } as any,
      })
      const mockRes = expressHandler.mockResponse()

      // Act
      await submitMultirespondentFormForTest(mockSubmitMrfReq, mockRes)

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(
        StatusCodes.INTERNAL_SERVER_ERROR,
      )
      expect(mockRes.json).toHaveBeenCalledWith(
        expectedSubmissionError('saveFailed', new SnapshotWriteError().message),
      )
    })

    it('returns 200 ok when step has invalid workflow type', async () => {
      // Arrange
      const invalidWorkflowTypeError = new InvalidWorkflowTypeError()
      MockMultiRespondentSubmissionService.performMultiRespondentPostSubmissionCreateActions =
        jest.fn().mockReturnValue(errAsync(invalidWorkflowTypeError))

      const mockReq = expressHandler.mockRequest({
        params: {
          formId: mockFormId,
          submissionId: mockSubmissionId,
        },
        body: {} as any,
      })
      const mockSubmitMrfReq = merge(mockReq, {
        formsg: {
          formDef: {
            _id: mockFormId,
            authType: FormAuthType.NIL,
            getUniqueMyInfoAttrs: jest.fn().mockReturnValue([]),
          },
          encryptedPayload: {
            encryptedContent: 'encryptedContent',
            version: 1,
            submissionPublicKey: 'submissionPublicKey',
            encryptedSubmissionSecretKey: 'encryptedSubmissionSecretKey',
            responses: {},
            workflowStep: 0,
          },
        } as any,
      })
      const mockRes = expressHandler.mockResponse()

      // Act
      await submitMultirespondentFormForTest(mockSubmitMrfReq, mockRes)

      // Assert
      expect(mockRes.status).not.toHaveBeenCalled() // default is 200 ok
    })

    it('returns 200 ok when mail send error occurs', async () => {
      // Arrange
      const mailSendError = new MailSendError()
      MockMultiRespondentSubmissionService.performMultiRespondentPostSubmissionCreateActions =
        jest.fn().mockReturnValue(errAsync(mailSendError))

      const mockReq = expressHandler.mockRequest({
        params: {
          formId: mockFormId,
          submissionId: mockSubmissionId,
        },
        body: {} as any,
      })
      const mockSubmitMrfReq = merge(mockReq, {
        formsg: {
          formDef: {
            _id: mockFormId,
            authType: FormAuthType.NIL,
            getUniqueMyInfoAttrs: jest.fn().mockReturnValue([]),
          },
          encryptedPayload: {
            encryptedContent: 'encryptedContent',
            version: 1,
            submissionPublicKey: 'submissionPublicKey',
            encryptedSubmissionSecretKey: 'encryptedSubmissionSecretKey',
            responses: {},
            workflowStep: 0,
          },
        } as any,
      })
      const mockRes = expressHandler.mockResponse()

      // Act
      await submitMultirespondentFormForTest(mockSubmitMrfReq, mockRes)

      // Assert
      expect(mockRes.status).not.toHaveBeenCalled() // default is 200 ok
    })

    describe('payment-enabled forms', () => {
      const buildPaymentSubmitReq = (growthbook?: {
        isOn: jest.Mock
      }): Parameters<typeof submitMultirespondentFormForTest>[0] => {
        const mockReq = expressHandler.mockRequest({
          params: {
            formId: mockFormId,
            submissionId: mockSubmissionId,
          },
          body: {} as any,
        })
        return merge(mockReq, {
          growthbook,
          formsg: {
            formDef: {
              _id: mockFormId,
              authType: FormAuthType.NIL,
              getUniqueMyInfoAttrs: jest.fn().mockReturnValue([]),
              payments_field: { enabled: true },
              payments_channel: { channel: PaymentChannel.Stripe },
            },
            encryptedPayload: {
              encryptedContent: 'encryptedContent',
              version: 1,
              submissionPublicKey: 'submissionPublicKey',
              encryptedSubmissionSecretKey: 'encryptedSubmissionSecretKey',
              responses: {},
              workflowStep: 0,
            },
          } as any,
        })
      }

      it('returns 422 and creates nothing when the mrf-payments flag is off', async () => {
        // Arrange
        const mockSubmitMrfReq = buildPaymentSubmitReq({
          isOn: jest.fn().mockReturnValue(false),
        })
        const mockRes = expressHandler.mockResponse()

        // Act
        await submitMultirespondentFormForTest(mockSubmitMrfReq, mockRes)

        // Assert
        expect(mockRes.status).toHaveBeenCalledWith(
          StatusCodes.UNPROCESSABLE_ENTITY,
        )
        expect(
          MockMultiRespondentSubmissionService.createMultiRespondentFormSubmission,
        ).not.toHaveBeenCalled()
      })

      it('returns 422 when growthbook is unavailable (kill switch defaults closed)', async () => {
        // Arrange
        const mockSubmitMrfReq = buildPaymentSubmitReq(undefined)
        const mockRes = expressHandler.mockResponse()

        // Act
        await submitMultirespondentFormForTest(mockSubmitMrfReq, mockRes)

        // Assert
        expect(mockRes.status).toHaveBeenCalledWith(
          StatusCodes.UNPROCESSABLE_ENTITY,
        )
        expect(
          MockMultiRespondentSubmissionService.createMultiRespondentFormSubmission,
        ).not.toHaveBeenCalled()
      })

      it('returns 400 bad request when the pending submission fails to save, mirroring encrypt mode', async () => {
        // Arrange
        const mockSubmitMrfReq = buildPaymentSubmitReq({
          isOn: jest.fn().mockReturnValue(true),
        })
        merge(mockSubmitMrfReq, {
          formsg: {
            formDef: {
              title: 'mock payment form',
              payments_field: {
                enabled: true,
                payment_type: PaymentType.Fixed,
                amount_cents: 1000,
              },
              payments_channel: {
                channel: PaymentChannel.Stripe,
                target_account_id: 'acct_mock123',
              },
            },
            encryptedPayload: {
              paymentReceiptEmail: 'respondent@example.com',
            },
          },
        })
        MockMultiRespondentSubmissionService.createMultiRespondentFormPendingSubmission =
          jest.fn().mockReturnValue(errAsync(new SubmissionSaveError()))
        const mockRes = expressHandler.mockResponse()

        // Act
        await submitMultirespondentFormForTest(mockSubmitMrfReq, mockRes)

        // Assert
        expect(
          MockMultiRespondentSubmissionService.createMultiRespondentFormPendingSubmission,
        ).toHaveBeenCalled()
        expect(mockRes.status).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST)
        expect(mockRes.json).toHaveBeenCalledWith({
          message:
            'Could not save pending submission. For assistance, please contact the person who asked you to fill in this form.',
          messageKey:
            'features.publicForm.backendErrors.submission.payment.pendingSubmissionSaveFailed',
        })
      })
    })
  })

  describe('updateMultirespondentSubmission', () => {
    it('returns 400 bad request if snapshottedFormDef is not provided when updating mrf submission', async () => {
      // Arrange
      const mockReq = expressHandler.mockRequest({
        params: {
          formId: mockFormId,
          submissionId: mockSubmissionId,
        },
        body: {} as any,
      })
      const mockSubmitMrfReq = merge(mockReq, {
        formsg: {
          formDef: {
            _id: mockFormId,
            authType: FormAuthType.NIL,
            getUniqueMyInfoAttrs: jest.fn().mockReturnValue([]),
          },
          encryptedPayload: {
            encryptedContent: 'encryptedContent',
            version: 1,
            submissionPublicKey: 'submissionPublicKey',
            encryptedSubmissionSecretKey: 'encryptedSubmissionSecretKey',
            responses: {},
            workflowStep: 0,
          },
        } as any,
      })
      const mockRes = expressHandler.mockResponse()

      // Act
      await updateMultirespondentSubmissionForTest(mockSubmitMrfReq, mockRes)

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(400)
      expect(mockRes.json).toHaveBeenCalledWith({
        message:
          'The form submission could not be processed. Please try again.',
      })
    })

    it('returns 200 ok when form validation passes and invokes updateMultiRespondentFormSubmission and performMultiRespondentPostSubmissionUpdateActions', async () => {
      // Arrange
      const mockReq = expressHandler.mockRequest({
        params: {
          formId: mockFormId,
          submissionId: mockSubmissionId,
        },
        body: {} as any,
      })
      const mockSubmitMrfReq = merge(mockReq, {
        formsg: {
          formDef: {
            _id: mockFormId,
            authType: FormAuthType.NIL,
            getUniqueMyInfoAttrs: jest.fn().mockReturnValue([]),
          },
          snapshottedFormDef: {
            _id: mockFormId,
            admin: mockAdmin,
            hasStatusTracker: false,
            form_fields: [],
            form_logics: [],
            workflow: [],
            emails: [],
            stepOneEmailNotificationFieldId: '',
            stepsToNotify: [],
            hasRespondentCopy: false,
            title: 'Mock snapshotted form def',
            webhook: {
              url: '',
              isRetryEnabled: false,
              webhookFormat: 'v1',
            },
          } as SnapshottedFormDef,
          encryptedPayload: {
            encryptedContent: 'encryptedContent',
            version: 1,
            submissionPublicKey: 'submissionPublicKey',
            encryptedSubmissionSecretKey: 'encryptedSubmissionSecretKey',
            responses: {},
            workflowStep: 0,
          },
        } as any,
      })
      const mockRes = expressHandler.mockResponse()

      // Act
      await updateMultirespondentSubmissionForTest(mockSubmitMrfReq, mockRes)

      // Assert
      // save submission is invoked with correct args
      expect(
        MockMultiRespondentSubmissionService.updateMultiRespondentFormSubmission,
      ).toHaveBeenCalledOnce()

      expect(
        omit(
          MockMultiRespondentSubmissionService
            .updateMultiRespondentFormSubmission.mock.calls[0][0],
          'logMeta',
        ),
      ).toEqual({
        submissionId: mockSubmissionId,
        encryptedPayload: mockSubmitMrfReq.formsg.encryptedPayload,
        snapshottedFormDef: mockSubmitMrfReq.formsg.snapshottedFormDef,
      })

      // Assert post save actions are invoked with correct args
      expect(
        MockMultiRespondentSubmissionService.performMultiRespondentPostSubmissionUpdateActions,
      ).toHaveBeenCalledOnce()
      expect(
        omit(
          MockMultiRespondentSubmissionService
            .performMultiRespondentPostSubmissionUpdateActions.mock.calls[0][0],
          'logMeta',
        ),
      ).toEqual({
        snapshottedFormDef: mockSubmitMrfReq.formsg.snapshottedFormDef,
        encryptedPayload: mockSubmitMrfReq.formsg.encryptedPayload,
        submissionId: mockSubmissionId,
        submission: {
          _id: mockSubmissionId,
        },
      })
      // Expect 200 ok
      expect(mockRes.status).not.toHaveBeenCalled() // default is 200 ok
    })

    it('returns 400 bad request when attachment upload fails when updateMultiRespondentFormSubmission', async () => {
      // Arrange
      const attachmentUploadError = new AttachmentUploadError()
      MockMultiRespondentSubmissionService.updateMultiRespondentFormSubmission =
        jest.fn().mockReturnValue(errAsync(attachmentUploadError))
      const mockReq = expressHandler.mockRequest({
        params: {
          formId: mockFormId,
          submissionId: mockSubmissionId,
        },
        body: {} as any,
      })
      const mockSubmitMrfReq = merge(mockReq, {
        formsg: {
          formDef: {
            _id: mockFormId,
            authType: FormAuthType.NIL,
            getUniqueMyInfoAttrs: jest.fn().mockReturnValue([]),
          },
          snapshottedFormDef: {
            _id: mockFormId,
            admin: mockAdmin,
            hasStatusTracker: false,
            form_fields: [],
            form_logics: [],
            workflow: [],
            emails: [],
            stepOneEmailNotificationFieldId: '',
            stepsToNotify: [],
            hasRespondentCopy: false,
            title: 'Mock snapshotted form def',
            webhook: {
              url: '',
              isRetryEnabled: false,
              webhookFormat: 'v1',
            },
          } as SnapshottedFormDef,
          encryptedPayload: {
            encryptedContent: 'encryptedContent',
            version: 1,
            submissionPublicKey: 'submissionPublicKey',
            encryptedSubmissionSecretKey: 'encryptedSubmissionSecretKey',
            responses: {},
            workflowStep: 1,
          },
        } as any,
      })
      const mockRes = expressHandler.mockResponse()

      // Act
      await updateMultirespondentSubmissionForTest(mockSubmitMrfReq, mockRes)

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(400)
      expect(mockRes.json).toHaveBeenCalledWith(
        expectedSubmissionError(
          'files.uploadFailed',
          'Could not upload attachments for submission. For assistance, please contact the person who asked you to fill in this form.',
        ),
      )
    })

    it('returns 404 not found when form has reached submission limit', async () => {
      // Arrange
      const inactiveMessage =
        'Submission made after form submission limit was reached'
      MockFormService.checkFormSubmissionLimitAndDeactivateForm = jest
        .fn()
        .mockReturnValueOnce(
          errAsync(new PrivateFormError(inactiveMessage, 'Mock Form Title')),
        )

      const mockReq = expressHandler.mockRequest({
        params: {
          formId: mockFormId,
          submissionId: mockSubmissionId,
        },
        body: {} as any,
      })
      const mockSubmitMrfReq = merge(mockReq, {
        formsg: {
          formDef: {
            _id: mockFormId,
            authType: FormAuthType.NIL,
            getUniqueMyInfoAttrs: jest.fn().mockReturnValue([]),
            inactiveMessage,
          },
          snapshottedFormDef: {
            _id: mockFormId,
            admin: mockAdmin,
            hasStatusTracker: false,
            form_fields: [],
            form_logics: [],
            workflow: [],
            emails: [],
            stepOneEmailNotificationFieldId: '',
            stepsToNotify: [],
            hasRespondentCopy: false,
            title: 'Mock snapshotted form def',
            webhook: {
              url: '',
              isRetryEnabled: false,
              webhookFormat: 'v1',
            },
          } as SnapshottedFormDef,
          encryptedPayload: {
            encryptedContent: 'encryptedContent',
            version: 1,
            submissionPublicKey: 'submissionPublicKey',
            encryptedSubmissionSecretKey: 'encryptedSubmissionSecretKey',
            responses: {},
            workflowStep: 0,
          },
        } as any,
      })
      const mockRes = expressHandler.mockResponse()

      // Act
      await updateMultirespondentSubmissionForTest(mockSubmitMrfReq, mockRes)

      // Assert
      expect(
        MockFormService.checkFormSubmissionLimitAndDeactivateForm,
      ).toHaveBeenCalledWith(mockSubmitMrfReq.formsg.formDef)
      expect(
        MockMultiRespondentSubmissionService.updateMultiRespondentFormSubmission,
      ).not.toHaveBeenCalled()
      expect(mockRes.status).toHaveBeenCalledWith(StatusCodes.NOT_FOUND)
      expect(mockRes.json).toHaveBeenCalledWith({
        message: inactiveMessage,
      })
      expect(mockRes.json).toHaveBeenCalledTimes(1)
    })

    it('returns 500 internal server error when submission fails to save', async () => {
      // Arrange
      const submissionSaveError = new SubmissionSaveError()
      MockMultiRespondentSubmissionService.updateMultiRespondentFormSubmission =
        jest.fn().mockReturnValue(errAsync(submissionSaveError))
      const mockReq = expressHandler.mockRequest({
        params: {
          formId: mockFormId,
          submissionId: mockSubmissionId,
        },
        body: {} as any,
      })
      const mockSubmitMrfReq = merge(mockReq, {
        formsg: {
          formDef: {
            _id: mockFormId,
            authType: FormAuthType.NIL,
            getUniqueMyInfoAttrs: jest.fn().mockReturnValue([]),
          },
          snapshottedFormDef: {
            _id: mockFormId,
            admin: mockAdmin,
            hasStatusTracker: false,
            form_fields: [],
            form_logics: [],
            workflow: [],
            emails: [],
            stepOneEmailNotificationFieldId: '',
            stepsToNotify: [],
            hasRespondentCopy: false,
            title: 'Mock snapshotted form def',
            webhook: {
              url: '',
              isRetryEnabled: false,
              webhookFormat: 'v1',
            },
          } as SnapshottedFormDef,
          encryptedPayload: {
            encryptedContent: 'encryptedContent',
            version: 1,
            submissionPublicKey: 'submissionPublicKey',
            encryptedSubmissionSecretKey: 'encryptedSubmissionSecretKey',
            responses: {},
            workflowStep: 1,
          },
        } as any,
      })
      const mockRes = expressHandler.mockResponse()

      // Act
      await updateMultirespondentSubmissionForTest(mockSubmitMrfReq, mockRes)

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(500)
      expect(mockRes.json).toHaveBeenCalledWith(
        expectedSubmissionError('saveFailed', submissionSaveError.message, {
          submissionId: mockSubmissionId,
        }),
      )
    })

    it('returns 500 when the snapshot write fails', async () => {
      // Arrange
      MockMultiRespondentSubmissionService.updateMultiRespondentFormSubmission =
        jest.fn().mockReturnValue(errAsync(new SnapshotWriteError()))
      const mockReq = expressHandler.mockRequest({
        params: {
          formId: mockFormId,
          submissionId: mockSubmissionId,
        },
        body: {} as any,
      })
      const mockSubmitMrfReq = merge(mockReq, {
        formsg: {
          formDef: {
            _id: mockFormId,
            authType: FormAuthType.NIL,
            getUniqueMyInfoAttrs: jest.fn().mockReturnValue([]),
          },
          snapshottedFormDef: {
            _id: mockFormId,
            admin: mockAdmin,
            hasStatusTracker: false,
            form_fields: [],
            form_logics: [],
            workflow: [],
            emails: [],
            stepOneEmailNotificationFieldId: '',
            stepsToNotify: [],
            hasRespondentCopy: false,
            title: 'Mock snapshotted form def',
            webhook: {
              url: 'https://plumber.gov.sg/webhook',
              isRetryEnabled: true,
              webhookFormat: 'v4',
            },
          } as SnapshottedFormDef,
          encryptedPayload: {
            encryptedContent: 'encryptedContent',
            version: 1,
            submissionPublicKey: 'submissionPublicKey',
            encryptedSubmissionSecretKey: 'encryptedSubmissionSecretKey',
            responses: {},
            workflowStep: 1,
          },
        } as any,
      })
      const mockRes = expressHandler.mockResponse()

      // Act
      await updateMultirespondentSubmissionForTest(mockSubmitMrfReq, mockRes)

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(
        StatusCodes.INTERNAL_SERVER_ERROR,
      )
      expect(mockRes.json).toHaveBeenCalledWith(
        expectedSubmissionError('saveFailed', new SnapshotWriteError().message),
      )
      // The post-submission actions must not fire for an aborted save.
      expect(
        MockMultiRespondentSubmissionService.performMultiRespondentPostSubmissionUpdateActions,
      ).not.toHaveBeenCalled()
    })

    it('returns 404 not found when submission id not found', async () => {
      // Arrange
      const submissionNotFoundError = new SubmissionNotFoundError()
      MockMultiRespondentSubmissionService.updateMultiRespondentFormSubmission =
        jest.fn().mockReturnValue(errAsync(submissionNotFoundError))
      const mockReq = expressHandler.mockRequest({
        params: {
          formId: mockFormId,
          submissionId: mockSubmissionId,
        },
        body: {} as any,
      })
      const mockSubmitMrfReq = merge(mockReq, {
        formsg: {
          formDef: {
            _id: mockFormId,
            authType: FormAuthType.NIL,
            getUniqueMyInfoAttrs: jest.fn().mockReturnValue([]),
          },
          snapshottedFormDef: {
            _id: mockFormId,
            admin: mockAdmin,
            hasStatusTracker: false,
            form_fields: [],
            form_logics: [],
            workflow: [],
            emails: [],
            stepOneEmailNotificationFieldId: '',
            stepsToNotify: [],
            hasRespondentCopy: false,
            title: 'Mock snapshotted form def',
            webhook: {
              url: '',
              isRetryEnabled: false,
              webhookFormat: 'v1',
            },
          } as SnapshottedFormDef,
          encryptedPayload: {
            encryptedContent: 'encryptedContent',
            version: 1,
            submissionPublicKey: 'submissionPublicKey',
            encryptedSubmissionSecretKey: 'encryptedSubmissionSecretKey',
            responses: {},
            workflowStep: 1,
          },
        } as any,
      })
      const mockRes = expressHandler.mockResponse()

      // Act
      await updateMultirespondentSubmissionForTest(mockSubmitMrfReq, mockRes)

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(404)
      expect(mockRes.json).toHaveBeenCalledWith({
        message: submissionNotFoundError.message,
      })
    })

    it('returns 200 ok when mail send error occurs', async () => {
      // Arrange
      const mailSendError = new MailSendError()
      MockMultiRespondentSubmissionService.performMultiRespondentPostSubmissionUpdateActions =
        jest.fn().mockReturnValue(errAsync(mailSendError))

      const mockReq = expressHandler.mockRequest({
        params: {
          formId: mockFormId,
          submissionId: mockSubmissionId,
        },
        body: {} as any,
      })
      const mockSubmitMrfReq = merge(mockReq, {
        formsg: {
          formDef: {
            _id: mockFormId,
            authType: FormAuthType.NIL,
            getUniqueMyInfoAttrs: jest.fn().mockReturnValue([]),
          },
          snapshottedFormDef: {
            _id: mockFormId,
            admin: mockAdmin,
            hasStatusTracker: false,
            form_fields: [],
            form_logics: [],
            workflow: [],
            emails: [],
            stepOneEmailNotificationFieldId: '',
            stepsToNotify: [],
            hasRespondentCopy: false,
            title: 'Mock snapshotted form def',
            webhook: {
              url: '',
              isRetryEnabled: false,
              webhookFormat: 'v1',
            },
          } as SnapshottedFormDef,
          encryptedPayload: {
            encryptedContent: 'encryptedContent',
            version: 1,
            submissionPublicKey: 'submissionPublicKey',
            encryptedSubmissionSecretKey: 'encryptedSubmissionSecretKey',
            responses: {},
            workflowStep: 1,
          },
        } as any,
      })
      const mockRes = expressHandler.mockResponse()

      // Act
      await updateMultirespondentSubmissionForTest(mockSubmitMrfReq, mockRes)

      // Assert
      expect(mockRes.status).not.toHaveBeenCalled() // default is 200 ok
    })

    it('returns 200 ok when step has invalid workflow type', async () => {
      // Arrange
      const invalidWorkflowTypeError = new InvalidWorkflowTypeError()
      MockMultiRespondentSubmissionService.performMultiRespondentPostSubmissionUpdateActions =
        jest.fn().mockReturnValue(errAsync(invalidWorkflowTypeError))

      const mockReq = expressHandler.mockRequest({
        params: {
          formId: mockFormId,
          submissionId: mockSubmissionId,
        },
        body: {} as any,
      })
      const mockSubmitMrfReq = merge(mockReq, {
        formsg: {
          formDef: {
            _id: mockFormId,
            authType: FormAuthType.NIL,
            getUniqueMyInfoAttrs: jest.fn().mockReturnValue([]),
          },
          snapshottedFormDef: {
            _id: mockFormId,
            admin: mockAdmin,
            hasStatusTracker: false,
            form_fields: [],
            form_logics: [],
            workflow: [],
            emails: [],
            stepOneEmailNotificationFieldId: '',
            stepsToNotify: [],
            hasRespondentCopy: false,
            title: 'Mock snapshotted form def',
            webhook: {
              url: '',
              isRetryEnabled: false,
              webhookFormat: 'v1',
            },
          } as SnapshottedFormDef,
          encryptedPayload: {
            encryptedContent: 'encryptedContent',
            version: 1,
            submissionPublicKey: 'submissionPublicKey',
            encryptedSubmissionSecretKey: 'encryptedSubmissionSecretKey',
            responses: {},
            workflowStep: 1,
          },
        } as any,
      })
      const mockRes = expressHandler.mockResponse()

      // Act
      await updateMultirespondentSubmissionForTest(mockSubmitMrfReq, mockRes)

      // Assert
      expect(mockRes.status).not.toHaveBeenCalled() // default is 200 ok
    })
  })

  describe('sendPendingMrfSubmissionReminderForTest', () => {
    const MOCK_USER = {
      _id: 'mockUserId',
      email: 'test@example.com',
    }

    beforeEach(() => {
      const mockedUpdateformMetadata =
        AdminFormService.updateFormMetadata as jest.Mock
      mockedUpdateformMetadata.mockReturnValue(okAsync({} as FormMetadata))

      const mockedFindUserById = UserService.findUserById as jest.Mock
      mockedFindUserById.mockReturnValue(
        okAsync({
          _id: MOCK_USER._id,
          email: MOCK_USER.email,
        }),
      )

      const mockedGetFormAfterPermissionChecks =
        AuthService.getFormAfterPermissionChecks as jest.Mock
      mockedGetFormAfterPermissionChecks.mockReturnValue(
        okAsync({
          _id: mockFormId,
          responseMode: FormResponseMode.Multirespondent,
          title: 'Mock Form',
        }),
      )

      MockMultiRespondentSubmissionService.getMultirespondentSubmission = jest
        .fn()
        .mockReturnValue(
          okAsync({
            _id: mockSubmissionId,
            form: mockFormId,
            created: new Date('2025-01-01T00:00:00.000Z'),
          } as unknown as IMultirespondentSubmissionSchema),
        )
    })

    it('returns 401 when findUserById returns MissingUserError', async () => {
      // Arrange
      const mockedFindUserById = UserService.findUserById as jest.Mock
      mockedFindUserById.mockReturnValue(errAsync(new MissingUserError()))

      const mockReq = expressHandler.mockRequest({
        params: {
          formId: mockFormId,
          submissionId: mockSubmissionId,
        },
        body: {
          submissionSecretKey: 'mockSubmissionSecretKey',
        },
        session: {
          user: {
            _id: MOCK_USER._id,
          },
        },
      })
      const mockRes = expressHandler.mockResponse()
      const mockNext = jest.fn()

      // Act
      await sendPendingMrfSubmissionReminderForTest(mockReq, mockRes, mockNext)

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(422)
      expect(mockRes.json).toHaveBeenCalledWith({
        message: 'User not found',
      })
    })

    it('returns 401 when getFormAfterPermissionChecks returns ForbiddenFormError', async () => {
      // Arrange
      const mockedGetFormAfterPermissionChecks =
        AuthService.getFormAfterPermissionChecks as jest.Mock
      mockedGetFormAfterPermissionChecks.mockReturnValue(
        errAsync(new ForbiddenFormError('User not authorized to access form')),
      )

      const mockReq = expressHandler.mockRequest({
        params: {
          formId: mockFormId,
          submissionId: mockSubmissionId,
        },
        body: {
          submissionSecretKey: 'mockSubmissionSecretKey',
        },
        session: {
          user: {
            _id: MOCK_USER._id,
          },
        },
      })
      const mockRes = expressHandler.mockResponse()
      const mockNext = jest.fn()

      // Act
      await sendPendingMrfSubmissionReminderForTest(mockReq, mockRes, mockNext)

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(403)
      expect(mockRes.json).toHaveBeenCalledWith({
        message: 'User not authorized to access form',
      })
    })

    it('returns 200 ok when recipient email found and reminder email is sent successfully', async () => {
      // Arrange
      const mockReq = expressHandler.mockRequest({
        params: {
          formId: mockFormId,
          submissionId: mockSubmissionId,
        },
        body: {
          submissionSecretKey: 'mockSubmissionSecretKey',
        },
        session: {
          user: {
            _id: MOCK_USER._id,
          },
        },
      })
      const mockRes = expressHandler.mockResponse()
      const mockNext = jest.fn()

      const MOCK_RECIPIENT_EMAILS = ['test@example.com', 'test2@example.com']

      MockMultiRespondentSubmissionService.getPendingStepRecipientEmailsFromSubmittedStepsMeta =
        jest.fn().mockReturnValue(
          okAsync({
            recipientEmails: MOCK_RECIPIENT_EMAILS,
            reminderStepNumber: 1,
          }),
        )

      MockMultiRespondentSubmissionService.sendNextStepReminderEmail = jest
        .fn()
        .mockReturnValue(okAsync(true))

      // Act
      await sendPendingMrfSubmissionReminderForTest(mockReq, mockRes, mockNext)

      // Assert
      expect(mockRes.json).toHaveBeenCalledWith({
        message: 'Reminder sent successfully.',
        messageKey: 'features.publicForm.backendSuccess.reminderSent',
        submissionId: mockSubmissionId,
      })
      expect(
        MockMultiRespondentSubmissionService.getPendingStepRecipientEmailsFromSubmittedStepsMeta,
      ).toHaveBeenCalledWith({
        submissionId: mockSubmissionId,
      })

      expect(
        MockMultiRespondentSubmissionService.sendNextStepReminderEmail,
      ).toHaveBeenCalledWith({
        submissionId: mockSubmissionId,
        emails: MOCK_RECIPIENT_EMAILS,
        responseUrl: expect.any(String),
        formTitle: 'Mock Form',
        formId: mockFormId,
        reminderStepNumber: 1,
        senderEmail: MOCK_USER.email,
      })
    })

    it('resends the SAME step token in the reminder link without rotating it', async () => {
      // Arrange: the admin has unwrapped encryptedStepToken client-side and
      // passes the RAW token back in the body.
      const RAW_STEP_TOKEN = 'raw-step-token-abc'
      const mockReq = expressHandler.mockRequest({
        params: { formId: mockFormId, submissionId: mockSubmissionId },
        body: {
          submissionSecretKey: 'mockSubmissionSecretKey',
          stepToken: RAW_STEP_TOKEN,
        },
        session: { user: { _id: MOCK_USER._id } },
      })
      const mockRes = expressHandler.mockResponse()
      const mockNext = jest.fn()

      MockMultiRespondentSubmissionService.getPendingStepRecipientEmailsFromSubmittedStepsMeta =
        jest.fn().mockReturnValue(
          okAsync({
            recipientEmails: ['test@example.com'],
            reminderStepNumber: 1,
          }),
        )
      MockMultiRespondentSubmissionService.sendNextStepReminderEmail = jest
        .fn()
        .mockReturnValue(okAsync(true))

      // Act
      await sendPendingMrfSubmissionReminderForTest(mockReq, mockRes, mockNext)

      // Assert: the reminder link carries the exact same token (no rotation).
      const call =
        MockMultiRespondentSubmissionService.sendNextStepReminderEmail.mock
          .calls[0][0]
      expect(call.responseUrl).toContain(
        `&token=${encodeURIComponent(RAW_STEP_TOKEN)}`,
      )
    })

    it('returns 404 when retrieveFormById encounters FormNotFoundError', async () => {
      // Arrange
      const formNotFoundError = new FormNotFoundError('Form not found')
      const mockedGetFormAfterPermissionChecks =
        AuthService.getFormAfterPermissionChecks as jest.Mock
      mockedGetFormAfterPermissionChecks.mockReturnValue(
        errAsync(formNotFoundError),
      )

      const mockReq = expressHandler.mockRequest({
        params: {
          formId: mockFormId,
          submissionId: mockSubmissionId,
        },
        body: {
          submissionSecretKey: 'mockSubmissionSecretKey',
        },
        session: {
          user: {
            _id: MOCK_USER._id,
          },
        },
      })
      const mockRes = expressHandler.mockResponse()
      const mockNext = jest.fn()

      // Act
      await sendPendingMrfSubmissionReminderForTest(mockReq, mockRes, mockNext)

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(404)
      expect(mockRes.json).toHaveBeenCalledWith({
        message: formNotFoundError.message,
        messageKey: 'features.publicForm.errors.notFound',
      })
    })

    it('returns 500 when retrieveFormById encounters DatabaseError', async () => {
      // Arrange
      const databaseError = new DatabaseError('Database error')
      const mockedGetFormAfterPermissionChecks =
        AuthService.getFormAfterPermissionChecks as jest.Mock
      mockedGetFormAfterPermissionChecks.mockReturnValue(
        errAsync(databaseError),
      )

      const mockReq = expressHandler.mockRequest({
        params: {
          formId: mockFormId,
          submissionId: mockSubmissionId,
        },
        body: {
          submissionSecretKey: 'mockSubmissionSecretKey',
        },
        session: {
          user: {
            _id: MOCK_USER._id,
          },
        },
      })
      const mockRes = expressHandler.mockResponse()
      const mockNext = jest.fn()

      // Act
      await sendPendingMrfSubmissionReminderForTest(mockReq, mockRes, mockNext)

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(500)
      expect(mockRes.json).toHaveBeenCalledWith({
        message: databaseError.message,
      })
    })

    it('returns 500 when getPendingStepRecipientEmailsFromSubmittedStepsMeta encounters DatabaseError', async () => {
      // Arrange
      const databaseError = new DatabaseError('Database error')
      MockFormService.retrieveFormById = jest.fn().mockReturnValue(
        okAsync({
          _id: mockFormId,
          responseMode: FormResponseMode.Multirespondent,
          title: 'Mock Form',
        }),
      )

      MockMultiRespondentSubmissionService.getPendingStepRecipientEmailsFromSubmittedStepsMeta =
        jest.fn().mockReturnValue(errAsync(databaseError))

      const mockReq = expressHandler.mockRequest({
        params: {
          formId: mockFormId,
          submissionId: mockSubmissionId,
        },
        body: {
          submissionSecretKey: 'mockSubmissionSecretKey',
        },
        session: {
          user: {
            _id: MOCK_USER._id,
          },
        },
      })
      const mockRes = expressHandler.mockResponse()
      const mockNext = jest.fn()

      // Act
      await sendPendingMrfSubmissionReminderForTest(mockReq, mockRes, mockNext)

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(500)
      expect(mockRes.json).toHaveBeenCalledWith({
        message: databaseError.message,
      })
    })

    it('returns 404 when getPendingStepRecipientEmailsFromSubmittedStepsMeta encounters SubmissionNotFoundError', async () => {
      // Arrange
      const submissionNotFoundError = new SubmissionNotFoundError(
        'Submission not found',
      )
      MockFormService.retrieveFormById = jest.fn().mockReturnValue(
        okAsync({
          _id: mockFormId,
          responseMode: FormResponseMode.Multirespondent,
          title: 'Mock Form',
        }),
      )

      MockMultiRespondentSubmissionService.getPendingStepRecipientEmailsFromSubmittedStepsMeta =
        jest.fn().mockReturnValue(errAsync(submissionNotFoundError))

      const mockReq = expressHandler.mockRequest({
        params: {
          formId: mockFormId,
          submissionId: mockSubmissionId,
        },
        body: {
          submissionSecretKey: 'mockSubmissionSecretKey',
        },
        session: {
          user: {
            _id: MOCK_USER._id,
          },
        },
      })
      const mockRes = expressHandler.mockResponse()
      const mockNext = jest.fn()

      // Act
      await sendPendingMrfSubmissionReminderForTest(mockReq, mockRes, mockNext)

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(404)
      expect(mockRes.json).toHaveBeenCalledWith({
        message: submissionNotFoundError.message,
      })
    })

    it('returns 400 when getPendingStepRecipientEmailsFromSubmittedStepsMeta encounters MrfReminderInvalidWorkflowStepError', async () => {
      // Arrange
      const invalidWorkflowStepError = new MrfReminderInvalidWorkflowStepError()
      MockFormService.retrieveFormById = jest.fn().mockReturnValue(
        okAsync({
          _id: mockFormId,
          responseMode: FormResponseMode.Multirespondent,
          title: 'Mock Form',
        }),
      )

      MockMultiRespondentSubmissionService.getPendingStepRecipientEmailsFromSubmittedStepsMeta =
        jest.fn().mockReturnValue(errAsync(invalidWorkflowStepError))

      const mockReq = expressHandler.mockRequest({
        params: {
          formId: mockFormId,
          submissionId: mockSubmissionId,
        },
        body: {
          submissionSecretKey: 'mockSubmissionSecretKey',
        },
        session: {
          user: {
            _id: MOCK_USER._id,
          },
        },
      })
      const mockRes = expressHandler.mockResponse()
      const mockNext = jest.fn()

      // Act
      await sendPendingMrfSubmissionReminderForTest(mockReq, mockRes, mockNext)

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(400)
      expect(mockRes.json).toHaveBeenCalledWith({
        message: invalidWorkflowStepError.message,
      })
    })

    it('returns 400 when getPendingStepRecipientEmailsFromSubmittedStepsMeta encounters MrfReminderRecipientEmailsEmptyError', async () => {
      // Arrange
      const emptyRecipientsError = new MrfReminderRecipientEmailsEmptyError()
      MockFormService.retrieveFormById = jest.fn().mockReturnValue(
        okAsync({
          _id: mockFormId,
          responseMode: FormResponseMode.Multirespondent,
          title: 'Mock Form',
        }),
      )

      MockMultiRespondentSubmissionService.getPendingStepRecipientEmailsFromSubmittedStepsMeta =
        jest.fn().mockReturnValue(errAsync(emptyRecipientsError))

      const mockReq = expressHandler.mockRequest({
        params: {
          formId: mockFormId,
          submissionId: mockSubmissionId,
        },
        body: {
          submissionSecretKey: 'mockSubmissionSecretKey',
        },
        session: {
          user: {
            _id: MOCK_USER._id,
          },
        },
      })
      const mockRes = expressHandler.mockResponse()
      const mockNext = jest.fn()

      // Act
      await sendPendingMrfSubmissionReminderForTest(mockReq, mockRes, mockNext)

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(400)
      expect(mockRes.json).toHaveBeenCalledWith({
        message: emptyRecipientsError.message,
      })
    })

    it('returns 500 when sendNextStepReminderEmail encounters MailSendError', async () => {
      // Arrange
      const mailSendError = new MailSendError('Failed to send email')
      MockFormService.retrieveFormById = jest.fn().mockReturnValue(
        okAsync({
          _id: mockFormId,
          responseMode: FormResponseMode.Multirespondent,
          title: 'Mock Form',
        }),
      )

      MockMultiRespondentSubmissionService.getPendingStepRecipientEmailsFromSubmittedStepsMeta =
        jest.fn().mockReturnValue(
          okAsync({
            recipientEmails: ['test@example.com'],
            reminderStepNumber: 1,
          }),
        )

      MockMultiRespondentSubmissionService.sendNextStepReminderEmail = jest
        .fn()
        .mockReturnValue(errAsync(mailSendError))

      const mockReq = expressHandler.mockRequest({
        params: {
          formId: mockFormId,
          submissionId: mockSubmissionId,
        },
        body: {
          submissionSecretKey: 'mockSubmissionSecretKey',
        },
        session: {
          user: {
            _id: MOCK_USER._id,
          },
        },
      })
      const mockRes = expressHandler.mockResponse()
      const mockNext = jest.fn()

      // Act
      await sendPendingMrfSubmissionReminderForTest(mockReq, mockRes, mockNext)

      // Assert
      expect(mockRes.status).toHaveBeenCalledWith(500)
      expect(mockRes.json).toHaveBeenCalledWith({
        message: mailSendError.message,
        messageKey: `${SUBMISSION_BACKEND_ERROR_KEY_PREFIX}.generic`,
      })
    })
  })
})
