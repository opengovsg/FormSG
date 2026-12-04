import { ObjectId } from 'bson'
import {
  BasicField,
  FormResponseMode,
  FormWorkflowStepDto,
  WorkflowStatus,
  WorkflowType,
} from 'formsg-shared/types'
import { readFileSync } from 'fs'
import { StatusCodes } from 'http-status-codes'
import { cloneDeep, merge } from 'lodash'
import path from 'path'

import {
  IMultirespondentSubmissionSchema,
  SingleAnswerFieldResponse,
} from '../../../../types'
import { VerifyJwtError } from '../../spcp/spcp.errors'
import {
  SnapshotWriteError,
  V1ContentMappingError,
} from '../multirespondent-submission/webhook/submission-snapshot.errors'
import {
  AttachmentSizeLimitExceededError,
  AttachmentUploadError,
  DownloadCleanFileFailedError,
  ExpectedResponseNotFoundError,
  GuardDutyDownloadCleanFileFailedError,
  GuardDutyVirusScanFailedError,
  InvalidWorkflowTypeError,
  MissingSubmitterIdError,
  VirusScanFailedError,
} from '../submission.errors'
import {
  areAttachmentsMoreThanLimit,
  buildMrfMetadata,
  generateLegacyHashedSubmitterId,
  getInvalidFileExtensions,
  getResponseModeFilter,
  isKeepV4ResponseFormatOn,
  isStandardisedEmailTemplateOn,
  mapAttachmentsFromResponses,
  mapRouteError,
  sendRouteError,
  shouldIncludeEmailJson,
} from '../submission.utils'

const RESOURCES = path.join(
  __dirname,
  '../../../../../../../__tests__/resources',
)

const validSingleFile = {
  filename: 'govtech.jpg',
  content: readFileSync(path.join(RESOURCES, 'govtech.jpg')),
  fieldId: String(new ObjectId()),
}

const invalidSingleFile = {
  filename: 'invalid.py',
  content: readFileSync(path.join(RESOURCES, 'invalid.py')),
  fieldId: String(new ObjectId()),
}

const zipWithValidAndInvalid = {
  filename: 'invalidandvalid.zip',
  content: readFileSync(path.join(RESOURCES, 'invalidandvalid.zip')),
  fieldId: String(new ObjectId()),
}

const zipNestedInvalid = {
  filename: 'nested.zip',
  content: readFileSync(path.join(RESOURCES, 'nestedInvalid.zip')),
  fieldId: String(new ObjectId()),
}

const zipNestedValid = {
  filename: 'nestedValid.zip',
  content: readFileSync(path.join(RESOURCES, 'nestedValid.zip')),
  fieldId: String(new ObjectId()),
}

const zipOnlyInvalid = {
  filename: 'onlyinvalid.zip',
  content: readFileSync(path.join(RESOURCES, 'onlyinvalid.zip')),
  fieldId: String(new ObjectId()),
}

const zipOnlyValid = {
  filename: 'onlyvalid.zip',
  content: readFileSync(path.join(RESOURCES, 'onlyvalid.zip')),
  fieldId: String(new ObjectId()),
}

const MOCK_ANSWER = 'mockAnswer'

const getResponse = (_id: string, answer: string): SingleAnswerFieldResponse =>
  ({
    _id,
    fieldType: BasicField.Attachment,
    question: 'mockQuestion',
    answer,
  }) as unknown as SingleAnswerFieldResponse

describe('submission.utils', () => {
  describe('generateLegacyHashedSubmitterId', () => {
    it('returns the submitter id in the previous hash format', () => {
      expect(generateLegacyHashedSubmitterId('S1234567A')).toBe(
        'f8b2d18529b78eb5f2831033578621585924b964d4f160156837cf543cf92f4e',
      )
    })
  })

  describe('mapRouteError', () => {
    it.each([
      [
        new VerifyJwtError(),
        StatusCodes.UNAUTHORIZED,
        'Something went wrong with your login. Please try logging in and submitting again.',
        'loginFailed',
      ],
      [
        new AttachmentUploadError(),
        StatusCodes.BAD_REQUEST,
        'Could not upload attachments for submission. For assistance, please contact the person who asked you to fill in this form.',
        'files.uploadFailed',
      ],
      [
        new AttachmentSizeLimitExceededError(),
        StatusCodes.BAD_REQUEST,
        'Total attachment size exceeds maximum file size limit. Please reduce your total attachment size and try again.',
        'files.totalSizeExceeded',
      ],
      [
        new VirusScanFailedError(),
        StatusCodes.INTERNAL_SERVER_ERROR,
        'Virus scan failed. Please try again.',
        'files.virusScanFailed',
      ],
      [
        new GuardDutyVirusScanFailedError(),
        StatusCodes.INTERNAL_SERVER_ERROR,
        'Virus scan failed. Please try again.',
        'files.virusScanFailed',
      ],
      [
        new DownloadCleanFileFailedError(),
        StatusCodes.INTERNAL_SERVER_ERROR,
        'Attempt to download clean file failed. Please try again.',
        'files.cleanFileDownloadFailed',
      ],
      [
        new GuardDutyDownloadCleanFileFailedError(),
        StatusCodes.INTERNAL_SERVER_ERROR,
        'Attempt to download clean file failed. Please try again.',
        'files.cleanFileDownloadFailed',
      ],
      [
        new MissingSubmitterIdError(),
        StatusCodes.INTERNAL_SERVER_ERROR,
        'Failed to retrieve submitter ID. Please try again.',
        'mrf.missingSubmitterId',
      ],
      [
        new InvalidWorkflowTypeError(),
        StatusCodes.BAD_REQUEST,
        'Invalid workflow type encountered. Please contact the form admin and try again later.',
        'mrf.invalidWorkflowType',
      ],
      [
        new ExpectedResponseNotFoundError(),
        StatusCodes.BAD_REQUEST,
        'Response for the Yes/No field for this approval step is not found',
        'mrf.expectedResponseNotFound',
      ],
      [
        new SnapshotWriteError(),
        StatusCodes.INTERNAL_SERVER_ERROR,
        'Failed to save submission. Please try again later.',
        'saveFailed',
      ],
      [
        new V1ContentMappingError(),
        StatusCodes.INTERNAL_SERVER_ERROR,
        'Failed to save submission. Please try again later.',
        'saveFailed',
      ],
    ])(
      'should include message key for migrated submission error %#',
      (error, statusCode, errorMessage, key) => {
        expect(mapRouteError(error)).toEqual({
          statusCode,
          errorMessage,
          errorMessageKey: `features.publicForm.backendErrors.submission.${key}`,
        })
      },
    )
  })

  describe('sendRouteError', () => {
    it('should serialize legacy message, i18n metadata, and extra response body fields', () => {
      const mockRes = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn().mockReturnThis(),
      }

      sendRouteError(
        mockRes as never,
        {
          statusCode: StatusCodes.BAD_REQUEST,
          errorMessage: 'Fallback message',
          errorMessageKey: 'features.publicForm.backendErrors.submission.test',
          errorMessageParams: { count: 1 },
        },
        { spcpSubmissionFailure: true },
      )

      expect(mockRes.status).toHaveBeenCalledWith(StatusCodes.BAD_REQUEST)
      expect(mockRes.json).toHaveBeenCalledWith({
        message: 'Fallback message',
        messageKey: 'features.publicForm.backendErrors.submission.test',
        messageParams: { count: 1 },
        spcpSubmissionFailure: true,
      })
    })
  })

  describe('buildMrfMetadata', () => {
    const YES_NO_FIELD = {
      _id: 'yes_no_field_id',
      title: 'Yes or No',
      description: '',
      required: true,
      disabled: false,
      fieldType: BasicField.YesNo,
    }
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
      edit: [YES_NO_FIELD._id],
    }
    const WORKFLOW_APPROVAL_STEP: FormWorkflowStepDto = {
      _id: 'approval_step_id',
      workflow_type: WorkflowType.Static,
      emails: ['example@example.com'],
      edit: [YES_NO_FIELD._id],
      approval_field: YES_NO_FIELD._id,
    }

    it('should return hasNextStepRecipientEmails false if latest step has no recipient emails defined', () => {
      const metadata = buildMrfMetadata({
        workflow: [WORKFLOW_STEP_1, WORKFLOW_STEP_2, WORKFLOW_APPROVAL_STEP],
        workflowStep: 2,
        submittedSteps: [
          {
            isApproval: false,
            submittedAt: '2024-01-01T00:00:00.000Z',
            nextStepRecipientEmails: ['test@example.com'],
          },
          { isApproval: false, submittedAt: '2024-01-01T00:00:00.000Z' },
        ],
      })
      expect(metadata!.hasNextStepRecipientEmails).toBe(false)
    })

    it('should return hasNextStepRecipientEmails false if latest step has empty recipient emails', () => {
      const metadata = buildMrfMetadata({
        workflow: [WORKFLOW_STEP_1, WORKFLOW_STEP_2, WORKFLOW_APPROVAL_STEP],
        workflowStep: 2,
        submittedSteps: [
          {
            isApproval: false,
            submittedAt: '2024-01-01T00:00:00.000Z',
            nextStepRecipientEmails: ['test@example.com'],
          },
          {
            isApproval: false,
            submittedAt: '2024-01-01T00:00:00.000Z',
            nextStepRecipientEmails: [],
          },
        ],
      })
      expect(metadata!.hasNextStepRecipientEmails).toBe(false)
    })

    it('should return hasNextStepRecipientEmails true if latest step has non-empty recipient emails defined', () => {
      const metadata = buildMrfMetadata({
        workflow: [WORKFLOW_STEP_1, WORKFLOW_STEP_2, WORKFLOW_APPROVAL_STEP],
        workflowStep: 2,
        submittedSteps: [
          {
            isApproval: false,
            submittedAt: '2024-01-01T00:00:00.000Z',
            nextStepRecipientEmails: ['test@example.com'],
          },
          {
            isApproval: false,
            submittedAt: '2024-01-01T00:00:00.000Z',
            nextStepRecipientEmails: ['test2@example.com'],
          },
        ],
      })
      expect(metadata!.hasNextStepRecipientEmails).toBe(true)
    })

    it('should return undefined for lastSubmittedAt when submittedSteps is empty', () => {
      const metadata = buildMrfMetadata({
        workflow: [WORKFLOW_STEP_1, WORKFLOW_STEP_2],
        workflowStep: 0,
        submittedSteps: [],
      })
      expect(metadata!.lastSubmittedAt).toBeUndefined()
    })

    it('should extract correct lastSubmittedAt timing based on submittedSteps', () => {
      const submittedSteps: IMultirespondentSubmissionSchema['submittedSteps'] =
        [
          {
            isApproval: false,
            submittedAt: '2024-01-01T00:00:00.000Z',
          },
          {
            isApproval: true,
            status: WorkflowStatus.APPROVED,
            submittedAt: '2024-01-02T00:00:00.000Z',
          },
          {
            isApproval: false,
            submittedAt: '2024-01-03R00:00:00.000Z',
          },
        ]

      const metadata = buildMrfMetadata({
        workflow: [WORKFLOW_STEP_1, WORKFLOW_APPROVAL_STEP, WORKFLOW_STEP_2],
        workflowStep: 2,
        submittedSteps,
      })
      expect(metadata!.lastSubmittedAt).toBe(submittedSteps[2].submittedAt)
    })

    it('should build mrf metadata successfully for pending submission without approval step', () => {
      const submittedAt = '2024-01-01T00:00:00.000Z'
      const metadata = buildMrfMetadata({
        workflow: [WORKFLOW_STEP_1, WORKFLOW_STEP_2],
        workflowStep: 0,
        submittedSteps: [
          {
            isApproval: false,
            submittedAt,
          },
        ],
      })

      expect(metadata).toEqual({
        workflowCurrentStepNumber: 1,
        workflowNumTotalSteps: 2,
        workflowStatus: WorkflowStatus.PENDING,
        lastSubmittedAt: submittedAt,
        hasNextStepRecipientEmails: false,
      })
    })

    it('should build mrf metadata successfully for completed submission without approval step', () => {
      const submittedSteps: IMultirespondentSubmissionSchema['submittedSteps'] =
        [
          {
            isApproval: false,
            submittedAt: '2024-01-01T00:00:00.000Z',
          },
          {
            isApproval: false,
            submittedAt: '2024-01-02T00:00:00.000Z',
          },
        ]

      const metadata = buildMrfMetadata({
        workflow: [WORKFLOW_STEP_1, WORKFLOW_STEP_2],
        workflowStep: 1,
        submittedSteps,
      })

      expect(metadata).toEqual({
        workflowCurrentStepNumber: 2,
        workflowNumTotalSteps: 2,
        workflowStatus: WorkflowStatus.COMPLETED,
        lastSubmittedAt: submittedSteps[submittedSteps.length - 1].submittedAt,
        hasNextStepRecipientEmails: false,
      })
    })

    it('should build mrf metadata successfully for pending submission with approval step', () => {
      const metadata = buildMrfMetadata({
        workflow: [WORKFLOW_STEP_1, WORKFLOW_APPROVAL_STEP, WORKFLOW_STEP_2],
        workflowStep: 1,
        submittedSteps: [
          {
            isApproval: false,
            submittedAt: '2024-01-01T00:00:00.000Z',
          },
          {
            isApproval: true,
            status: WorkflowStatus.APPROVED,
            submittedAt: '2024-01-02T00:00:00.000Z',
          },
        ],
      })

      expect(metadata).toEqual({
        workflowCurrentStepNumber: 2,
        workflowNumTotalSteps: 3,
        workflowStatus: WorkflowStatus.PENDING,
        lastSubmittedAt: '2024-01-02T00:00:00.000Z',
        hasNextStepRecipientEmails: false,
      })
    })

    it('should build mrf metadata successfully for approval submission with approval step', () => {
      const submittedSteps: IMultirespondentSubmissionSchema['submittedSteps'] =
        [
          {
            isApproval: false,
            submittedAt: '2024-01-01T00:00:00.000Z',
          },
          {
            isApproval: true,
            status: WorkflowStatus.APPROVED,
            submittedAt: '2024-01-02T00:00:00.000Z',
          },
          {
            isApproval: false,
            submittedAt: '2024-01-03T00:00:00.000Z',
          },
        ]

      const metadata = buildMrfMetadata({
        workflow: [WORKFLOW_STEP_1, WORKFLOW_APPROVAL_STEP, WORKFLOW_STEP_2],
        workflowStep: 2,
        submittedSteps,
      })

      expect(metadata).toEqual({
        workflowCurrentStepNumber: 3,
        workflowNumTotalSteps: 3,
        workflowStatus: WorkflowStatus.APPROVED,
        lastSubmittedAt: submittedSteps[submittedSteps.length - 1].submittedAt,
        hasNextStepRecipientEmails: false,
      })
    })

    it('should build mrf metadata successfully for rejected submission with approval step', () => {
      const metadata = buildMrfMetadata({
        workflow: [WORKFLOW_STEP_1, WORKFLOW_APPROVAL_STEP, WORKFLOW_STEP_2],
        workflowStep: 1,
        submittedSteps: [
          {
            isApproval: false,
            submittedAt: '2024-01-01T00:00:00.000Z',
          },
          {
            isApproval: true,
            status: WorkflowStatus.REJECTED,
            submittedAt: '2024-01-02T00:00:00.000Z',
          },
        ],
      })

      expect(metadata).toEqual({
        workflowCurrentStepNumber: 2,
        workflowNumTotalSteps: 3,
        workflowStatus: WorkflowStatus.REJECTED,
        lastSubmittedAt: '2024-01-02T00:00:00.000Z',
        hasNextStepRecipientEmails: false,
      })
    })
  })

  describe('getResponseModeFilter', () => {
    const ALL_FIELD_TYPES = Object.values(BasicField).map((fieldType) => ({
      fieldType,
    }))

    it('should return emailMode filter when encrypted=false is passed', async () => {
      // Act
      const modeFilter = getResponseModeFilter(false)
      const actual = modeFilter(ALL_FIELD_TYPES)

      // Assert
      expect(modeFilter.name).toEqual('clearResponseModeFilter')
      // Should filter out image and statement fields in email mode.
      const typesToBeFiltered = [BasicField.Image, BasicField.Statement]
      typesToBeFiltered.forEach((fieldType) => {
        expect(actual).not.toContainEqual(
          expect.objectContaining({
            fieldType,
          }),
        )
      })
      expect(actual.length).toEqual(
        ALL_FIELD_TYPES.length - typesToBeFiltered.length,
      )
    })

    it('should return encryptMode filter when encrypted=true is passed', async () => {
      // Act
      const modeFilter = getResponseModeFilter(true)
      const actual = modeFilter(ALL_FIELD_TYPES)

      // Assert
      expect(modeFilter.name).toEqual('encryptedResponseModeFilter')
      // Should only return verifiable fields.
      expect(actual).toEqual(
        expect.arrayContaining([
          { fieldType: BasicField.Mobile },
          { fieldType: BasicField.Email },
        ]),
      )
      expect(actual.length).toEqual(2)
    })
  })

  describe('getInvalidFileExtensions', () => {
    it('should throw error when filename is not a string', async () => {
      // Special case where we found instances where the filename was not a string
      // See https://www.notion.so/opengov/TypeError-Cannot-read-properties-of-undefined-reading-split-in-file-validation-js-6f4dcc17e6fc48319d8f7f0f997685c2?pvs=4
      // We can remove this test case when the issue is found and fixed
      const promiseOutcome = getInvalidFileExtensions([
        { ...validSingleFile, filename: null as unknown as string },
      ])
      await expect(promiseOutcome).toReject()
    })

    it('should return empty array when given a single valid file', async () => {
      const invalid = await getInvalidFileExtensions([validSingleFile])
      expect(invalid).toEqual([])
    })

    it('should return empty array when given a multiple valid files', async () => {
      const invalid = await getInvalidFileExtensions([
        validSingleFile,
        validSingleFile,
      ])
      expect(invalid).toEqual([])
    })

    it('should return invalid extension when given a single invalid file', async () => {
      const invalid = await getInvalidFileExtensions([invalidSingleFile])
      expect(invalid).toEqual(['.py'])
    })

    it('should return invalid extensions when given a multiple invalid files', async () => {
      const invalid = await getInvalidFileExtensions([
        invalidSingleFile,
        invalidSingleFile,
      ])
      expect(invalid).toEqual(['.py', '.py'])
    })

    it('should return invalid extensions when given a mix of valid and invalid files', async () => {
      const invalid = await getInvalidFileExtensions([
        validSingleFile,
        invalidSingleFile,
      ])
      expect(invalid).toEqual(['.py'])
    })

    it('should return empty array when given a single valid zip', async () => {
      const invalid = await getInvalidFileExtensions([zipOnlyValid])
      expect(invalid).toEqual([])
    })

    it('should return empty array when given multiple valid zips', async () => {
      const invalid = await getInvalidFileExtensions([
        zipOnlyValid,
        zipOnlyValid,
      ])
      expect(invalid).toEqual([])
    })

    it('should return invalid extensions when given a zip with only invalid files', async () => {
      const invalid = await getInvalidFileExtensions([zipOnlyInvalid])
      expect(invalid).toEqual(['.a', '.abc', '.py'])
    })

    it('should return invalid extensions when given a zip with a mix of valid and invalid files', async () => {
      const invalid = await getInvalidFileExtensions([zipWithValidAndInvalid])
      expect(invalid).toEqual(['.a', '.oo'])
    })

    it('should return invalid extensions when given multiple invalid zips', async () => {
      const invalid = await getInvalidFileExtensions([
        zipOnlyInvalid,
        zipWithValidAndInvalid,
      ])
      expect(invalid).toEqual(['.a', '.abc', '.py', '.a', '.oo'])
    })

    it('should return invalid extensions when given a mix of valid and invalid zips', async () => {
      const invalid = await getInvalidFileExtensions([
        zipOnlyValid,
        zipOnlyInvalid,
      ])
      expect(invalid).toEqual(['.a', '.abc', '.py'])
    })

    it('should return empty array when given nested zips with valid filetypes', async () => {
      const invalid = await getInvalidFileExtensions([zipNestedValid])
      expect(invalid).toEqual([])
    })

    it('should return invalid extensions when given nested zips with invalid filetypes', async () => {
      const invalid = await getInvalidFileExtensions([zipNestedInvalid])
      expect(invalid).toEqual(['.a', '.oo'])
    })
  })

  describe('areAttachmentsMoreThanLimit', () => {
    describe('email mode', () => {
      it('should pass attachments when they are smaller than 7MB', () => {
        expect(
          areAttachmentsMoreThanLimit(
            [validSingleFile, zipOnlyValid],
            FormResponseMode.Email,
          ),
        ).toBe(false)
      })

      it('should fail when a single attachment is larger than 7MB', () => {
        const modifiedBigFile = cloneDeep(validSingleFile)
        modifiedBigFile.content = Buffer.alloc(7000001)
        expect(
          areAttachmentsMoreThanLimit(
            [modifiedBigFile],
            FormResponseMode.Email,
          ),
        ).toBe(true)
      })

      it('should fail when attachments add up to more than 7MB', () => {
        const modifiedBigFile1 = cloneDeep(validSingleFile)
        const modifiedBigFile2 = cloneDeep(validSingleFile)
        modifiedBigFile1.content = Buffer.alloc(3500000)
        modifiedBigFile2.content = Buffer.alloc(3500001)
        expect(
          areAttachmentsMoreThanLimit(
            [modifiedBigFile1, modifiedBigFile2],
            FormResponseMode.Email,
          ),
        ).toBe(true)
      })
    })
    describe('storage mode', () => {
      it('should pass attachments when they are smaller than 20MB', () => {
        expect(
          areAttachmentsMoreThanLimit(
            [validSingleFile, zipOnlyValid],
            FormResponseMode.Encrypt,
          ),
        ).toBe(false)
      })

      it('should fail when a single attachment is larger than 20MB', () => {
        const modifiedBigFile = cloneDeep(validSingleFile)
        modifiedBigFile.content = Buffer.alloc(20000001)
        expect(
          areAttachmentsMoreThanLimit(
            [modifiedBigFile],
            FormResponseMode.Encrypt,
          ),
        ).toBe(true)
      })

      it('should fail when attachments add up to more than 20MB', () => {
        const modifiedBigFile1 = cloneDeep(validSingleFile)
        const modifiedBigFile2 = cloneDeep(validSingleFile)
        modifiedBigFile1.content = Buffer.alloc(10000000)
        modifiedBigFile2.content = Buffer.alloc(10000001)
        expect(
          areAttachmentsMoreThanLimit(
            [modifiedBigFile1, modifiedBigFile2],
            FormResponseMode.Encrypt,
          ),
        ).toBe(true)
      })
    })
  })

  describe('mapAttachmentsFromParsedResponses', () => {
    it('should filter fields out when they are not attachments', () => {
      const response = getResponse(String(new ObjectId()), MOCK_ANSWER)
      response.fieldType = BasicField.YesNo
      expect(mapAttachmentsFromResponses([response])).toEqual([])
    })

    it('should correctly extract filename and content when inputs are valid', () => {
      const firstAttachment = validSingleFile
      const secondAttachment = zipOnlyValid
      const firstResponse = merge(
        getResponse(firstAttachment.fieldId, MOCK_ANSWER),
        firstAttachment,
      )
      const secondResponse = merge(
        getResponse(secondAttachment.fieldId, MOCK_ANSWER),
        secondAttachment,
      )
      const result = mapAttachmentsFromResponses([
        firstResponse,
        secondResponse,
      ])
      expect(result.length).toBe(2)
      expect(result[0]).toEqual({
        fieldId: firstAttachment.fieldId,
        filename: firstAttachment.filename,
        content: firstAttachment.content,
      })
      expect(result[1]).toEqual({
        fieldId: secondAttachment.fieldId,
        filename: secondAttachment.filename,
        content: secondAttachment.content,
      })
    })
  })

  describe('shouldIncludeEmailJson', () => {
    const growthbookWithJsonFlag = (isOn: boolean) =>
      ({ isOn: jest.fn(() => isOn) }) as never

    it.each([
      ['turned off, flag on', true, true, false],
      ['saved before the setting existed, flag on', true, undefined, true],
      ['turned on, flag on', true, false, true],
      ['turned off, flag off', false, true, true],
    ])(
      'returns the expected value for a form with JSON %s',
      (_, isFlagOn, isEmailJsonDisabled, expected) => {
        expect(
          shouldIncludeEmailJson({
            growthbook: growthbookWithJsonFlag(isFlagOn),
            isEmailJsonDisabled,
          }),
        ).toBe(expected)
      },
    )
  })

  describe('isKeepV4ResponseFormatOn', () => {
    const growthbookWithFlag = (isOn: boolean) =>
      ({ isOn: jest.fn(() => isOn) }) as never

    it.each([
      ['no option, flag off', undefined, false, false],
      ['no option, flag on', undefined, true, true],
      ['cleared option, flag on', null, true, true],
      ['legacy, flag off', 'legacy', false, true],
      ['latest, flag on', 'latest', true, false],
    ] as const)(
      'returns the expected value for %s',
      (_, compatibilityMode, isFlagOn, expected) => {
        expect(
          isKeepV4ResponseFormatOn(
            growthbookWithFlag(isFlagOn),
            compatibilityMode,
          ),
        ).toBe(expected)
      },
    )
  })

  describe('isStandardisedEmailTemplateOn', () => {
    const growthbookWithFlag = (isOn: boolean) =>
      ({ getFeatureValue: jest.fn(() => isOn) }) as never

    it.each([
      ['no option, flag off', undefined, false, false],
      ['no option, flag on', undefined, true, true],
      ['cleared option, flag off', null, false, false],
      ['legacy, flag on', 'legacy', true, false],
      ['latest, flag off', 'latest', false, true],
    ] as const)(
      'returns the expected value for %s',
      (_, compatibilityMode, isFlagOn, expected) => {
        expect(
          isStandardisedEmailTemplateOn(
            growthbookWithFlag(isFlagOn),
            compatibilityMode,
          ),
        ).toBe(expected)
      },
    )
  })
})
