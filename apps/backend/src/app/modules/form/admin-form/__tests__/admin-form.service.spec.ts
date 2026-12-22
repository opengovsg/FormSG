/* eslint-disable @typescript-eslint/ban-ts-comment */
import { generateDefaultField } from '__tests__/unit/backend/helpers/generate-form-data'
import { PresignedPost } from '@aws-sdk/s3-presigned-post'
import { ObjectId } from 'bson'
import {
  CONDITIONAL_ROUTING_EMAILS_OPTIONS_MISSING_ERROR_MESSAGE,
  CONDITIONAL_ROUTING_INVALID_CSV_FORMAT_ERROR_MESSAGE,
  FORM_WHITELIST_CONTAINS_EMPTY_ROWS_ERROR_MESSAGE,
  FORM_WHITELIST_SETTING_CONTAINS_DUPLICATES_ERROR_MESSAGE,
  FORM_WHITELIST_SETTING_CONTAINS_INVALID_FORMAT_SUBMITTERID_ERROR_MESSAGE,
} from 'formsg-shared/constants/errors'
import { VALID_UPLOAD_FILE_TYPES } from 'formsg-shared/constants/file'
import { MAX_SAVED_VIEWS } from 'formsg-shared/constants/form'
import {
  AdminDashboardFormMetaDto,
  BasicField,
  CorppassAttribute,
  CustomFormLogo,
  DropdownFieldBase,
  DuplicateFormBodyDto,
  FieldCreateDto,
  FieldUpdateDto,
  FormAuthType,
  FormColorTheme,
  FormEndPage,
  FormLogoState,
  FormResponseMode,
  FormSavedView,
  FormSettings,
  FormStartPage,
  FormStatus,
  LogicDto,
  LogicType,
  MyInfoAttribute,
  PaymentChannel,
  PaymentType,
  SettingsUpdateDto,
  WorkflowType,
} from 'formsg-shared/types'
import {
  FormWorkflowStepConditional,
  FormWorkflowStepDynamic,
  FormWorkflowStepStatic,
} from 'formsg-shared/types/form/workflow'
import { Workspace } from 'formsg-shared/types/workspace'
import {
  EncryptedStringsMessageContent,
  EncryptedStringsMessageContentWithMyPrivateKey,
} from 'formsg-shared/utils/crypto'
import { assignIn, cloneDeep, merge, omit, pick } from 'lodash'
import mongoose, { ClientSession } from 'mongoose'
import { err, errAsync, ok, okAsync } from 'neverthrow'

import { aws } from 'src/app/config/config'
import { uenConfig } from 'src/app/config/features/uen.config'
import getAgencyModel from 'src/app/models/agency.server.model'
import getFormModel, {
  getEmailFormModel,
  getEncryptedFormModel,
  getMultirespondentFormModel,
} from 'src/app/models/form.server.model'
import getFormWhitelistSubmitterIdsModel from 'src/app/models/form_whitelist.server.model'
import { getWorkspaceModel } from 'src/app/models/workspace.server.model'
import {
  ApplicationError,
  DatabaseConflictError,
  DatabaseError,
  DatabasePayloadSizeError,
  DatabaseValidationError,
  MalformedParametersError,
} from 'src/app/modules/core/core.errors'
import { MissingUserError } from 'src/app/modules/user/user.errors'
import * as UserService from 'src/app/modules/user/user.service'
import { CreatePresignedPostError, s3Operations } from 'src/app/utils/aws-s3'
import { formatErrorRecoveryMessage } from 'src/app/utils/handle-mongo-error'
import { EditFieldActions } from 'src/shared/constants'
import {
  FormFieldSchema,
  FormLogicSchema,
  IEmailFormSchema,
  IFormDocument,
  IFormSchema,
  IPopulatedEncryptedForm,
  IPopulatedForm,
  IPopulatedMultirespondentForm,
  IUserSchema,
  PickDuplicateForm,
} from 'src/types'
import { EditFormFieldParams } from 'src/types/api'
import { IMultirespondentFormSchema } from 'src/types/form'

import {
  FormNotFoundError,
  FormOpenToResponsesError,
  LogicNotFoundError,
  TransferOwnershipError,
} from '../../form.errors'
import {
  EditFieldError,
  FieldNotFoundError,
  FormChangedWhileEditingError,
  InvalidCollaboratorError,
  InvalidFileTypeError,
  SavedViewLimitError,
  SavedViewNotFoundError,
} from '../admin-form.errors'
import * as AdminFormService from '../admin-form.service'
import { OverrideProps } from '../admin-form.types'
import * as AdminFormUtils from '../admin-form.utils'

const FormModel = getFormModel(mongoose)
const EmailFormModel = getEmailFormModel(mongoose)
const EncryptFormModel = getEncryptedFormModel(mongoose)
const MultirespondentFormModel = getMultirespondentFormModel(mongoose)
const AgencyModel = getAgencyModel(mongoose)
const WorkspaceModel = getWorkspaceModel(mongoose)
const FormWhitelistedSubmitterIdsModel =
  getFormWhitelistSubmitterIdsModel(mongoose)

jest.mock('src/app/modules/user/user.service')
const MockUserService = jest.mocked(UserService)

describe('admin-form.service', () => {
  beforeEach(async () => {
    jest.clearAllMocks()
  })

  describe('getDashboardForms', () => {
    it('should return list of forms user is authorized to view', async () => {
      // Arrange
      const mockUserId = 'mockUserId'
      const mockUser = {
        email: 'MOCK_EMAIL@example.com',
        _id: mockUserId,
      } as IUserSchema
      const mockDashboardForms = [
        {
          admin: {},
          title: 'test form 1',
          _id: 'any',
          responseMode: FormResponseMode.Email,
        },
        {
          admin: {},
          title: 'test form 2',
          _id: 'any2',
          responseMode: FormResponseMode.Encrypt,
        },
      ] as AdminDashboardFormMetaDto[]
      // Mock user admin success.
      MockUserService.findUserById.mockReturnValueOnce(
        okAsync(mockUser as IUserSchema),
      )
      const getSpy = jest
        .spyOn(FormModel, 'getMetaByUserIdOrEmail')
        .mockResolvedValueOnce(mockDashboardForms)

      // Act
      const actualResult = await AdminFormService.getDashboardForms(mockUserId)

      // Assert
      expect(getSpy).toHaveBeenCalledWith(mockUserId, mockUser.email)
      expect(actualResult.isOk()).toEqual(true)
      expect(actualResult._unsafeUnwrap()).toEqual(mockDashboardForms)
    })

    it('should return MissingUserError when user with userId does not exist', async () => {
      // Arrange
      const expectedError = new MissingUserError('not found')
      MockUserService.findUserById.mockReturnValueOnce(errAsync(expectedError))

      // Act
      const actualResult = await AdminFormService.getDashboardForms('any')

      // Assert
      expect(actualResult.isErr()).toEqual(true)
      // Error should passthrough.
      expect(actualResult._unsafeUnwrapErr()).toEqual(expectedError)
    })

    it('should return DatabaseError when error occurs whilst querying the database', async () => {
      // Arrange
      const mockUserId = 'mockUserId'
      const mockUser = {
        email: 'MOCK_EMAIL@example.com',
        _id: mockUserId,
      } as IUserSchema
      // Mock user admin success.
      MockUserService.findUserById.mockReturnValueOnce(
        okAsync(mockUser as IUserSchema),
      )
      const getSpy = jest
        .spyOn(FormModel, 'getMetaByUserIdOrEmail')
        .mockRejectedValueOnce(new Error('some error'))

      // Act
      const actualResult = await AdminFormService.getDashboardForms(mockUserId)

      // Assert
      expect(getSpy).toHaveBeenCalledWith(mockUserId, mockUser.email)
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toEqual(new DatabaseError())
    })
  })

  describe('createPresignedPostUrlForImages', () => {
    it('should successfully create presigned POST URL', async () => {
      // Arrange
      const expectedPresignedPostUrl: PresignedPost = {
        fields: {
          'X-Amz-Signature': 'some-amz-signature',
          Policy: 'some policy',
        },
        url: 'some url',
      }
      // Mock external service success.
      const s3Spy = jest
        .spyOn(s3Operations, 'createPresignedPost')
        .mockResolvedValueOnce(expectedPresignedPostUrl)

      // Act
      const actualResult =
        await AdminFormService.createPresignedPostUrlForImages({
          fileId: 'any id',
          fileMd5Hash: 'any hash',
          fileType: VALID_UPLOAD_FILE_TYPES[0],
        })

      // Assert
      // Check that the correct bucket was used.
      expect(s3Spy).toHaveBeenCalledWith(
        expect.objectContaining({ Bucket: aws.imageS3Bucket }),
      )
      expect(actualResult.isOk()).toEqual(true)
      expect(actualResult._unsafeUnwrap()).toEqual(expectedPresignedPostUrl)
    })

    it('should return InvalidFileTypeError when given file type is not supported', async () => {
      // Arrange
      const invalidFileType = 'something'
      expect(VALID_UPLOAD_FILE_TYPES.includes(invalidFileType)).toEqual(false)

      // Act
      const actualResult =
        await AdminFormService.createPresignedPostUrlForImages({
          fileId: 'any id',
          fileMd5Hash: 'any hash',
          fileType: invalidFileType,
        })

      // Assert
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toEqual(
        new InvalidFileTypeError(
          `"${invalidFileType}" is not a supported file type`,
        ),
      )
    })

    it('should return CreatePresignedPostError when error occurs whilst creating presigned POST URL', async () => {
      // Arrange
      // Mock external service failure.
      const s3Spy = jest
        .spyOn(s3Operations, 'createPresignedPost')
        .mockRejectedValueOnce(new Error('boom'))

      // Act
      const actualResult =
        await AdminFormService.createPresignedPostUrlForImages({
          fileId: 'any id',
          fileMd5Hash: 'any hash',
          fileType: VALID_UPLOAD_FILE_TYPES[0],
        })

      // Assert
      // Check that the correct bucket was used.
      expect(s3Spy).toHaveBeenCalledWith(
        expect.objectContaining({ Bucket: aws.imageS3Bucket }),
      )
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toEqual(
        new CreatePresignedPostError('Error occurred whilst uploading file'),
      )
    })
  })

  describe('createPresignedPostUrlForLogos', () => {
    it('should successfully create presigned POST URL', async () => {
      // Arrange
      const expectedPresignedPostUrl: PresignedPost = {
        fields: {
          'X-Amz-Signature': 'some-amz-signature',
          Policy: 'some policy',
        },
        url: 'some url',
      }
      // Mock external service success.
      const s3Spy = jest
        .spyOn(s3Operations, 'createPresignedPost')
        .mockResolvedValueOnce(expectedPresignedPostUrl)

      // Act
      const actualResult =
        await AdminFormService.createPresignedPostUrlForLogos({
          fileId: 'any id',
          fileMd5Hash: 'any hash',
          fileType: VALID_UPLOAD_FILE_TYPES[0],
        })

      // Assert
      // Check that the correct bucket was used.
      expect(s3Spy).toHaveBeenCalledWith(
        expect.objectContaining({ Bucket: aws.logoS3Bucket }),
      )
      expect(actualResult.isOk()).toEqual(true)
      expect(actualResult._unsafeUnwrap()).toEqual(expectedPresignedPostUrl)
    })

    it('should return InvalidFileTypeError when given file type is not supported', async () => {
      // Arrange
      const invalidFileType = 'something'
      expect(VALID_UPLOAD_FILE_TYPES.includes(invalidFileType)).toEqual(false)

      // Act
      const actualResult =
        await AdminFormService.createPresignedPostUrlForLogos({
          fileId: 'any id',
          fileMd5Hash: 'any hash',
          fileType: invalidFileType,
        })

      // Assert
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toEqual(
        new InvalidFileTypeError(
          `"${invalidFileType}" is not a supported file type`,
        ),
      )
    })

    it('should return CreatePresignedPostError when error occurs whilst creating presigned POST URL', async () => {
      // Arrange
      // Mock external service failure.
      const s3Spy = jest
        .spyOn(s3Operations, 'createPresignedPost')
        .mockRejectedValueOnce(new Error('boom'))

      // Act
      const actualResult =
        await AdminFormService.createPresignedPostUrlForLogos({
          fileId: 'any id',
          fileMd5Hash: 'any hash',
          fileType: VALID_UPLOAD_FILE_TYPES[0],
        })

      // Assert
      // Check that the correct bucket was used.
      expect(s3Spy).toHaveBeenCalledWith(
        expect.objectContaining({ Bucket: aws.logoS3Bucket }),
      )
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toEqual(
        new CreatePresignedPostError('Error occurred whilst uploading file'),
      )
    })
  })

  describe('archiveForm', () => {
    it('should true when form is successfully archived', async () => {
      // Arrange
      const mockArchivedForm = {
        _id: new ObjectId(),
        admin: new ObjectId(),
        status: FormStatus.Archived,
      } as IEmailFormSchema
      const mockArchiveFn = jest.fn().mockResolvedValue(mockArchivedForm)
      const mockInitialForm = {
        archive: mockArchiveFn,
      } as unknown as IPopulatedForm

      // Act
      const actual = await AdminFormService.archiveForm(mockInitialForm)

      // Assert
      expect(actual.isOk()).toEqual(true)
      expect(actual._unsafeUnwrap()).toEqual(mockArchivedForm)
    })

    it('should return DatabaseError if any database errors occur', async () => {
      // Arrange
      const mockErrorString = 'database went wrong something'
      const mockArchiveFn = jest
        .fn()
        .mockRejectedValue(new Error(mockErrorString))
      const mockInitialForm = {
        archive: mockArchiveFn,
      } as unknown as IPopulatedForm

      // Act
      const actual = await AdminFormService.archiveForm(mockInitialForm)

      // Assert
      expect(actual.isErr()).toEqual(true)
      expect(actual._unsafeUnwrapErr()).toEqual(
        new DatabaseError(formatErrorRecoveryMessage(mockErrorString)),
      )
    })
  })

  describe('duplicateForm', () => {
    const MOCK_NEW_ADMIN_ID = new ObjectId().toHexString()
    const MOCK_VALID_FORM = {
      _id: new ObjectId(),
      admin: new ObjectId(),
      endPage: {
        buttonLink: 'original form endpage link',
      },
      startPage: {
        logo: {
          state: FormLogoState.Custom,
          fileId: 'some file_id',
          fileName: 'some file name',
          fileSizeInBytes: 10000,
        } as CustomFormLogo,
      },
    } as unknown as IFormDocument
    const MOCK_EMAIL_OVERRIDE_PARAMS: DuplicateFormBodyDto = {
      responseMode: FormResponseMode.Email,
      title: 'mock new title',
      emails: ['mockExample@example.com'],
    }
    const MOCK_ENCRYPT_OVERRIDE_PARAMS: DuplicateFormBodyDto = {
      responseMode: FormResponseMode.Encrypt,
      title: 'mock new title',
      publicKey: 'some public key',
      emails: ['mockExample@example.com'],
    }

    const createMockForm = (expectedParams: OverrideProps) =>
      merge({}, MOCK_VALID_FORM, {
        getDuplicateParams: jest.fn().mockReturnValue(expectedParams),
      }) as IFormDocument

    describe('mrf workflow duplication', () => {
      afterEach(() => {
        jest.clearAllMocks()
      })

      const EMAIL_FIELD_ID = 'emailFieldId'
      const DROPDOWN_FIELD_ID = 'dropdownFieldId'
      const DROPDOWN_FIELD_OPTIONS_TO_RECIPIENTS_MAP = {
        'Option 1': ['option1@example.com'],
        'Option 2': ['option2@example.com'],
      }
      const MOCK_MRF_FORM_FIELDS = [
        {
          _id: 'shortTextFieldId',
          fieldType: BasicField.ShortText,
          title: 'Text Field',
        },
        {
          _id: 'yesNoFieldId',
          fieldType: BasicField.YesNo,
          title: 'YesNo Field',
        },
        {
          _id: EMAIL_FIELD_ID,
          fieldType: BasicField.Email,
          title: 'Email Field',
        },
        {
          _id: DROPDOWN_FIELD_ID,
          fieldType: BasicField.Dropdown,
          title: 'Dropdown Field',
          optionsToRecipientsMap: DROPDOWN_FIELD_OPTIONS_TO_RECIPIENTS_MAP,
        },
      ]
      const ORIGINAL_STATIC_STEP_EMAILS = [
        'original@example.com',
        'original2@example.com',
      ]
      const MOCK_MRF_WORKFLOW = [
        {
          _id: 'step1',
          workflow_type: WorkflowType.Static,
          emails: ORIGINAL_STATIC_STEP_EMAILS,
          edit: ['shortTextFieldId', 'emailFieldId'],
          step_name: 'Static Step',
        },
        {
          _id: 'step2',
          workflow_type: WorkflowType.Dynamic,
          field: 'emailFieldId',
          edit: ['dropdownFieldId'],
          step_name: 'Dynamic Step',
        },
        {
          _id: 'step3',
          workflow_type: WorkflowType.Conditional,
          conditional_field: 'dropdownFieldId',
          edit: ['yesNoFieldId'],
          step_name: 'Conditional Step',
        },
      ]
      const MOCK_MRF_FORM = {
        ...MOCK_VALID_FORM,
        responseMode: FormResponseMode.Multirespondent,
        workflow: MOCK_MRF_WORKFLOW,
        form_fields: MOCK_MRF_FORM_FIELDS,
      } as unknown as IPopulatedMultirespondentForm

      const MOCK_OVERRIDE_EMAILS = [
        'replaced1@example.com',
        'replaced2@example.com',
      ]

      const NO_OVERRIDE_EMAILS_OPTS = {}
      const OVERRIDE_EMAILS_OPTS = {
        overrideEmails: MOCK_OVERRIDE_EMAILS,
      }

      const OVERRIDE_PARAMS: DuplicateFormBodyDto = {
        responseMode: FormResponseMode.Multirespondent,
        title: 'Duplicated MRF Form',
        publicKey: 'duplicated public key',
      }

      it('for static workflow step, should not replace destination email if override emails is not provided', async () => {
        // Arrange
        const mockNewAdminId = new ObjectId().toHexString()
        const isolatedFormFields = cloneDeep(MOCK_MRF_FORM_FIELDS)
        const isolatedWorkflow = cloneDeep(MOCK_MRF_WORKFLOW)
        const mockForm = {
          ...MOCK_MRF_FORM,
          getDuplicateParams: jest.fn().mockReturnValue({
            admin: mockNewAdminId,
            responseMode: FormResponseMode.Multirespondent,
            title: 'Duplicated MRF Form',
            publicKey: 'duplicated public key',
            form_fields: isolatedFormFields,
            workflow: isolatedWorkflow,
          }),
        } as unknown as IFormDocument

        const createSpy = jest
          .spyOn(FormModel, 'create')
          .mockResolvedValueOnce(mockForm as never)

        // Act
        const result = await AdminFormService.duplicateForm(
          mockForm,
          mockNewAdminId,
          OVERRIDE_PARAMS,
          NO_OVERRIDE_EMAILS_OPTS,
        )

        // Assert
        expect(result.isOk()).toBe(true)

        const duplicatedForm = createSpy.mock.calls[0][0] as PickDuplicateForm
        const staticStep = (duplicatedForm as IMultirespondentFormSchema)
          .workflow[0] as FormWorkflowStepStatic
        expect(staticStep.emails).toEqual(ORIGINAL_STATIC_STEP_EMAILS)
      })

      it('for static workflow step, should replace step email with override emails if override emails is provided', async () => {
        // Arrange
        const mockNewAdminId = new ObjectId().toHexString()
        const isolatedFormFields = cloneDeep(MOCK_MRF_FORM_FIELDS)
        const isolatedWorkflow = cloneDeep(MOCK_MRF_WORKFLOW)
        const mockForm = {
          ...MOCK_MRF_FORM,
          getDuplicateParams: jest.fn().mockReturnValue({
            admin: mockNewAdminId,
            responseMode: FormResponseMode.Multirespondent,
            title: 'Duplicated MRF Form',
            publicKey: 'duplicated public key',
            form_fields: isolatedFormFields,
            workflow: isolatedWorkflow,
          }),
        } as unknown as IFormDocument

        const createSpy = jest
          .spyOn(FormModel, 'create')
          .mockResolvedValueOnce(mockForm as never)

        // Act
        const result = await AdminFormService.duplicateForm(
          mockForm,
          mockNewAdminId,
          OVERRIDE_PARAMS,
          OVERRIDE_EMAILS_OPTS,
        )

        // Assert
        expect(result.isOk()).toBe(true)

        const duplicatedForm = createSpy.mock.calls[0][0] as PickDuplicateForm
        const staticStep = (duplicatedForm as IMultirespondentFormSchema)
          .workflow[0] as FormWorkflowStepStatic

        expect(staticStep.emails).toEqual(MOCK_OVERRIDE_EMAILS)
      })

      it('for dynamic workflow step, should not replace email field id when override emails is provided', async () => {
        // Arrange
        const mockNewAdminId = new ObjectId().toHexString()
        const isolatedFormFields = cloneDeep(MOCK_MRF_FORM_FIELDS)
        const isolatedWorkflow = cloneDeep(MOCK_MRF_WORKFLOW)
        const mockForm = {
          ...MOCK_MRF_FORM,
          getDuplicateParams: jest.fn().mockReturnValue({
            admin: mockNewAdminId,
            responseMode: FormResponseMode.Multirespondent,
            title: 'Duplicated MRF Form',
            publicKey: 'duplicated public key',
            form_fields: isolatedFormFields,
            workflow: isolatedWorkflow,
          }),
        } as unknown as IFormDocument

        const createSpy = jest
          .spyOn(FormModel, 'create')
          .mockResolvedValueOnce(mockForm as never)

        // Act
        const result = await AdminFormService.duplicateForm(
          mockForm,
          mockNewAdminId,
          OVERRIDE_PARAMS,
          OVERRIDE_EMAILS_OPTS,
        )

        // Assert
        expect(result.isOk()).toBe(true)

        const duplicatedForm = createSpy.mock.calls[0][0] as PickDuplicateForm
        const dynamicStep = (duplicatedForm as IMultirespondentFormSchema)
          .workflow[1] as FormWorkflowStepDynamic

        expect(dynamicStep.field).toEqual(EMAIL_FIELD_ID)
      })

      it('for dynamic workflow step, should not replace email field id when override emails is not provided', async () => {
        // Arrange
        const mockNewAdminId = new ObjectId().toHexString()
        const isolatedFormFields = cloneDeep(MOCK_MRF_FORM_FIELDS)
        const isolatedWorkflow = cloneDeep(MOCK_MRF_WORKFLOW)
        const mockForm = {
          ...MOCK_MRF_FORM,
          getDuplicateParams: jest.fn().mockReturnValue({
            admin: mockNewAdminId,
            responseMode: FormResponseMode.Multirespondent,
            title: 'Duplicated MRF Form',
            publicKey: 'duplicated public key',
            form_fields: isolatedFormFields,
            workflow: isolatedWorkflow,
          }),
        } as unknown as IFormDocument

        const createSpy = jest
          .spyOn(FormModel, 'create')
          .mockResolvedValueOnce(mockForm as never)

        // Act
        const result = await AdminFormService.duplicateForm(
          mockForm,
          mockNewAdminId,
          OVERRIDE_PARAMS,
          NO_OVERRIDE_EMAILS_OPTS,
        )

        // Assert
        expect(result.isOk()).toBe(true)

        const duplicatedForm = createSpy.mock.calls[0][0] as PickDuplicateForm
        const dynamicStep = (duplicatedForm as IMultirespondentFormSchema)
          .workflow[1] as FormWorkflowStepDynamic
        expect(dynamicStep.field).toEqual(EMAIL_FIELD_ID)
      })

      it('for conditional workflow step, should not replace dropdown field id and optionsToRecipientsMap is changed when override emails is provided', async () => {
        // Arrange
        const mockNewAdminId = new ObjectId().toHexString()
        const isolatedFormFields = cloneDeep(MOCK_MRF_FORM_FIELDS)
        const isolatedWorkflow = cloneDeep(MOCK_MRF_WORKFLOW)
        const mockForm = {
          ...MOCK_MRF_FORM,
          getDuplicateParams: jest.fn().mockReturnValue({
            admin: mockNewAdminId,
            responseMode: FormResponseMode.Multirespondent,
            title: 'Duplicated MRF Form',
            publicKey: 'duplicated public key',
            form_fields: isolatedFormFields,
            workflow: isolatedWorkflow,
          }),
        } as unknown as IFormDocument

        const createSpy = jest
          .spyOn(FormModel, 'create')
          .mockResolvedValueOnce(mockForm as never)

        // Act
        const result = await AdminFormService.duplicateForm(
          mockForm,
          mockNewAdminId,
          OVERRIDE_PARAMS,
          OVERRIDE_EMAILS_OPTS,
        )

        // Assert
        expect(result.isOk()).toBe(true)

        const duplicatedForm = createSpy.mock.calls[0][0] as PickDuplicateForm
        const conditionalStep = (duplicatedForm as IMultirespondentFormSchema)
          .workflow[2] as FormWorkflowStepConditional
        expect(conditionalStep.conditional_field).toEqual(DROPDOWN_FIELD_ID)

        const duplicatedDropdownField = (
          duplicatedForm as IMultirespondentFormSchema
        ).form_fields?.find(
          (field) => field._id.toString() === DROPDOWN_FIELD_ID,
        ) as DropdownFieldBase
        const duplicatedDropdownFieldOptionsToRecipientsMap =
          duplicatedDropdownField?.optionsToRecipientsMap
        expect(duplicatedDropdownFieldOptionsToRecipientsMap).not.toEqual(
          DROPDOWN_FIELD_OPTIONS_TO_RECIPIENTS_MAP,
        )
        const expectedMap = {
          'Option 1': OVERRIDE_EMAILS_OPTS.overrideEmails,
          'Option 2': OVERRIDE_EMAILS_OPTS.overrideEmails,
        }
        expect(duplicatedDropdownFieldOptionsToRecipientsMap).toEqual(
          expectedMap,
        )
      })

      it('for conditional workflow step, should not replace dropdown field id and optionsToRecipientsMap is not changed when override emails is not provided', async () => {
        // Arrange
        const isolatedFormFields = cloneDeep(MOCK_MRF_FORM_FIELDS)
        const isolatedWorkflow = cloneDeep(MOCK_MRF_WORKFLOW)
        const mockNewAdminId = new ObjectId().toHexString()
        const mockForm = {
          ...MOCK_MRF_FORM,
          getDuplicateParams: jest.fn().mockReturnValue({
            admin: mockNewAdminId,
            responseMode: FormResponseMode.Multirespondent,
            title: 'Duplicated MRF Form',
            publicKey: 'duplicated public key',
            form_fields: isolatedFormFields,
            workflow: isolatedWorkflow,
          }),
        } as unknown as IFormDocument

        const createSpy = jest
          .spyOn(FormModel, 'create')
          .mockResolvedValueOnce(mockForm as never)

        // Act
        const result = await AdminFormService.duplicateForm(
          mockForm,
          mockNewAdminId,
          OVERRIDE_PARAMS,
          NO_OVERRIDE_EMAILS_OPTS,
        )

        // Assert
        expect(result.isOk()).toBe(true)
        const duplicatedForm = createSpy.mock.calls[0][0] as PickDuplicateForm
        const conditionalStep = (duplicatedForm as IMultirespondentFormSchema)
          .workflow[2] as FormWorkflowStepConditional
        expect(conditionalStep.conditional_field).toEqual(DROPDOWN_FIELD_ID)
        const duplicatedDropdownField = (
          duplicatedForm as IMultirespondentFormSchema
        ).form_fields?.find(
          (field) => field._id.toString() === DROPDOWN_FIELD_ID,
        ) as DropdownFieldBase

        const duplicatedDropdownFieldOptionsToRecipientsMap =
          duplicatedDropdownField?.optionsToRecipientsMap
        expect(duplicatedDropdownFieldOptionsToRecipientsMap).toEqual(
          DROPDOWN_FIELD_OPTIONS_TO_RECIPIENTS_MAP,
        )
      })

      describe('with login on a later step', () => {
        const MYINFO_FIELD = {
          _id: 'myInfoNameFieldId',
          fieldType: BasicField.ShortText,
          title: 'Name',
          myInfo: { attr: MyInfoAttribute.Name },
        }
        const MOCK_STEP_LOGIN_FORM = {
          ...MOCK_MRF_FORM,
          authType: FormAuthType.NIL,
          form_fields: [...MOCK_MRF_FORM_FIELDS, MYINFO_FIELD],
          workflow: [
            MOCK_MRF_WORKFLOW[0],
            {
              ...MOCK_MRF_WORKFLOW[1],
              edit: [MYINFO_FIELD._id],
              auth: { auth_type: FormAuthType.MyInfo },
            },
          ],
        }
        const makeMockForm = (source: object) =>
          ({
            ...source,
            getDuplicateParams: jest.fn().mockReturnValue({}),
          }) as unknown as IFormDocument

        it('should refuse to duplicate into storage mode', async () => {
          const createSpy = jest.spyOn(FormModel, 'create')

          const result = await AdminFormService.duplicateForm(
            makeMockForm(MOCK_STEP_LOGIN_FORM),
            new ObjectId().toHexString(),
            MOCK_ENCRYPT_OVERRIDE_PARAMS,
          )

          expect(result._unsafeUnwrapErr()).toEqual(
            new MalformedParametersError(
              AdminFormService.LATER_STEP_LOGIN_DUPLICATE_MODE_ERROR,
            ),
          )
          expect(createSpy).not.toHaveBeenCalled()
        })

        it.each([
          ['as a multi-respondent form', MOCK_STEP_LOGIN_FORM, OVERRIDE_PARAMS],
          [
            'into storage mode when later steps have no login',
            MOCK_MRF_FORM,
            MOCK_ENCRYPT_OVERRIDE_PARAMS,
          ],
        ])('should duplicate %s', async (_, source, overrideParams) => {
          const mockForm = makeMockForm(source)
          jest
            .spyOn(FormModel, 'create')
            .mockResolvedValueOnce(mockForm as never)

          const result = await AdminFormService.duplicateForm(
            mockForm,
            new ObjectId().toHexString(),
            overrideParams,
          )

          expect(result.isOk()).toBe(true)
        })
      })
    })

    it('should successfully duplicate form', async () => {
      // Arrange
      const mockNewAdminId = new ObjectId().toHexString()
      const expectedParams: PickDuplicateForm & OverrideProps = {
        admin: MOCK_NEW_ADMIN_ID,
        ...MOCK_ENCRYPT_OVERRIDE_PARAMS,
      }
      const mockForm = createMockForm(expectedParams)

      // Mock util return
      const expectedOverrideProps = { title: 'new title' } as OverrideProps
      jest
        .spyOn(AdminFormUtils, 'processDuplicateOverrideProps')
        .mockReturnValueOnce(expectedOverrideProps)
      const expectedForm = createMockForm(expectedOverrideProps)
      const createSpy = jest
        .spyOn(FormModel, 'create')
        .mockResolvedValueOnce(expectedForm as never)

      // Act
      const actualResult = await AdminFormService.duplicateForm(
        mockForm,
        mockNewAdminId,
        MOCK_EMAIL_OVERRIDE_PARAMS,
      )

      // Assert
      expect(actualResult.isOk()).toEqual(true)
      expect(actualResult._unsafeUnwrap()).toEqual(expectedForm)
      expect(createSpy).toHaveBeenCalledWith(expectedParams)
      expect(mockForm.getDuplicateParams).toHaveBeenCalledWith({
        ...expectedOverrideProps,
        // Should now have start page set to default
        startPage: {
          logo: {
            state: FormLogoState.Default,
          },
        },
      })
    })

    // primary functionality of workspace transaction is tested in 'createForm'
    it('should use form to workspace transaction if duplicating form to workspace', async () => {
      // Arrange
      const mockWorkspaceId = new ObjectId().toHexString()
      const mockNewAdminId = new ObjectId().toHexString()
      const expectedParams: PickDuplicateForm & OverrideProps = {
        admin: MOCK_NEW_ADMIN_ID,
        ...MOCK_ENCRYPT_OVERRIDE_PARAMS,
      }
      const mockForm = createMockForm(expectedParams)

      // Mock util return
      const expectedOverrideProps = { title: 'new title' } as OverrideProps
      jest
        .spyOn(AdminFormUtils, 'processDuplicateOverrideProps')
        .mockReturnValueOnce(expectedOverrideProps)
      const expectedForm = createMockForm(expectedOverrideProps)
      const createFormInWorkspaceTransactionSpy = jest
        .spyOn(AdminFormService, 'createFormInWorkspaceTransaction')
        .mockResolvedValueOnce(expectedForm as never)

      // Act
      const actualResult = await AdminFormService.duplicateForm(
        mockForm,
        mockNewAdminId,
        MOCK_EMAIL_OVERRIDE_PARAMS,
        { workspaceId: mockWorkspaceId },
      )

      // Assert
      expect(actualResult.isOk()).toEqual(true)
      expect(actualResult._unsafeUnwrap()).toEqual(expectedForm)
      expect(createFormInWorkspaceTransactionSpy).toHaveBeenCalledWith(
        expectedParams,
        mockWorkspaceId,
      )
      expect(mockForm.getDuplicateParams).toHaveBeenCalledWith({
        ...expectedOverrideProps,
        // Should now have start page set to default
        startPage: {
          logo: {
            state: FormLogoState.Default,
          },
        },
      })
    })

    it('should omit buttonLink if original form link is to the form itself', async () => {
      // Arrange
      const mockNewAdminId = new ObjectId().toHexString()
      const expectedParams: PickDuplicateForm & OverrideProps = {
        admin: MOCK_NEW_ADMIN_ID,
        ...omit(MOCK_ENCRYPT_OVERRIDE_PARAMS, 'isTemplate'),
      }
      const mockForm = merge({}, MOCK_VALID_FORM, {
        endPage: {
          // Legacy: buttonLink is hashed link.
          buttonLink: `#!/${MOCK_VALID_FORM._id}`,
        },
        getDuplicateParams: jest.fn().mockReturnValue(expectedParams),
      }) as IFormDocument

      // Mock util return
      const expectedOverrideProps = {
        endPage: { buttonLink: 'has button link' },
      } as OverrideProps
      jest
        .spyOn(AdminFormUtils, 'processDuplicateOverrideProps')
        .mockReturnValueOnce(expectedOverrideProps)
      const expectedForm = createMockForm(expectedOverrideProps)
      const createSpy = jest
        .spyOn(FormModel, 'create')
        .mockResolvedValueOnce(expectedForm as never)

      // Act
      const actualResult = await AdminFormService.duplicateForm(
        mockForm,
        mockNewAdminId,
        MOCK_EMAIL_OVERRIDE_PARAMS,
      )

      // Assert
      expect(actualResult.isOk()).toEqual(true)
      expect(actualResult._unsafeUnwrap()).toEqual(expectedForm)
      expect(createSpy).toHaveBeenCalledWith(expectedParams)
      expect(mockForm.getDuplicateParams).toHaveBeenCalledWith({
        // No more button link.
        endPage: {},
        startPage: {
          logo: {
            state: FormLogoState.Default,
          },
        },
      })
    })

    it('should return DatabaseError if error occurred during the duplication', async () => {
      // Arrange
      const mockNewAdminId = new ObjectId().toHexString()
      const expectedParams: PickDuplicateForm & OverrideProps = {
        admin: MOCK_NEW_ADMIN_ID,
        ...omit(MOCK_ENCRYPT_OVERRIDE_PARAMS, 'isTemplate'),
      }
      const mockForm = createMockForm(expectedParams)

      const mockErrorString = 'something went wrong!'
      const createSpy = jest
        .spyOn(FormModel, 'create')
        .mockRejectedValueOnce(new Error(mockErrorString) as never)
      // Mock util return
      const expectedOverrideProps = { title: 'new title' } as OverrideProps
      jest
        .spyOn(AdminFormUtils, 'processDuplicateOverrideProps')
        .mockReturnValueOnce(expectedOverrideProps)

      // Act
      const actualResult = await AdminFormService.duplicateForm(
        mockForm,
        mockNewAdminId,
        MOCK_EMAIL_OVERRIDE_PARAMS,
      )

      // Assert
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toEqual(
        new DatabaseError(formatErrorRecoveryMessage(mockErrorString)),
      )
      expect(createSpy).toHaveBeenCalledWith(expectedParams)
      expect(mockForm.getDuplicateParams).toHaveBeenCalledWith({
        ...expectedOverrideProps,
        // Should now have start page set to default
        startPage: {
          logo: {
            state: FormLogoState.Default,
          },
        },
      })
    })
  })

  describe('transferFormOwnership', () => {
    const MOCK_NEW_OWNER_EMAIL = 'random@example.com'
    const MOCK_CURRENT_OWNER = {
      _id: new ObjectId(),
      email: 'someemail@example.com',
    } as IUserSchema
    const MOCK_NEW_OWNER = {
      _id: new ObjectId(),
      email: MOCK_NEW_OWNER_EMAIL,
    } as IUserSchema

    it('should return updated form with new owner successfully', async () => {
      // Arrange
      const expectedPopulateResult = {
        title: 'mock populated form',
      } as IPopulatedForm

      const mockUpdatedForm = {
        _id: new ObjectId(),
        admin: MOCK_CURRENT_OWNER,
        emails: [MOCK_NEW_OWNER_EMAIL],
        responseMode: FormResponseMode.Email,
        title: 'some mock form',
        populate: jest.fn().mockResolvedValue(expectedPopulateResult),
      } as unknown as IFormSchema

      const mockValidForm = {
        title: 'some mock form',
        admin: MOCK_CURRENT_OWNER,
        transferOwner: jest.fn().mockResolvedValue(mockUpdatedForm),
      } as unknown as IPopulatedForm

      MockUserService.findUserById.mockReturnValueOnce(
        okAsync(MOCK_CURRENT_OWNER),
      )
      MockUserService.findUserByEmail.mockReturnValueOnce(
        okAsync(MOCK_NEW_OWNER),
      )

      // Act
      const actualResult = await AdminFormService.transferFormOwnership(
        mockValidForm,
        MOCK_NEW_OWNER_EMAIL,
      )

      // Assert
      expect(actualResult.isOk()).toEqual(true)
      expect(actualResult._unsafeUnwrap()).toEqual(expectedPopulateResult)
      expect(mockValidForm.transferOwner).toHaveBeenCalledWith(
        MOCK_CURRENT_OWNER,
        MOCK_NEW_OWNER,
      )
      expect(mockUpdatedForm.populate).toHaveBeenCalled()
    })

    it('should return TransferOwnershipError when new owner cannot be found in the database', async () => {
      // Arrange
      MockUserService.findUserById.mockReturnValueOnce(
        okAsync(MOCK_CURRENT_OWNER),
      )
      // Mock unable to retrieve new owner.
      MockUserService.findUserByEmail.mockReturnValueOnce(
        errAsync(new MissingUserError()),
      )
      const mockValidForm = {
        title: 'some mock form',
        admin: MOCK_CURRENT_OWNER,
        transferOwner: jest.fn(),
      } as unknown as IPopulatedForm

      // Act
      const actualResult = await AdminFormService.transferFormOwnership(
        mockValidForm,
        MOCK_NEW_OWNER_EMAIL,
      )

      // Assert
      expect(actualResult.isErr()).toEqual(true)
      // Messaging should have been overridden.
      expect(actualResult._unsafeUnwrapErr()).toEqual(
        new TransferOwnershipError(
          `${MOCK_NEW_OWNER.email} must have logged in once before being added as Owner`,
        ),
      )
      expect(mockValidForm.transferOwner).not.toHaveBeenCalled()
    })

    it('should return MissingUserError when current form owner cannot be found in the database', async () => {
      // Arrange
      const mockValidForm = {
        title: 'some mock form',
        admin: MOCK_CURRENT_OWNER,
        transferOwner: jest.fn(),
      } as unknown as IPopulatedForm
      MockUserService.findUserById.mockReturnValueOnce(
        errAsync(new MissingUserError()),
      )

      // Act
      const actualResult = await AdminFormService.transferFormOwnership(
        mockValidForm,
        MOCK_NEW_OWNER_EMAIL,
      )

      // Assert
      expect(actualResult.isErr()).toEqual(true)
      // Messaging should have been overridden.
      expect(actualResult._unsafeUnwrapErr()).toEqual(new MissingUserError())
      expect(mockValidForm.transferOwner).not.toHaveBeenCalled()
    })

    it('should return DatabaseError when database error occurs whilst retrieving current form owner', async () => {
      // Arrange
      const mockValidForm = {
        title: 'some mock form',
        admin: MOCK_CURRENT_OWNER,
        transferOwner: jest.fn(),
      } as unknown as IPopulatedForm
      MockUserService.findUserById.mockReturnValueOnce(
        errAsync(new DatabaseError()),
      )

      // Act
      const actualResult = await AdminFormService.transferFormOwnership(
        mockValidForm,
        MOCK_NEW_OWNER_EMAIL,
      )

      // Assert
      expect(actualResult.isErr()).toEqual(true)
      // Messaging should have been overridden.
      expect(actualResult._unsafeUnwrapErr()).toEqual(new DatabaseError())
      expect(mockValidForm.transferOwner).not.toHaveBeenCalled()
    })

    it('should return DatabaseError when database error occurs whilst retrieving new owner', async () => {
      // Arrange
      MockUserService.findUserById.mockReturnValueOnce(
        okAsync(MOCK_CURRENT_OWNER),
      )
      MockUserService.findUserByEmail.mockReturnValueOnce(
        errAsync(new DatabaseError()),
      )
      const mockValidForm = {
        title: 'some mock form',
        admin: MOCK_CURRENT_OWNER,
        transferOwner: jest.fn(),
      } as unknown as IPopulatedForm

      // Act
      const actualResult = await AdminFormService.transferFormOwnership(
        mockValidForm,
        MOCK_NEW_OWNER_EMAIL,
      )

      // Assert
      expect(actualResult.isErr()).toEqual(true)
      // Messaging should have been overridden.
      expect(actualResult._unsafeUnwrapErr()).toEqual(new DatabaseError())
      expect(mockValidForm.transferOwner).not.toHaveBeenCalled()
    })

    it('should return TransferOwnershipError when new owner is same as current owner', async () => {
      // Arrange
      MockUserService.findUserById.mockReturnValueOnce(
        okAsync(MOCK_CURRENT_OWNER),
      )
      const mockValidForm = {
        title: 'some mock form',
        admin: MOCK_CURRENT_OWNER,
        transferOwner: jest.fn(),
      } as unknown as IPopulatedForm

      // Act
      const actualResult = await AdminFormService.transferFormOwnership(
        mockValidForm,
        // Should trigger error since new owner email is the same as current.
        MOCK_CURRENT_OWNER.email,
      )

      // Assert
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toEqual(
        new TransferOwnershipError('You are already the owner of this form'),
      )
      expect(mockValidForm.transferOwner).not.toHaveBeenCalled()
      expect(MockUserService.findUserByEmail).not.toHaveBeenCalled()
    })

    it('should return DatabaseError when database error occurs during populating the updated form', async () => {
      // Arrange
      const mockPopulateErrorStr = 'population failed!'
      const mockUpdatedForm = {
        _id: new ObjectId(),
        admin: MOCK_CURRENT_OWNER,
        emails: [MOCK_NEW_OWNER_EMAIL],
        responseMode: FormResponseMode.Email,
        title: 'some mock form',
        populate: jest.fn().mockRejectedValue(new Error(mockPopulateErrorStr)),
      } as unknown as IFormSchema

      const mockValidForm = {
        title: 'some mock form',
        admin: MOCK_CURRENT_OWNER,
        transferOwner: jest.fn().mockResolvedValue(mockUpdatedForm),
      } as unknown as IPopulatedForm

      MockUserService.findUserById.mockReturnValueOnce(
        okAsync(MOCK_CURRENT_OWNER),
      )
      MockUserService.findUserByEmail.mockReturnValueOnce(
        okAsync(MOCK_NEW_OWNER),
      )

      // Act
      const actualResult = await AdminFormService.transferFormOwnership(
        mockValidForm,
        MOCK_NEW_OWNER_EMAIL,
      )

      // Assert
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toEqual(
        new DatabaseError(formatErrorRecoveryMessage(mockPopulateErrorStr)),
      )
      expect(mockValidForm.transferOwner).toHaveBeenCalledWith(
        MOCK_CURRENT_OWNER,
        MOCK_NEW_OWNER,
      )
      expect(mockUpdatedForm.populate).toHaveBeenCalled()
    })
  })

  describe('createForm', () => {
    const withCreationDefaults = <T>(formParams: T) => ({
      ...formParams,
      isSaveDraftEnabled: true,
    })

    it('should successfully create form', async () => {
      // Arrange
      const formParams: Parameters<typeof AdminFormService.createForm>[0] = {
        title: 'create form title',
        admin: new ObjectId().toHexString(),
        responseMode: FormResponseMode.Email,
        emails: 'example@example.com',
      }
      const expectedForm = {
        _id: new ObjectId(),
        ...formParams,
      } as IFormSchema
      const createSpy = jest
        .spyOn(FormModel, 'create')
        .mockResolvedValueOnce(expectedForm as never)

      // Act
      const actualResult = await AdminFormService.createForm(formParams)

      // Assert
      expect(actualResult._unsafeUnwrap()).toEqual(expectedForm)
      expect(createSpy).toHaveBeenCalledWith(withCreationDefaults(formParams))
    })

    it('should start a new form with JSON for email notifications off when asked to', async () => {
      // Arrange
      const formParams: Parameters<typeof AdminFormService.createForm>[0] = {
        title: 'create form title',
        admin: new ObjectId().toHexString(),
        responseMode: FormResponseMode.Encrypt,
      }
      const createSpy = jest
        .spyOn(FormModel, 'create')
        .mockResolvedValueOnce({ _id: new ObjectId(), ...formParams } as never)
      // Act
      await AdminFormService.createForm(formParams, undefined, true)

      // Assert
      expect(createSpy).toHaveBeenCalledWith(
        expect.objectContaining({ isEmailJsonDisabled: true }),
      )
    })

    it('should return DatabaseValidationError on invalid form params whilst creating form', async () => {
      // Arrange
      const formParams: Parameters<typeof AdminFormService.createForm>[0] = {
        title: 'create form title',
        admin: new ObjectId().toHexString(),
        responseMode: FormResponseMode.Encrypt,
        publicKey: 'some key',
      }
      const createSpy = jest
        .spyOn(FormModel, 'create')

        // @ts-ignore
        .mockRejectedValueOnce(new mongoose.Error.ValidationError() as never)

      // Act
      const actualResult = await AdminFormService.createForm(formParams)

      // Assert
      expect(actualResult._unsafeUnwrapErr()).toBeInstanceOf(
        DatabaseValidationError,
      )
      expect(createSpy).toHaveBeenCalledWith(withCreationDefaults(formParams))
    })

    it('should return DatabaseConflictError on mongoose version error', async () => {
      // Arrange
      const formParams: Parameters<typeof AdminFormService.createForm>[0] = {
        title: 'create form title',
        admin: new ObjectId().toHexString(),
        responseMode: FormResponseMode.Encrypt,
        publicKey: 'some key',
      }
      const createSpy = jest.spyOn(FormModel, 'create').mockRejectedValueOnce(
        // @ts-ignore
        new mongoose.Error.VersionError({}, 1, ['none']) as never,
      )

      // Act
      const actualResult = await AdminFormService.createForm(formParams)

      // Assert
      expect(actualResult._unsafeUnwrapErr()).toBeInstanceOf(
        DatabaseConflictError,
      )
      expect(createSpy).toHaveBeenCalledWith(withCreationDefaults(formParams))
    })

    it('should return DatabasePayloadError on form size error', async () => {
      // Arrange
      const formParams: Parameters<typeof AdminFormService.createForm>[0] = {
        title: 'create form title',
        admin: new ObjectId().toHexString(),
        responseMode: FormResponseMode.Encrypt,
        publicKey: 'some key',
      }
      const mockErrorString = 'some payload size error'
      const expectedError = Object.assign(new Error(mockErrorString), {
        name: 'FormSizeError',
      })
      const createSpy = jest
        .spyOn(FormModel, 'create')
        .mockRejectedValueOnce(expectedError as never)

      // Act
      const actualResult = await AdminFormService.createForm(formParams)

      // Assert
      expect(actualResult._unsafeUnwrapErr()).toEqual(
        new DatabasePayloadSizeError(
          formatErrorRecoveryMessage(mockErrorString),
        ),
      )
      expect(createSpy).toHaveBeenCalledWith(withCreationDefaults(formParams))
    })

    it('should return DatabaseError on database error whilst creating form', async () => {
      // Arrange
      const formParams: Parameters<typeof AdminFormService.createForm>[0] = {
        title: 'create form title',
        admin: new ObjectId().toHexString(),
        responseMode: FormResponseMode.Encrypt,
        publicKey: 'some key',
      }
      const mockErrorString = 'no'
      const createSpy = jest
        .spyOn(FormModel, 'create')
        .mockRejectedValueOnce(new Error(mockErrorString) as never)

      // Act
      const actualResult = await AdminFormService.createForm(formParams)

      // Assert
      expect(actualResult._unsafeUnwrapErr()).toEqual(
        new DatabaseError(formatErrorRecoveryMessage(mockErrorString)),
      )
      expect(createSpy).toHaveBeenCalledWith(withCreationDefaults(formParams))
    })

    // Creating into Workspace tests
    it('should use form to workspace transaction if workspaceId is given', async () => {
      // Arrange
      const mockWorkspaceId = new ObjectId().toHexString()
      const formParams: Parameters<typeof AdminFormService.createForm>[0] = {
        title: 'create form title',
        admin: new ObjectId().toHexString(),
        responseMode: FormResponseMode.Email,
        emails: 'example@example.com',
      }
      const expectedForm = {
        _id: new ObjectId(),
        ...formParams,
      } as IFormSchema

      // We directly test the processing of form creation into a workspace
      // circumventing .withTransaction() in createFormInWorkspaceTransaction which is untestable
      const createFormInWorkspaceTransactionSpy = jest
        .spyOn(AdminFormService, 'createFormInWorkspaceTransaction')
        .mockImplementationOnce((formParams, workspaceId) =>
          AdminFormService.processCreateFormInWorkspace(
            formParams,
            workspaceId,
            null as unknown as ClientSession,
          ),
        )

      const createSpy = jest
        .spyOn(FormModel, 'create')
        .mockResolvedValueOnce([expectedForm] as never)
      const addFormIdsToWorkspaceSpy = jest
        .spyOn(WorkspaceModel, 'addFormIdsToWorkspace')
        .mockResolvedValueOnce(null as unknown as Workspace)

      // Act
      const actualResult = await AdminFormService.createForm(
        formParams,
        mockWorkspaceId,
      )

      // Assert
      expect(actualResult._unsafeUnwrap()).toEqual(expectedForm)
      expect(createFormInWorkspaceTransactionSpy).toHaveBeenCalledWith(
        withCreationDefaults(formParams),
        mockWorkspaceId,
      )
      expect(createSpy).toHaveBeenCalledWith(
        [withCreationDefaults(formParams)],
        { session: null },
      )
      expect(addFormIdsToWorkspaceSpy).toHaveBeenCalledWith({
        workspaceId: mockWorkspaceId,
        formIds: [expectedForm._id],
        session: null,
      })
    })

    it('should return DatabaseError on database error whilst creating form in a workspace', async () => {
      // Arrange
      const mockWorkspaceId = new ObjectId().toHexString()
      const formParams: Parameters<typeof AdminFormService.createForm>[0] = {
        title: 'create form title',
        admin: new ObjectId().toHexString(),
        responseMode: FormResponseMode.Email,
        emails: 'example@example.com',
      }
      const createFormInWorkspaceTransactionSpy = jest
        .spyOn(AdminFormService, 'createFormInWorkspaceTransaction')
        .mockImplementationOnce((formParams, workspaceId) =>
          AdminFormService.processCreateFormInWorkspace(
            formParams,
            workspaceId,
            null as unknown as ClientSession,
          ),
        )
      const mockErrorString = 'no'
      const createSpy = jest
        .spyOn(FormModel, 'create')
        .mockRejectedValueOnce(new Error(mockErrorString) as never)

      // Act
      const actualResult = await AdminFormService.createForm(
        formParams,
        mockWorkspaceId,
      )

      // Assert
      expect(actualResult._unsafeUnwrapErr()).toEqual(
        new DatabaseError(formatErrorRecoveryMessage(mockErrorString)),
      )
      expect(createFormInWorkspaceTransactionSpy).toHaveBeenCalledWith(
        withCreationDefaults(formParams),
        mockWorkspaceId,
      )
      expect(createSpy).toHaveBeenCalledWith(
        [withCreationDefaults(formParams)],
        { session: null },
      )
    })

    it('should return DatabaseError on database error whilst moving form into a workspace', async () => {
      // Arrange
      const mockWorkspaceId = new ObjectId().toHexString()
      const formParams: Parameters<typeof AdminFormService.createForm>[0] = {
        title: 'create form title',
        admin: new ObjectId().toHexString(),
        responseMode: FormResponseMode.Email,
        emails: 'example@example.com',
      }
      const expectedForm = {
        _id: new ObjectId(),
        ...formParams,
      } as IFormSchema
      const createFormInWorkspaceTransactionSpy = jest
        .spyOn(AdminFormService, 'createFormInWorkspaceTransaction')
        .mockImplementationOnce((formParams, workspaceId) =>
          AdminFormService.processCreateFormInWorkspace(
            formParams,
            workspaceId,
            null as unknown as ClientSession,
          ),
        )

      const createSpy = jest
        .spyOn(FormModel, 'create')
        .mockResolvedValueOnce([expectedForm] as never)
      const mockErrorString = 'no'
      const addFormIdsToWorkspaceSpy = jest
        .spyOn(WorkspaceModel, 'addFormIdsToWorkspace')
        .mockRejectedValueOnce(new Error(mockErrorString) as never)

      // Act
      const actualResult = await AdminFormService.createForm(
        formParams,
        mockWorkspaceId,
      )

      // Assert
      expect(actualResult._unsafeUnwrapErr()).toEqual(
        new DatabaseError(formatErrorRecoveryMessage(mockErrorString)),
      )
      expect(createFormInWorkspaceTransactionSpy).toHaveBeenCalledWith(
        withCreationDefaults(formParams),
        mockWorkspaceId,
      )
      expect(createSpy).toHaveBeenCalledWith(
        [withCreationDefaults(formParams)],
        { session: null },
      )
      expect(addFormIdsToWorkspaceSpy).toHaveBeenCalledWith({
        workspaceId: mockWorkspaceId,
        formIds: [expectedForm._id],
        session: null,
      })
    })

    it('should not pin a webhook format on creation', async () => {
      // Arrange
      const formParams: Parameters<typeof AdminFormService.createForm>[0] = {
        title: 'create form title',
        admin: new ObjectId().toHexString(),
        responseMode: FormResponseMode.Email,
        emails: 'example@example.com',
        webhook: { url: 'https://example.com', isRetryEnabled: false },
      }
      const expectedForm = {
        _id: new ObjectId(),
        ...formParams,
      } as IFormSchema
      const createSpy = jest
        .spyOn(FormModel, 'create')
        .mockResolvedValueOnce(expectedForm as never)

      // Act
      const actualResult = await AdminFormService.createForm(formParams)

      // Assert
      expect(actualResult._unsafeUnwrap()).toEqual(expectedForm)
      expect(createSpy).toHaveBeenCalledWith(withCreationDefaults(formParams))
    })

    it('should not override an explicitly provided webhookFormat on creation', async () => {
      // Arrange
      const formParams: Parameters<typeof AdminFormService.createForm>[0] = {
        title: 'create form title',
        admin: new ObjectId().toHexString(),
        responseMode: FormResponseMode.Email,
        emails: 'example@example.com',
        webhook: {
          url: 'https://example.com',
          isRetryEnabled: false,
          webhookFormat: 'v4',
        },
      }
      const expectedForm = {
        _id: new ObjectId(),
        ...formParams,
      } as IFormSchema
      const createSpy = jest
        .spyOn(FormModel, 'create')
        .mockResolvedValueOnce(expectedForm as never)

      // Act
      const actualResult = await AdminFormService.createForm(formParams)

      // Assert
      expect(actualResult._unsafeUnwrap()).toEqual(expectedForm)
      expect(createSpy).toHaveBeenCalledWith(withCreationDefaults(formParams))
    })

    it('should drop logins a request puts on workflow steps', async () => {
      // Arrange
      const step = {
        _id: new ObjectId().toHexString(),
        workflow_type: WorkflowType.Static,
        emails: ['example@example.com'],
        edit: [],
      }
      const formParams = {
        title: 'create form title',
        admin: new ObjectId().toHexString(),
        responseMode: FormResponseMode.Multirespondent,
        publicKey: 'some key',
        workflow: [
          { ...step, auth: { auth_type: FormAuthType.MyInfo } },
          {
            ...step,
            _id: new ObjectId().toHexString(),
            auth: { auth_type: FormAuthType.CP, esrvc_id: 'MOCK-ESRVC' },
          },
        ],
      } as Parameters<typeof AdminFormService.createForm>[0]
      const createSpy = jest
        .spyOn(FormModel, 'create')
        .mockResolvedValueOnce({ _id: new ObjectId() } as never)

      // Act
      const actualResult = await AdminFormService.createForm(formParams)

      // Assert
      expect(actualResult.isOk()).toBe(true)
      const created = createSpy.mock.calls[0][0] as {
        workflow: Record<string, unknown>[]
      }
      expect(created.workflow).toHaveLength(2)
      created.workflow.forEach((createdStep) =>
        expect(createdStep).not.toHaveProperty('auth'),
      )
      expect(created.workflow[0]).toEqual(step)
    })
  })

  describe('editFormFields', () => {
    const MOCK_UPDATED_FORM = {
      _id: new ObjectId(),
      admin: new ObjectId(),
      form_fields: [
        generateDefaultField(BasicField.Email),
        generateDefaultField(BasicField.Mobile),
        generateDefaultField(BasicField.Dropdown),
      ],
    } as unknown as IPopulatedForm

    const MOCK_INTIAL_FORM = jest.mocked({
      _id: MOCK_UPDATED_FORM._id,
      admin: MOCK_UPDATED_FORM.admin,
      form_fields: [
        generateDefaultField(BasicField.Email),
        generateDefaultField(BasicField.Mobile),
      ],
      save: jest.fn().mockResolvedValue(MOCK_UPDATED_FORM),
    } as unknown as IPopulatedForm)

    it('should return updated form', async () => {
      // Arrange
      const newField = generateDefaultField(BasicField.Dropdown)
      const mockUpdatedFields = [...MOCK_INTIAL_FORM.form_fields, newField]
      const updateSpy = jest
        .spyOn(AdminFormUtils, 'getUpdatedFormFields')
        .mockReturnValueOnce(ok(mockUpdatedFields))

      const createParams: EditFormFieldParams = {
        action: { name: EditFieldActions.Create },
        field: newField,
      }

      // Act
      const actualResult = await AdminFormService.editFormFields(
        MOCK_INTIAL_FORM,
        createParams,
      )

      // Assert
      expect(actualResult._unsafeUnwrap()).toEqual(MOCK_UPDATED_FORM)
      expect(updateSpy).toHaveBeenCalledTimes(1)
      expect(MOCK_INTIAL_FORM.save).toHaveBeenCalledTimes(1)
    })

    it('should return EditFieldError without updating when invalid updates are being formed on form fields', async () => {
      // Arrange
      // Update service function should return error.
      const mockError = new EditFieldError('invalid update to field')
      const updateSpy = jest
        .spyOn(AdminFormUtils, 'getUpdatedFormFields')
        .mockReturnValueOnce(err(mockError))

      const reorderParams: EditFormFieldParams = {
        action: { name: EditFieldActions.Reorder, position: 2 },
        field: cloneDeep(MOCK_INTIAL_FORM.form_fields[1]),
      }

      // Act
      const actualResult = await AdminFormService.editFormFields(
        MOCK_INTIAL_FORM,
        reorderParams,
      )

      // Assert
      expect(actualResult._unsafeUnwrapErr()).toEqual(mockError)
      expect(updateSpy).toHaveBeenCalledTimes(1)
      expect(MOCK_INTIAL_FORM.save).not.toHaveBeenCalled()
    })

    it('should return DatabaseError when error occurs during saving of form', async () => {
      // Arrange
      const [, ...mockUpdatedFields] = MOCK_INTIAL_FORM.form_fields
      const updateSpy = jest
        .spyOn(AdminFormUtils, 'getUpdatedFormFields')
        .mockReturnValueOnce(ok(mockUpdatedFields))
      // Mock database save error.

      // @ts-ignore
      const mockError = new mongoose.Error.VersionError({}, 1, ['none'])
      MOCK_INTIAL_FORM.save.mockRejectedValueOnce(mockError as never)

      const deleteParams: EditFormFieldParams = {
        action: { name: EditFieldActions.Delete },
        field: cloneDeep(MOCK_INTIAL_FORM.form_fields[0]),
      }

      // Act
      const actualResult = await AdminFormService.editFormFields(
        MOCK_INTIAL_FORM,
        deleteParams,
      )

      // Assert
      expect(actualResult._unsafeUnwrapErr()).toBeInstanceOf(
        DatabaseConflictError,
      )
      expect(updateSpy).toHaveBeenCalledTimes(1)
      expect(MOCK_INTIAL_FORM.save).toHaveBeenCalledTimes(1)
    })
  })

  describe('updateForm', () => {
    const MOCK_UPDATED_FORM = {
      _id: new ObjectId(),
      admin: new ObjectId(),
      status: FormStatus.Private,
      form_fields: [
        generateDefaultField(BasicField.Mobile),
        generateDefaultField(BasicField.Dropdown),
      ],
    } as unknown as IPopulatedForm

    const MOCK_INITIAL_FORM = jest.mocked({
      _id: MOCK_UPDATED_FORM._id,
      admin: MOCK_UPDATED_FORM.admin,
      status: FormStatus.Public,
      form_fields: MOCK_UPDATED_FORM.form_fields,
      save: jest.fn().mockResolvedValue(MOCK_UPDATED_FORM),
    } as unknown as IPopulatedForm)

    it('should successfully update given form keys', async () => {
      // Arrange
      const formUpdateParams: Parameters<
        typeof AdminFormService.updateForm
      >[1] = {
        status: FormStatus.Private,
      }

      // Act
      const actualResult = await AdminFormService.updateForm(
        MOCK_INITIAL_FORM,
        formUpdateParams,
      )

      // Assert
      expect(actualResult._unsafeUnwrap()).toEqual(MOCK_UPDATED_FORM)
      // .save should have been called with updated form.
      expect(MOCK_INITIAL_FORM.save.mock.instances[0]).toEqual(
        assignIn(cloneDeep(MOCK_INITIAL_FORM), formUpdateParams),
      )
      expect(MOCK_INITIAL_FORM.save).toHaveBeenCalledTimes(1)
    })

    it('should return DatabaseError when error occurs whilst updating form', async () => {
      // Arrange
      const formUpdateParams: Parameters<
        typeof AdminFormService.updateForm
      >[1] = {
        esrvcId: 'MOCK-ESRVCID',
      }
      // Mock database failure.
      MOCK_INITIAL_FORM.save.mockRejectedValueOnce(
        new Error('some error') as never,
      )

      // Act
      const actualResult = await AdminFormService.updateForm(
        MOCK_INITIAL_FORM,
        formUpdateParams,
      )

      // Assert
      expect(actualResult._unsafeUnwrapErr()).toBeInstanceOf(DatabaseError)
      // .save should have been called with updated form.
      expect(MOCK_INITIAL_FORM.save.mock.instances[0]).toEqual(
        assignIn(cloneDeep(MOCK_INITIAL_FORM), formUpdateParams),
      )
      expect(MOCK_INITIAL_FORM.save).toHaveBeenCalledTimes(1)
    })
  })

  describe('updateFormSettings', () => {
    const MOCK_UPDATED_SETTINGS = {
      authType: FormAuthType.NIL,
      isSaveDraftEnabled: true,
      hasCaptcha: false,
      inactiveMessage: 'some inactive message',
      status: FormStatus.Private,
      submissionLimit: 42069,
      title: 'new title',
      webhook: {
        url: '',
        isRetryEnabled: false,
      },
    } as FormSettings

    const MOCK_UPDATED_FORM = {
      ...MOCK_UPDATED_SETTINGS,
      responseMode: FormResponseMode.Encrypt,
      publicKey: 'some public key',
      getSettings: jest.fn().mockReturnValue(MOCK_UPDATED_SETTINGS),
    } as unknown as IFormDocument

    const MOCK_EMAIL_FORM = jest.mocked({
      _id: new ObjectId(),
      status: FormStatus.Public,
      responseMode: FormResponseMode.Email,
    } as unknown as IPopulatedForm)
    const MOCK_ENCRYPT_FORM = jest.mocked({
      _id: new ObjectId(),
      status: FormStatus.Public,
      responseMode: FormResponseMode.Encrypt,
      payments_channel: {
        channel: PaymentChannel.Unconnected,
        target_account_id: '',
        publishable_key: '',
        payment_methods: [],
      },
      payments_field: {
        enabled: false,
        description: '',
        name: '',
        amount_cents: 0,
        min_amount: 0,
        max_amount: 0,
        payment_type: PaymentType.Products,
        global_min_amount_override: 0,
        gst_enabled: true,
        products: [],
        products_meta: {
          multi_product: false,
        },
      },
      isSaveDraftEnabled: false,
      getSettings: jest.fn(),
    } as unknown as IPopulatedForm)
    const MOCK_MULTIRESPONDENT_FORM = jest.mocked({
      _id: new ObjectId(),
      status: FormStatus.Public,
      responseMode: FormResponseMode.Multirespondent,
    } as unknown as IPopulatedMultirespondentForm)

    const EMAIL_UPDATE_SPY = jest
      .spyOn(EmailFormModel, 'findOneAndUpdate')

      // @ts-ignore
      .mockReturnValue({
        exec: jest.fn().mockResolvedValue(MOCK_UPDATED_FORM),
      })
    const ENCRYPT_UPDATE_SPY = jest
      .spyOn(EncryptFormModel, 'findOneAndUpdate')

      // @ts-ignore
      .mockReturnValue({
        exec: jest.fn().mockResolvedValue(MOCK_UPDATED_FORM),
      })
    const MULTIRESPONDENT_UPDATE_SPY = jest
      .spyOn(MultirespondentFormModel, 'findOneAndUpdate')

      // @ts-ignore
      .mockReturnValue({
        exec: jest.fn().mockResolvedValue(MOCK_UPDATED_FORM),
      })

    beforeEach(() => jest.clearAllMocks())

    it('allows closing a form even if its stored identity configuration is invalid', async () => {
      const result = await AdminFormService.updateFormSettings(
        {
          ...MOCK_ENCRYPT_FORM,
          authType: FormAuthType.NIL,
          form_fields: [
            {
              fieldType: BasicField.Nric,
              myInfo: { attr: MyInfoAttribute.UinFin },
            },
          ],
        } as unknown as IPopulatedForm,
        { status: FormStatus.Private },
      )
      expect(result.isOk()).toBe(true)
      expect(ENCRYPT_UPDATE_SPY).toHaveBeenCalled()
    })

    it('should return updated form settings when successfully updating email form settings', async () => {
      // Arrange
      const settingsToUpdate: SettingsUpdateDto = {
        status: FormStatus.Private,
        title: 'new title',
      }

      // Act
      const actualResult = await AdminFormService.updateFormSettings(
        MOCK_EMAIL_FORM,
        settingsToUpdate,
      )

      // Assert
      expect(actualResult._unsafeUnwrap()).toEqual(MOCK_UPDATED_SETTINGS)
      expect(EMAIL_UPDATE_SPY).toHaveBeenCalledWith(
        { _id: MOCK_EMAIL_FORM._id },
        settingsToUpdate,
        { new: true, runValidators: true },
      )
      expect(MOCK_UPDATED_FORM.getSettings).toHaveBeenCalledTimes(1)
    })

    it('should return updated form settings when successfully updating multirespondent form settings', async () => {
      // Arrange
      const settingsToUpdate: SettingsUpdateDto = {
        isSaveDraftEnabled: false,
      }

      // Act
      const actualResult = await AdminFormService.updateFormSettings(
        MOCK_MULTIRESPONDENT_FORM,
        settingsToUpdate,
      )

      // Assert
      expect(actualResult._unsafeUnwrap()).toEqual(MOCK_UPDATED_SETTINGS)
      expect(MULTIRESPONDENT_UPDATE_SPY).toHaveBeenCalledWith(
        { _id: MOCK_MULTIRESPONDENT_FORM._id },
        settingsToUpdate,
        { new: true, runValidators: true },
      )
      expect(MOCK_UPDATED_FORM.getSettings).toHaveBeenCalledTimes(1)
    })

    it('should return updated form settings when successfully updating encrypt form settings', async () => {
      // Arrange
      const settingsToUpdate: SettingsUpdateDto = {
        webhook: {
          url: 'https://example.com',
        },
      }
      // Act
      const actualResult = await AdminFormService.updateFormSettings(
        MOCK_ENCRYPT_FORM,
        settingsToUpdate,
      )

      // Assert
      expect(actualResult._unsafeUnwrap()).toEqual(MOCK_UPDATED_SETTINGS)
      expect(ENCRYPT_UPDATE_SPY).toHaveBeenCalledWith(
        { _id: MOCK_ENCRYPT_FORM._id },
        // Should be dotified
        // Storage forms never get a pinned webhook format.
        { 'webhook.url': 'https://example.com' },
        { new: true, runValidators: true },
      )
      expect(MOCK_UPDATED_FORM.getSettings).toHaveBeenCalledTimes(1)
    })

    it('should return updated isSaveDraftEnabled when successfully updating encrypt form settings', async () => {
      // Arrange
      const settingsToUpdate: SettingsUpdateDto = {
        isSaveDraftEnabled: false,
      }

      // Act
      const actualResult = await AdminFormService.updateFormSettings(
        MOCK_ENCRYPT_FORM,
        settingsToUpdate,
      )

      // Assert
      expect(MOCK_ENCRYPT_FORM.isSaveDraftEnabled).toBeFalse()
      expect(actualResult._unsafeUnwrap()).toEqual(MOCK_UPDATED_SETTINGS)
      expect(ENCRYPT_UPDATE_SPY).toHaveBeenCalledWith(
        { _id: MOCK_ENCRYPT_FORM._id },
        settingsToUpdate,
        { new: true, runValidators: true },
      )
      expect(MOCK_UPDATED_FORM.getSettings).toHaveBeenCalledTimes(1)
    })

    it('should return DatabaseValidationError when validation error occurs whilst updating', async () => {
      // Arrange
      const settingsToUpdate: SettingsUpdateDto = {
        title: 'does not matter',
      }
      // Mock database error
      // @ts-ignore
      ENCRYPT_UPDATE_SPY.mockReturnValueOnce({
        exec: jest.fn().mockRejectedValue(
          // @ts-ignore
          new mongoose.Error.ValidationError({ errors: 'some error' }),
        ),
      })

      // Act
      const actualResult = await AdminFormService.updateFormSettings(
        MOCK_ENCRYPT_FORM,
        settingsToUpdate,
      )

      // Assert
      expect(actualResult._unsafeUnwrapErr()).toBeInstanceOf(
        DatabaseValidationError,
      )
      expect(ENCRYPT_UPDATE_SPY).toHaveBeenCalledWith(
        { _id: MOCK_ENCRYPT_FORM._id },
        settingsToUpdate,
        { new: true, runValidators: true },
      )
      expect(MOCK_UPDATED_FORM.getSettings).toHaveBeenCalledTimes(0)
    })

    it('should allow webhooks updates for MRF', async () => {
      const MOCK_MULTIRESPONDENT_FORM = jest.mocked({
        _id: new ObjectId(),
        status: FormStatus.Public,
        responseMode: FormResponseMode.Multirespondent,
      } as unknown as IPopulatedForm)
      const settingsToUpdate: SettingsUpdateDto = {
        webhook: {
          url: 'https://example.com',
        },
      }

      // Act
      const actualResult = await AdminFormService.updateFormSettings(
        MOCK_MULTIRESPONDENT_FORM,
        settingsToUpdate,
      )

      // Assert
      expect(actualResult._unsafeUnwrap()).toEqual(MOCK_UPDATED_SETTINGS)
      expect(MULTIRESPONDENT_UPDATE_SPY).toHaveBeenCalledWith(
        {
          _id: MOCK_MULTIRESPONDENT_FORM._id,
          'workflow.1': { $exists: false },
          'webhook.url': { $in: ['', null] },
          'webhook.webhookFormat': { $exists: false },
        },
        {
          'webhook.url': 'https://example.com',
          'webhook.webhookFormat': 'v1',
        },
        { new: true, runValidators: true },
      )
      expect(MOCK_UPDATED_FORM.getSettings).toHaveBeenCalledTimes(1)
    })

    it('should allow webhooks updates for encrypt form', async () => {
      const settingsToUpdate: SettingsUpdateDto = {
        webhook: {
          url: 'does not matter',
        },
      }

      // Act
      const actualResult = await AdminFormService.updateFormSettings(
        MOCK_ENCRYPT_FORM,
        settingsToUpdate,
      )

      // Assert
      expect(actualResult.isOk()).toBeTrue()
    })

    it('should not allow email updates for payment forms', async () => {
      // Arrange
      const settingsToUpdate: SettingsUpdateDto = {
        emails: ['test@example.com', 'test2@example.com'],
      }

      const PAYMENT_ENABLED_FORM_TYPE_1 = merge({}, MOCK_ENCRYPT_FORM, {
        payments_channel: {
          channel: PaymentChannel.Stripe,
        },
      })

      const PAYMENT_ENABLED_FORM_TYPE_2 = merge({}, MOCK_ENCRYPT_FORM, {
        payments_field: {
          enabled: true,
          amount_cents: 54.22,
          description: 'some payment',
          payment_type: null,
        },
      })

      // Act
      const actualResult = await AdminFormService.updateFormSettings(
        PAYMENT_ENABLED_FORM_TYPE_1,
        settingsToUpdate,
      )

      const actualResult2 = await AdminFormService.updateFormSettings(
        PAYMENT_ENABLED_FORM_TYPE_2,
        settingsToUpdate,
      )

      // Assert
      expect(actualResult.isErr()).toBeTrue()
      actualResult.mapErr((err) => {
        expect(err).toBeInstanceOf(MalformedParametersError)
      })

      expect(actualResult2.isErr()).toBeTrue()
      actualResult2.mapErr((err) => {
        expect(err).toBeInstanceOf(MalformedParametersError)
      })
    })

    it('should not allow isSingleSubmission update to true for payment forms', async () => {
      // Arrange
      const settingsToUpdate: SettingsUpdateDto = {
        isSingleSubmission: true,
      }

      // Act
      const PAYMENT_ENABLED_FORM_TYPE_1 = merge({}, MOCK_ENCRYPT_FORM, {
        payments_channel: {
          channel: PaymentChannel.Stripe,
        },
      })

      const PAYMENT_ENABLED_FORM_TYPE_2 = merge({}, MOCK_ENCRYPT_FORM, {
        payments_field: {
          enabled: true,
          amount_cents: 54.22,
          description: 'some payment',
          payment_type: null,
        },
      })

      // Assert
      const actualResult = await AdminFormService.updateFormSettings(
        PAYMENT_ENABLED_FORM_TYPE_1,
        settingsToUpdate,
      )

      const actualResult2 = await AdminFormService.updateFormSettings(
        PAYMENT_ENABLED_FORM_TYPE_2,
        settingsToUpdate,
      )

      expect(actualResult.isErr()).toBeTrue()
      actualResult.mapErr((err) => {
        expect(err).toBeInstanceOf(MalformedParametersError)
      })

      expect(actualResult2.isErr()).toBeTrue()
      actualResult2.mapErr((err) => {
        expect(err).toBeInstanceOf(MalformedParametersError)
      })
    })

    describe('payment-enabled multirespondent form', () => {
      const PAYMENT_ENABLED_MRF = jest.mocked({
        _id: new ObjectId(),
        status: FormStatus.Public,
        responseMode: FormResponseMode.Multirespondent,
        payments_field: { enabled: true },
      } as unknown as IPopulatedMultirespondentForm)

      const STRIPE_CONNECTED_MRF = jest.mocked({
        _id: new ObjectId(),
        status: FormStatus.Public,
        responseMode: FormResponseMode.Multirespondent,
        payments_channel: { channel: PaymentChannel.Stripe },
        payments_field: { enabled: false },
      } as unknown as IPopulatedMultirespondentForm)

      it.each([
        [
          'emails',
          { emails: ['test@example.com'] } satisfies SettingsUpdateDto,
        ],
        [
          'stepOneEmailNotificationFieldId',
          {
            stepOneEmailNotificationFieldId: new ObjectId().toHexString(),
          } as SettingsUpdateDto,
        ],
        [
          'isSingleSubmission',
          { isSingleSubmission: true } satisfies SettingsUpdateDto,
        ],
      ])(
        'should not allow %s update when payments are enabled',
        async (_name, settingsToUpdate) => {
          // Act
          const actualResult = await AdminFormService.updateFormSettings(
            PAYMENT_ENABLED_MRF,
            settingsToUpdate,
          )

          // Assert
          expect(actualResult.isErr()).toBeTrue()
          expect(actualResult._unsafeUnwrapErr()).toBeInstanceOf(
            MalformedParametersError,
          )
        },
      )

      it('should allow clearing emails when payments are enabled', async () => {
        // Arrange
        const settingsToUpdate: SettingsUpdateDto = { emails: [] }

        // Act
        const actualResult = await AdminFormService.updateFormSettings(
          PAYMENT_ENABLED_MRF,
          settingsToUpdate,
        )

        // Assert
        expect(actualResult.isOk()).toBeTrue()
      })

      it('should allow emails update on a Stripe-connected MRF with payments disabled', async () => {
        // Arrange: unlike encrypt mode, mere Stripe connection must not
        // freeze MRF notification settings.
        const settingsToUpdate: SettingsUpdateDto = {
          emails: ['test@example.com'],
        }

        // Act
        const actualResult = await AdminFormService.updateFormSettings(
          STRIPE_CONNECTED_MRF,
          settingsToUpdate,
        )

        // Assert
        expect(actualResult.isOk()).toBeTrue()
      })
    })

    it('should not allow set form to public when form is email mode and isForceConvertToStorageMode is true', async () => {
      // Arrange
      const settingsToUpdate: SettingsUpdateDto = {
        status: FormStatus.Public,
      }
      const emailForm = merge({}, MOCK_EMAIL_FORM, {
        responseMode: FormResponseMode.Email,
        isForceConvertToStorageMode: true,
      })

      // Act
      const actualResult = await AdminFormService.updateFormSettings(
        emailForm,
        settingsToUpdate,
      )

      // Assert
      expect(actualResult.isErr()).toBeTrue()
      actualResult.mapErr((err) => {
        expect(err).toBeInstanceOf(MalformedParametersError)
      })
    })

    it('should reject archiving through settings without writing to the database', async () => {
      // Arrange
      const settingsToUpdate: SettingsUpdateDto = {
        status: FormStatus.Archived,
      }

      // Act
      const actualResult = await AdminFormService.updateFormSettings(
        MOCK_ENCRYPT_FORM,
        settingsToUpdate,
      )

      // Assert
      expect(actualResult._unsafeUnwrapErr()).toBeInstanceOf(
        MalformedParametersError,
      )
      expect(EMAIL_UPDATE_SPY).not.toHaveBeenCalled()
      expect(ENCRYPT_UPDATE_SPY).not.toHaveBeenCalled()
      expect(MULTIRESPONDENT_UPDATE_SPY).not.toHaveBeenCalled()
    })

    it('should allow set form to public when form is storage mode even when isForceConvertToStorageMode is true', async () => {
      // Arrange
      const settingsToUpdate: SettingsUpdateDto = {
        status: FormStatus.Public,
      }
      const storageForm = merge({}, MOCK_ENCRYPT_FORM, {
        isForceConvertToStorageMode: true,
      })

      // Act
      const actualResult = await AdminFormService.updateFormSettings(
        storageForm,
        settingsToUpdate,
      )

      // Assert
      expect(actualResult.isOk()).toBeTrue()
      expect(actualResult._unsafeUnwrap()).toEqual(MOCK_UPDATED_SETTINGS)
      expect(ENCRYPT_UPDATE_SPY).toHaveBeenCalledWith(
        { _id: storageForm._id },
        settingsToUpdate,
        { new: true, runValidators: true },
      )
      expect(MOCK_UPDATED_FORM.getSettings).toHaveBeenCalledTimes(1)
    })

    describe('publish gate', () => {
      const FIELD_ID = new ObjectId().toHexString()

      const makeMrfForm = (status: FormStatus, workflow: unknown[]) =>
        jest.mocked({
          _id: new ObjectId(),
          status,
          responseMode: FormResponseMode.Multirespondent,
          form_fields: [
            { _id: FIELD_ID, fieldType: BasicField.ShortText, title: 'A' },
          ],
          workflow,
        } as unknown as IPopulatedForm)

      const firstStep = {
        workflow_type: WorkflowType.Static,
        emails: [],
        edit: [FIELD_ID],
      }
      const incompleteSecondStep = {
        workflow_type: WorkflowType.Static,
        emails: [],
        edit: [FIELD_ID],
      }

      it('should block publishing a form with an incomplete step', async () => {
        const actualResult = await AdminFormService.updateFormSettings(
          makeMrfForm(FormStatus.Private, [firstStep, incompleteSecondStep]),
          { status: FormStatus.Public } as FormSettings,
        )

        expect(actualResult.isErr()).toBeTrue()
        expect(actualResult._unsafeUnwrapErr()).toBeInstanceOf(
          MalformedParametersError,
        )
        expect(actualResult._unsafeUnwrapErr().message).toContain('step 2')
      })

      it.each<[string, unknown[], Partial<FormSettings>]>([
        [
          'a settings change that leaves the form private',
          [firstStep, incompleteSecondStep],
          { title: 'a new title' },
        ],
        [
          'publishing a complete workflow',
          [
            firstStep,
            { ...incompleteSecondStep, emails: ['someone@example.com'] },
          ],
          { status: FormStatus.Public },
        ],
        [
          'publishing a form with no workflow at all',
          [],
          { status: FormStatus.Public },
        ],
      ])('should not block %s', async (_name, workflow, settings) => {
        const actualResult = await AdminFormService.updateFormSettings(
          makeMrfForm(FormStatus.Private, workflow),
          settings as FormSettings,
        )

        expect(actualResult.isErr()).toBeFalse()
      })
    })

    describe('hasUsedGuidedMode is write-once', () => {
      const mrfForm = (hasUsedGuidedMode?: boolean) =>
        jest.mocked({
          _id: new ObjectId(),
          status: FormStatus.Private,
          responseMode: FormResponseMode.Multirespondent,
          workflow: [],
          hasUsedGuidedMode,
        } as unknown as IPopulatedForm)

      it('should record the flag the first time guided mode is switched on', async () => {
        const form = mrfForm(false)

        await AdminFormService.updateFormSettings(form, {
          hasUsedGuidedMode: true,
        } as FormSettings)

        expect(MULTIRESPONDENT_UPDATE_SPY).toHaveBeenCalledWith(
          { _id: form._id },
          { hasUsedGuidedMode: true },
          expect.anything(),
        )
      })

      it.each<[string, boolean | undefined, Partial<FormSettings>]>([
        ['it is already recorded', true, { hasUsedGuidedMode: true }],
        ['the update tries to clear it', true, { hasUsedGuidedMode: false }],
        [
          'the update tries to clear an unset flag',
          false,
          { hasUsedGuidedMode: false },
        ],
      ])('should drop the key when %s', async (_name, current, settings) => {
        const form = mrfForm(current)

        await AdminFormService.updateFormSettings(
          form,
          settings as FormSettings,
        )

        expect(MULTIRESPONDENT_UPDATE_SPY).toHaveBeenCalledWith(
          { _id: form._id },
          {},
          expect.anything(),
        )
      })

      it('should leave other settings alone while dropping the flag', async () => {
        const form = mrfForm(true)

        await AdminFormService.updateFormSettings(form, {
          title: 'a new title',
          hasUsedGuidedMode: false,
        } as FormSettings)

        expect(MULTIRESPONDENT_UPDATE_SPY).toHaveBeenCalledWith(
          { _id: form._id },
          { title: 'a new title' },
          expect.anything(),
        )
      })
    })

    describe('clearing a lapsed closeAt on manual reopen', () => {
      const AN_HOUR_AGO = new Date(Date.now() - 60 * 60 * 1000)
      const IN_AN_HOUR = new Date(Date.now() + 60 * 60 * 1000)

      const formWithCloseAt = (closeAt: Date | null) =>
        jest.mocked({
          _id: new ObjectId(),
          status: FormStatus.Private,
          responseMode: FormResponseMode.Email,
          closeAt,
        } as unknown as IPopulatedForm)

      it('should clear closeAt when reopening a form whose expiry has lapsed', async () => {
        const form = formWithCloseAt(AN_HOUR_AGO)

        await AdminFormService.updateFormSettings(form, {
          status: FormStatus.Public,
        })

        expect(EMAIL_UPDATE_SPY).toHaveBeenCalledWith(
          { _id: form._id },
          { status: FormStatus.Public, closeAt: null },
          expect.anything(),
        )
      })

      it('should keep a future closeAt when reopening, so a pre-scheduled expiry survives', async () => {
        const form = formWithCloseAt(IN_AN_HOUR)

        await AdminFormService.updateFormSettings(form, {
          status: FormStatus.Public,
        })

        expect(EMAIL_UPDATE_SPY).toHaveBeenCalledWith(
          { _id: form._id },
          { status: FormStatus.Public },
          expect.anything(),
        )
      })

      it('should not touch closeAt when the form has none', async () => {
        const form = formWithCloseAt(null)

        await AdminFormService.updateFormSettings(form, {
          status: FormStatus.Public,
        })

        expect(EMAIL_UPDATE_SPY).toHaveBeenCalledWith(
          { _id: form._id },
          { status: FormStatus.Public },
          expect.anything(),
        )
      })

      it('should respect a closeAt supplied in the same request over clearing it', async () => {
        const form = formWithCloseAt(AN_HOUR_AGO)
        const rescheduled = IN_AN_HOUR.toISOString() as never

        await AdminFormService.updateFormSettings(form, {
          status: FormStatus.Public,
          closeAt: rescheduled,
        })

        expect(EMAIL_UPDATE_SPY).toHaveBeenCalledWith(
          { _id: form._id },
          { status: FormStatus.Public, closeAt: rescheduled },
          expect.anything(),
        )
      })

      it('should not clear closeAt when closing a form rather than reopening it', async () => {
        const form = formWithCloseAt(AN_HOUR_AGO)

        await AdminFormService.updateFormSettings(form, {
          status: FormStatus.Private,
        })

        expect(EMAIL_UPDATE_SPY).toHaveBeenCalledWith(
          { _id: form._id },
          { status: FormStatus.Private },
          expect.anything(),
        )
      })

      it('should not clear closeAt when the update does not touch status', async () => {
        const form = formWithCloseAt(AN_HOUR_AGO)

        await AdminFormService.updateFormSettings(form, {
          title: 'a new title',
        })

        expect(EMAIL_UPDATE_SPY).toHaveBeenCalledWith(
          { _id: form._id },
          { title: 'a new title' },
          expect.anything(),
        )
      })
    })
  })

  describe('updateFormField', () => {
    it('should return updated form field', async () => {
      // Arrange
      const fieldToUpdate = generateDefaultField(BasicField.YesNo, {
        title: 'random title',
      })
      const mockNewField = {
        ...fieldToUpdate,
        title: 'new title',
      } as FieldUpdateDto

      const mockUpdatedForm = {
        title: 'some mock form',
        form_fields: [mockNewField],
      }
      const mockForm = {
        ...mockUpdatedForm,
        form_fields: [fieldToUpdate],
        updateFormFieldById: jest.fn().mockResolvedValue(mockUpdatedForm),
      } as unknown as IPopulatedForm

      // Act
      const actual = await AdminFormService.updateFormField(
        mockForm,
        fieldToUpdate._id,
        mockNewField,
      )

      // Assert
      expect(actual._unsafeUnwrap()).toEqual(mockNewField)
      expect(mockForm.updateFormFieldById).toHaveBeenCalledWith(
        fieldToUpdate._id,
        mockNewField,
      )
    })

    it('should return FieldNotFoundError when field update returns null', async () => {
      // Arrange
      const mockForm = {
        title: 'another mock form',
        form_fields: [],
        updateFormFieldById: jest.fn().mockResolvedValue(null),
      } as unknown as IPopulatedForm

      const invalidFieldId = new ObjectId().toHexString()
      const mockNewField = generateDefaultField(
        BasicField.Number,
      ) as FieldUpdateDto

      // Act
      const actual = await AdminFormService.updateFormField(
        mockForm,
        invalidFieldId,
        mockNewField,
      )

      // Assert
      expect(actual._unsafeUnwrapErr()).toEqual(new FieldNotFoundError())
    })

    it('should return DatabaseValidationError when field model update throws a validation error', async () => {
      // Arrange
      const mockForm = {
        title: 'another another mock form',
        form_fields: [],
        updateFormFieldById: jest.fn().mockRejectedValue(
          // @ts-ignore
          new mongoose.Error.ValidationError(),
        ),
      } as unknown as IPopulatedForm

      const invalidFieldId = new ObjectId().toHexString()
      const mockNewField = generateDefaultField(
        BasicField.Number,
      ) as FieldUpdateDto

      // Act
      const actual = await AdminFormService.updateFormField(
        mockForm,
        invalidFieldId,
        mockNewField,
      )

      // Assert
      expect(actual._unsafeUnwrapErr()).toBeInstanceOf(DatabaseValidationError)
    })
  })

  describe('createFormField', () => {
    it('should return created form field', async () => {
      // Arrange
      const initialFields = [
        generateDefaultField(BasicField.Mobile),
        generateDefaultField(BasicField.Image),
      ]
      const expectedCreatedField = generateDefaultField(BasicField.Nric, {
        title: 'some nric title',
      })
      const mockUpdatedForm = {
        title: 'some mock form',
        // Append created field to end of form_fields.
        form_fields: [...initialFields, expectedCreatedField],
      }
      const mockForm = {
        title: 'some mock form',
        form_fields: initialFields,
        insertFormField: jest.fn().mockResolvedValue(mockUpdatedForm),
      } as unknown as IPopulatedForm
      const formCreateParams = pick(expectedCreatedField, [
        'title',
        'fieldType',
      ]) as FieldCreateDto

      // Act
      const actual = await AdminFormService.createFormField(
        mockForm,
        formCreateParams,
      )

      // Assert
      // Should return last element in form_field
      expect(actual._unsafeUnwrap()).toEqual(expectedCreatedField)
    })

    it('should return created form field when passing in positional argument', async () => {
      // Arrange
      const initialFields = [
        generateDefaultField(BasicField.Mobile),
        generateDefaultField(BasicField.Image),
      ]
      const expectedCreatedField = generateDefaultField(BasicField.Nric, {
        title: 'some nric title',
      })
      const mockUpdatedForm = {
        title: 'some mock form',
        // Prefix created field to start of form_fields.
        form_fields: [expectedCreatedField, ...initialFields],
      }
      const mockForm = {
        title: 'some mock form',
        form_fields: initialFields,
        insertFormField: jest.fn().mockResolvedValue(mockUpdatedForm),
      } as unknown as IPopulatedForm
      const formCreateParams = pick(expectedCreatedField, [
        'title',
        'fieldType',
      ]) as FieldCreateDto

      // Act
      const actual = await AdminFormService.createFormField(
        mockForm,
        formCreateParams,
        // Insert at beginning.
        0,
      )

      // Assert
      // Should return first element in form_field
      expect(actual._unsafeUnwrap()).toEqual(expectedCreatedField)
    })

    it('should return DatabaseValidationError when field model update throws a validation error', async () => {
      // Arrange
      const initialFields = [
        generateDefaultField(BasicField.Mobile),
        generateDefaultField(BasicField.Image),
      ]
      const mockForm = {
        title: 'some mock form',
        form_fields: initialFields,
        insertFormField: jest.fn().mockRejectedValue(
          // @ts-ignore
          new mongoose.Error.ValidationError({ errors: 'does not matter' }),
        ),
      } as unknown as IPopulatedForm
      const formCreateParams = {
        fieldType: BasicField.ShortText,
        title: 'some title',
      } as FieldCreateDto

      // Act
      const actual = await AdminFormService.createFormField(
        mockForm,
        formCreateParams,
      )

      // Assert
      expect(actual._unsafeUnwrapErr()).toBeInstanceOf(DatabaseValidationError)
    })
  })

  describe('createFormSavedView', () => {
    const mockForm = { _id: new ObjectId() } as unknown as IPopulatedForm
    const savedView = { name: 'Pending approvals', filter: {} }

    it('should push the view only onto a form below the saved view limit', async () => {
      // Arrange
      const createdView = { _id: new ObjectId().toHexString(), ...savedView }
      const UPDATE_SPY = jest
        .spyOn(FormModel, 'findOneAndUpdate')
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        .mockReturnValue({
          exec: jest.fn().mockResolvedValue({ savedViews: [createdView] }),
        })

      // Act
      const actual = await AdminFormService.createFormSavedView(
        mockForm,
        savedView,
      )

      // Assert
      expect(UPDATE_SPY).toHaveBeenCalledWith(
        {
          _id: mockForm._id,
          [`savedViews.${MAX_SAVED_VIEWS - 1}`]: { $exists: false },
        },
        { $push: { savedViews: savedView } },
        { new: true, runValidators: true },
      )
      expect(actual._unsafeUnwrap()).toEqual([createdView])
    })

    it('should return SavedViewLimitError when the form already has the most views allowed', async () => {
      // Arrange
      jest
        .spyOn(FormModel, 'findOneAndUpdate')
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        .mockReturnValue({ exec: jest.fn().mockResolvedValue(null) })

      // Act
      const actual = await AdminFormService.createFormSavedView(
        mockForm,
        savedView,
      )

      // Assert
      expect(actual._unsafeUnwrapErr()).toBeInstanceOf(SavedViewLimitError)
    })
  })

  describe('updateFormSavedView', () => {
    const savedViewId = new ObjectId().toHexString()
    const mockForm = { _id: new ObjectId() } as unknown as IPopulatedForm
    const savedView = {
      name: 'Pending approvals',
      filter: { columnFilters: [{ columnId: 'status', text: 'pending' }] },
      columnIds: ['a'],
    }

    it('should replace only the named view, keeping its id', async () => {
      // Arrange
      const updatedView = { _id: savedViewId, ...savedView }
      const UPDATE_SPY = jest
        .spyOn(FormModel, 'findOneAndUpdate')
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        .mockReturnValue({
          exec: jest.fn().mockResolvedValue({ savedViews: [updatedView] }),
        })

      // Act
      const actual = await AdminFormService.updateFormSavedView(
        mockForm,
        savedViewId,
        savedView,
      )

      // Assert
      expect(UPDATE_SPY).toHaveBeenCalledWith(
        { _id: mockForm._id, 'savedViews._id': savedViewId },
        { $set: { 'savedViews.$': { ...savedView, _id: savedViewId } } },
        { new: true, runValidators: true },
      )
      expect(actual._unsafeUnwrap()).toEqual([updatedView])
    })

    it('should return SavedViewNotFoundError when the form has no such view', async () => {
      // Arrange
      jest
        .spyOn(FormModel, 'findOneAndUpdate')
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        .mockReturnValue({ exec: jest.fn().mockResolvedValue(null) })

      // Act
      const actual = await AdminFormService.updateFormSavedView(
        mockForm,
        savedViewId,
        savedView,
      )

      // Assert
      expect(actual._unsafeUnwrapErr()).toBeInstanceOf(SavedViewNotFoundError)
    })
  })

  describe('deleteFormSavedView', () => {
    const savedViewId = new ObjectId().toHexString()
    const mockForm = { _id: new ObjectId() } as unknown as IPopulatedForm
    const remainingView = {
      _id: new ObjectId().toHexString(),
      name: 'Last quarter',
      filter: {},
    } as FormSavedView

    it('should pull only the named view and return the ones left', async () => {
      // Arrange
      const UPDATE_SPY = jest
        .spyOn(FormModel, 'findByIdAndUpdate')
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        .mockReturnValue({
          exec: jest.fn().mockResolvedValue({ savedViews: [remainingView] }),
        })

      // Act
      const actual = await AdminFormService.deleteFormSavedView(
        mockForm,
        savedViewId,
      )

      // Assert
      expect(UPDATE_SPY).toHaveBeenCalledWith(
        mockForm._id,
        { $pull: { savedViews: { _id: savedViewId } } },
        { new: true },
      )
      expect(actual._unsafeUnwrap()).toEqual([remainingView])
    })

    it('should return FormNotFoundError when the form is gone', async () => {
      // Arrange
      jest
        .spyOn(FormModel, 'findByIdAndUpdate')
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        .mockReturnValue({ exec: jest.fn().mockResolvedValue(null) })

      // Act
      const actual = await AdminFormService.deleteFormSavedView(
        mockForm,
        savedViewId,
      )

      // Assert
      expect(actual._unsafeUnwrapErr()).toBeInstanceOf(FormNotFoundError)
    })
  })

  describe('deleteFormLogic', () => {
    const logicId = new ObjectId().toHexString()
    const mockFormLogic = {
      form_logics: [
        {
          _id: logicId,
          id: logicId,
        } as FormLogicSchema,
      ],
    }

    const DELETE_SPY = jest.spyOn(FormModel, 'deleteFormLogic')

    let mockEmailForm: IPopulatedForm, mockEncryptForm: IPopulatedForm

    beforeEach(() => {
      mockEmailForm = {
        _id: new ObjectId(),
        status: FormStatus.Public,
        responseMode: FormResponseMode.Email,
        ...mockFormLogic,
      } as unknown as IPopulatedForm
      mockEncryptForm = {
        _id: new ObjectId(),
        status: FormStatus.Public,
        responseMode: FormResponseMode.Encrypt,
        ...mockFormLogic,
      } as unknown as IPopulatedForm
    })

    it('should return ok(form) on successful form logic delete for email mode form', async () => {
      // Arrange
      const UPDATE_SPY = jest
        .spyOn(FormModel, 'findByIdAndUpdate')
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        .mockReturnValue({
          exec: jest.fn().mockResolvedValue(mockEmailForm),
        })

      // Act
      const actualResult = await AdminFormService.deleteFormLogic(
        mockEmailForm,
        logicId,
      )

      // Assert
      expect(actualResult.isOk()).toEqual(true)
      expect(actualResult._unsafeUnwrap()).toEqual(mockEmailForm)

      expect(UPDATE_SPY).toHaveBeenCalledWith(
        String(mockEmailForm._id),
        {
          $pull: { form_logics: { _id: logicId } },
        },
        {
          new: true,
          runValidators: true,
        },
      )

      expect(DELETE_SPY).toHaveBeenCalledWith(
        String(mockEmailForm._id),
        logicId,
      )
    })

    it('should return ok(form) on successful form logic delete for encrypt mode form', async () => {
      // Arrange
      const UPDATE_SPY = jest
        .spyOn(FormModel, 'findByIdAndUpdate')
        // eslint-disable-next-line @typescript-eslint/ban-ts-comment
        // @ts-ignore
        .mockReturnValue({
          exec: jest.fn().mockResolvedValue(mockEncryptForm),
        })

      // Act
      const actualResult = await AdminFormService.deleteFormLogic(
        mockEncryptForm,
        logicId,
      )

      // Assert
      expect(actualResult.isOk()).toEqual(true)
      expect(actualResult._unsafeUnwrap()).toEqual(mockEncryptForm)

      expect(UPDATE_SPY).toHaveBeenCalledWith(
        String(mockEncryptForm._id),
        {
          $pull: { form_logics: { _id: logicId } },
        },
        {
          new: true,
          runValidators: true,
        },
      )

      expect(DELETE_SPY).toHaveBeenCalledWith(
        String(mockEncryptForm._id),
        logicId,
      )
    })

    it('should return LogicNotFoundError if logic does not exist on form', async () => {
      // Act
      const wrongLogicId = new ObjectId().toHexString()
      const actualResult = await AdminFormService.deleteFormLogic(
        mockEmailForm,
        wrongLogicId,
      )

      // Assert
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toEqual(new LogicNotFoundError())
      expect(DELETE_SPY).not.toHaveBeenCalled()
    })
  })

  describe('duplicateFormField', () => {
    it('should return updated form when field duplication is successful', async () => {
      // Arrange
      const fieldToDuplicate = generateDefaultField(BasicField.Mobile)
      const duplicatedField = generateDefaultField(BasicField.Mobile)
      const mockUpdatedForm = {
        title: 'some mock form',
        // Append duplicated field to after target field to duplicate.
        form_fields: [fieldToDuplicate, duplicatedField],
      } as IFormSchema
      const mockForm = {
        title: 'some mock form',
        form_fields: [fieldToDuplicate],
        _id: new ObjectId(),
        duplicateFormFieldByIdAndIndex: jest
          .fn()
          .mockResolvedValue(mockUpdatedForm),
      } as unknown as IPopulatedForm

      // Act
      const actual = await AdminFormService.duplicateFormField(
        mockForm,
        String(fieldToDuplicate._id),
      )

      const actualDuplicatedField = omit(actual._unsafeUnwrap(), [
        '_id',
        'globalId',
      ])

      const expectedDuplicateFieldWithoutId = omit(duplicatedField, [
        '_id',
        'globalId',
      ])

      // Assert
      expect(actualDuplicatedField).toEqual(expectedDuplicateFieldWithoutId)
    })

    it('should return FormNotFoundError when field duplication returns null', async () => {
      // Arrange
      const fieldToDuplicate = generateDefaultField(BasicField.Mobile)
      const mockForm = {
        title: 'some mock form',
        form_fields: [fieldToDuplicate],
        _id: new ObjectId(),
        duplicateFormFieldByIdAndIndex: jest.fn().mockResolvedValue(null),
      } as unknown as IPopulatedForm

      // Act
      const actual = await AdminFormService.duplicateFormField(
        mockForm,
        fieldToDuplicate._id,
      )

      // Assert
      expect(actual._unsafeUnwrapErr()).toEqual(new FormNotFoundError())
    })

    it('should return DatabaseValidationError when field model update throws a validation error', async () => {
      // Arrange
      const initialFields = [generateDefaultField(BasicField.Mobile)]
      const mockForm = {
        title: 'some mock form',
        form_fields: initialFields,
        duplicateFormFieldByIdAndIndex: jest.fn().mockRejectedValue(
          // @ts-ignore
          new mongoose.Error.ValidationError({ errors: 'does not matter' }),
        ),
      } as unknown as IPopulatedForm

      // Act
      const actual = await AdminFormService.duplicateFormField(
        mockForm,
        initialFields[0]._id,
      )

      // Assert
      expect(actual._unsafeUnwrapErr()).toBeInstanceOf(DatabaseValidationError)
    })
  })

  describe('reorderFormField', () => {
    it('should return reordered fields successfully', async () => {
      // Arrange
      const mockFormFields = [
        generateDefaultField(BasicField.YesNo),
        generateDefaultField(BasicField.Date),
      ]
      const mockUpdatedForm = {
        form_fields: [mockFormFields[1], mockFormFields[0]],
      }
      const mockForm = {
        form_fields: mockFormFields,
        reorderFormFieldById: jest.fn().mockResolvedValue(mockUpdatedForm),
      } as unknown as IPopulatedForm
      const fieldToReorder = String(mockFormFields[0]._id)
      const newPosition = 1

      // Act
      const actual = await AdminFormService.reorderFormField(
        mockForm,
        fieldToReorder,
        newPosition,
      )

      // Assert
      expect(actual._unsafeUnwrap()).toEqual(mockUpdatedForm.form_fields)
      expect(mockForm.reorderFormFieldById).toHaveBeenCalledWith(
        fieldToReorder,
        newPosition,
      )
    })

    it('should return FieldNotFoundError when null is returned from the model instance method', async () => {
      // Arrange
      const mockForm = {
        form_fields: [generateDefaultField(BasicField.YesNo)],
        reorderFormFieldById: jest.fn().mockResolvedValue(null),
      } as unknown as IPopulatedForm
      const fieldToReorder = new ObjectId().toHexString()
      const newPosition = 2

      // Act
      const actual = await AdminFormService.reorderFormField(
        mockForm,
        fieldToReorder,
        newPosition,
      )

      // Assert
      expect(actual._unsafeUnwrapErr()).toEqual(new FieldNotFoundError())
      expect(mockForm.reorderFormFieldById).toHaveBeenCalledWith(
        fieldToReorder,
        newPosition,
      )
    })

    it('should return database error when error occurs whilst reordering fields', async () => {
      // Arrange
      const mockForm = {
        form_fields: [generateDefaultField(BasicField.YesNo)],
        // Rejection
        reorderFormFieldById: jest
          .fn()
          .mockRejectedValue(new Error('some error')),
      } as unknown as IPopulatedForm
      const fieldToReorder = new ObjectId().toHexString()
      const newPosition = 2

      // Act
      const actual = await AdminFormService.reorderFormField(
        mockForm,
        fieldToReorder,
        newPosition,
      )

      // Assert
      const actualError = actual._unsafeUnwrapErr()
      expect(actualError).toBeInstanceOf(DatabaseError)
      expect(actualError.message).toEqual(expect.stringContaining('some error'))
      expect(mockForm.reorderFormFieldById).toHaveBeenCalledWith(
        fieldToReorder,
        newPosition,
      )
    })
  })

  describe('updateFormCollaborators', () => {
    it('should return the list of collaborators when update is successful', async () => {
      // Arrange
      const findAgencySpy = jest.spyOn(AgencyModel, 'findOne')
      // Return a truthy value to ensure that the find is successful
      //@ts-ignore
      findAgencySpy.mockResolvedValueOnce({})

      const newCollaborators = [
        {
          email: `fakeuser@gov.sg`,
          write: false,
        },
      ]
      const mockForm = {
        title: 'some mock form',
        permissionList: [],
        updateFormCollaborators: jest
          .fn()
          .mockResolvedValue({ permissionList: newCollaborators }),
      } as unknown as IPopulatedForm

      // Act
      const actual = await AdminFormService.updateFormCollaborators(
        mockForm,
        newCollaborators,
      )

      // Assert
      expect(mockForm.updateFormCollaborators).toHaveBeenCalledWith(
        newCollaborators,
      )
      expect(actual._unsafeUnwrap()).toEqual(newCollaborators)
    })

    it('should return an application error when updating the form model fails', async () => {
      // Arrange
      const findAgencySpy = jest.spyOn(AgencyModel, 'findOne')
      // Return a truthy value to ensure that the find is successful
      //@ts-ignore
      findAgencySpy.mockResolvedValueOnce({})

      const newCollaborators = [
        {
          email: `fakeuser@gov.sg`,
          write: false,
        },
      ]
      const mockForm = {
        title: 'some mock form',
        permissionList: [],
        updateFormCollaborators: jest
          .fn()
          .mockRejectedValue(new DatabaseError()),
      } as unknown as IPopulatedForm

      // Act
      const actual = await AdminFormService.updateFormCollaborators(
        mockForm,
        newCollaborators,
      )

      // Assert
      expect(mockForm.updateFormCollaborators).toHaveBeenCalledWith(
        newCollaborators,
      )
      expect(actual._unsafeUnwrapErr()).toBeInstanceOf(ApplicationError)
    })

    it('should return InvalidCollaboratorError when the new collaborator has a non-whitelisted email', async () => {
      // Arrange
      const findAgencySpy = jest.spyOn(AgencyModel, 'findOne')
      findAgencySpy.mockResolvedValueOnce(null)

      const newCollaborators = [
        {
          email: `fakeuser@gov.sg`,
          write: false,
        },
      ]
      const mockForm = {
        title: 'some mock form',
        permissionList: [],
        updateFormCollaborators: jest
          .fn()
          .mockResolvedValue({ permissionList: newCollaborators }),
      } as unknown as IPopulatedForm

      // Act
      const actual = await AdminFormService.updateFormCollaborators(
        mockForm,
        newCollaborators,
      )

      // Assert
      expect(findAgencySpy).toHaveBeenCalledOnce()
      expect(mockForm.updateFormCollaborators).not.toHaveBeenCalled()
      expect(actual._unsafeUnwrapErr()).toBeInstanceOf(InvalidCollaboratorError)
    })
  })

  describe('createFormLogic', () => {
    const logicId1 = new ObjectId()
    const logicId2 = new ObjectId()
    const logicId3 = new ObjectId()
    const mockEmailFormId = new ObjectId()
    const mockEncryptFormId = new ObjectId()

    const mockFormLogicOld = {
      form_logics: [
        {
          _id: logicId1,
          logicType: LogicType.ShowFields,
        } as FormLogicSchema,
        {
          _id: logicId2,
          logicType: LogicType.ShowFields,
        } as FormLogicSchema,
      ],
    }

    const createLogicBody = {
      logicType: LogicType.PreventSubmit,
    } as LogicDto

    const mockFormLogicUpdated = {
      form_logics: [
        {
          _id: logicId1,
          logicType: LogicType.ShowFields,
        } as FormLogicSchema,
        {
          _id: logicId2,
          logicType: LogicType.ShowFields,
        } as FormLogicSchema,
        {
          _id: logicId3,
          logicType: LogicType.PreventSubmit,
        } as FormLogicSchema,
      ],
    }

    const CREATE_SPY = jest.spyOn(FormModel, 'createFormLogic')

    let mockEmailForm: IPopulatedForm,
      mockEncryptForm: IPopulatedForm,
      mockEmailFormUpdated: IPopulatedForm,
      mockEncryptFormUpdated: IPopulatedForm

    beforeEach(() => {
      mockEmailForm = {
        _id: mockEmailFormId,
        status: FormStatus.Public,
        responseMode: FormResponseMode.Email,
        ...mockFormLogicOld,
      } as unknown as IPopulatedForm
      mockEncryptForm = {
        _id: mockEncryptFormId,
        status: FormStatus.Public,
        responseMode: FormResponseMode.Encrypt,
        ...mockFormLogicOld,
      } as unknown as IPopulatedForm
      mockEmailFormUpdated = {
        ...mockEmailForm,
        ...mockFormLogicUpdated,
      } as unknown as IPopulatedForm
      mockEncryptFormUpdated = {
        ...mockEncryptForm,
        ...mockFormLogicUpdated,
      } as unknown as IPopulatedForm
    })

    it('should return ok(created logic) on successful form logic create for email mode form', async () => {
      // Arrange
      CREATE_SPY.mockResolvedValue(mockEmailFormUpdated as IFormDocument)

      // Act
      const actualResult = await AdminFormService.createFormLogic(
        mockEmailForm,
        createLogicBody,
      )

      // Assert
      expect(actualResult.isOk()).toEqual(true)
      expect(actualResult._unsafeUnwrap()).toEqual(
        expect.objectContaining(createLogicBody),
      )

      expect(CREATE_SPY).toHaveBeenCalledWith(
        mockEmailForm._id,
        createLogicBody,
      )
    })

    it('should return ok(created logic) on successful form logic create for encrypt mode form', async () => {
      // Arrange
      CREATE_SPY.mockResolvedValue(mockEncryptFormUpdated as IFormDocument)

      // Act
      const actualResult = await AdminFormService.createFormLogic(
        mockEncryptForm,
        createLogicBody,
      )

      // Assert
      expect(actualResult.isOk()).toEqual(true)
      expect(actualResult._unsafeUnwrap()).toEqual(
        expect.objectContaining(createLogicBody),
      )

      expect(CREATE_SPY).toHaveBeenCalledWith(
        mockEncryptFormId,
        createLogicBody,
      )
    })

    it('should return err(FormNotFoundError) if db does not return form object', async () => {
      // Arrange
      CREATE_SPY.mockResolvedValue(undefined as unknown as IFormDocument)

      // Act
      const actualResult = await AdminFormService.createFormLogic(
        mockEncryptForm,
        createLogicBody,
      )

      // Assert
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toEqual(new FormNotFoundError())

      expect(CREATE_SPY).toHaveBeenCalledWith(
        mockEncryptFormId,
        createLogicBody,
      )
    })

    it('should return err(DatabaseError) if db returns form object that does not have form_logics array', async () => {
      // Arrange
      const updatedFormWithoutLogic = omit(
        mockEncryptFormUpdated,
        'form_logics',
      )
      CREATE_SPY.mockResolvedValue(updatedFormWithoutLogic as IFormDocument)

      // Act
      const actualResult = await AdminFormService.createFormLogic(
        mockEncryptForm,
        createLogicBody,
      )

      // Assert
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toEqual(new DatabaseError())

      expect(CREATE_SPY).toHaveBeenCalledWith(
        mockEncryptFormId,
        createLogicBody,
      )
    })

    it('should return err(DatabaseError) if db returns form object that has empty form_logics array', async () => {
      // Arrange
      const updatedFormWithEmptyLogic = {
        ...mockEncryptFormUpdated,
        form_logics: [],
      }
      CREATE_SPY.mockResolvedValue(updatedFormWithEmptyLogic as IFormDocument)

      // Act
      const actualResult = await AdminFormService.createFormLogic(
        mockEncryptForm,
        createLogicBody,
      )

      // Assert
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toEqual(new DatabaseError())

      expect(CREATE_SPY).toHaveBeenCalledWith(
        mockEncryptFormId,
        createLogicBody,
      )
    })
  })

  describe('deleteFormField', () => {
    let deleteSpy: jest.SpyInstance

    beforeEach(() => {
      deleteSpy = jest.spyOn(FormModel, 'deleteFormFieldById')
    })
    it('should return updated form when field deletion is successful', async () => {
      // Arrange
      const fieldToDelete = generateDefaultField(BasicField.Mobile)
      const initialFields = [
        fieldToDelete,
        generateDefaultField(BasicField.Image),
      ]
      const mockUpdatedForm = {
        title: 'some mock form',
        // Append created field to end of form_fields.
        form_fields: [initialFields[1]],
      } as IFormSchema
      const mockForm = {
        title: 'some mock form',
        form_fields: initialFields,
        _id: new ObjectId(),
      } as unknown as IPopulatedForm
      deleteSpy.mockResolvedValueOnce(mockUpdatedForm)

      // Act
      const actual = await AdminFormService.deleteFormField(
        mockForm,
        String(fieldToDelete._id),
      )

      // Assert
      expect(actual._unsafeUnwrap()).toEqual(mockUpdatedForm)
      expect(deleteSpy).toHaveBeenCalledWith(
        String(mockForm._id),
        fieldToDelete._id,
      )
    })

    it("should return FieldNotFoundError when the fieldId does not exist in the form's fields", async () => {
      // Arrange
      const mockForm = {
        title: 'some mock form',
        form_fields: [generateDefaultField(BasicField.Nric)],
        _id: new ObjectId(),
      } as unknown as IPopulatedForm

      // Act
      const actual = await AdminFormService.deleteFormField(
        mockForm,
        new ObjectId().toHexString(),
      )

      // Assert
      expect(actual._unsafeUnwrapErr()).toEqual(new FieldNotFoundError())
      expect(deleteSpy).not.toHaveBeenCalled()
    })

    it('should return FormNotFoundError when field deletion returns null', async () => {
      // Arrange
      const fieldToDelete = generateDefaultField(BasicField.Mobile)
      const mockForm = {
        title: 'some mock form',
        form_fields: [fieldToDelete],
        _id: new ObjectId(),
      } as unknown as IPopulatedForm
      deleteSpy.mockResolvedValueOnce(null)

      // Act
      const actual = await AdminFormService.deleteFormField(
        mockForm,
        fieldToDelete._id,
      )

      // Assert
      expect(actual._unsafeUnwrapErr()).toEqual(new FormNotFoundError())
      expect(deleteSpy).toHaveBeenCalledWith(
        String(mockForm._id),
        fieldToDelete._id,
      )
    })
  })

  describe('deleteFormFields', () => {
    const deleteFormFieldsSpy = jest.spyOn(FormModel, 'deleteFormFieldsByIds')

    it('should return updated form when all fields to delete are found and deleted successfully', async () => {
      // Arrange
      const fieldsToDelete = [
        generateDefaultField(BasicField.Mobile),
        generateDefaultField(BasicField.Image),
      ]

      const mockUpdatedForm = {
        title: 'some mock form',
        form_fields: [generateDefaultField(BasicField.Nric)],
      } as IFormSchema

      const mockForm = {
        ...mockUpdatedForm,
        form_fields: [
          ...fieldsToDelete,
          ...(mockUpdatedForm.form_fields as FormFieldSchema[]),
        ],
      } as unknown as IPopulatedForm

      deleteFormFieldsSpy.mockResolvedValueOnce(mockUpdatedForm)

      // Act
      const actual = await AdminFormService.deleteFormFields(
        mockForm,
        fieldsToDelete.map((f) => String(f._id)),
      )

      // Assert
      expect(actual._unsafeUnwrap()).toEqual(mockUpdatedForm)
      expect(deleteFormFieldsSpy).toHaveBeenCalledWith(
        mockForm._id,
        fieldsToDelete.map((f) => f._id),
      )
    })

    it('should return FormNotFoundError when form cannot be found', async () => {
      // Arrange
      const mockForm = {
        _id: new ObjectId(),
        form_fields: [generateDefaultField(BasicField.Mobile)],
      } as unknown as IPopulatedForm

      deleteFormFieldsSpy.mockResolvedValueOnce(null)

      // Act
      const actual = await AdminFormService.deleteFormFields(mockForm, [
        mockForm.form_fields[0]._id,
      ])

      // Assert
      expect(actual._unsafeUnwrapErr()).toEqual(new FormNotFoundError())
      expect(deleteFormFieldsSpy).toHaveBeenCalledWith(mockForm._id, [
        mockForm.form_fields[0]._id,
      ])
    })

    it('should return updated form when some fields to delete are found and some are not found', async () => {
      // Arrange
      const fieldsToDelete = [
        generateDefaultField(BasicField.Mobile),
        generateDefaultField(BasicField.Image),
      ]

      const mockUpdatedForm = {
        title: 'some mock form',
        form_fields: [generateDefaultField(BasicField.Nric)],
      } as IFormSchema

      const mockForm = {
        ...mockUpdatedForm,
        form_fields: [
          ...fieldsToDelete,
          ...(mockUpdatedForm.form_fields as FormFieldSchema[]),
        ],
      } as unknown as IPopulatedForm

      deleteFormFieldsSpy.mockResolvedValueOnce(mockUpdatedForm)

      // Act
      const actual = await AdminFormService.deleteFormFields(
        mockForm,
        fieldsToDelete.map((f) => String(f._id)),
      )

      // Assert
      expect(actual._unsafeUnwrap()).toEqual(mockUpdatedForm)
      expect(deleteFormFieldsSpy).toHaveBeenCalledWith(
        mockForm._id,
        fieldsToDelete.map((f) => f._id),
      )
    })

    it('should return unchanged form when no fields to delete are found', async () => {
      // Arrange
      const mockForm = {
        title: 'some mock form',
        form_fields: [generateDefaultField(BasicField.Nric)],
        _id: new ObjectId(),
      } as unknown as IPopulatedForm

      const mockUpdatedForm = {
        ...mockForm,
      } as IFormSchema

      deleteFormFieldsSpy.mockResolvedValueOnce(mockUpdatedForm)

      const nonExistentFieldId = new ObjectId().toHexString()

      // Act
      const actual = await AdminFormService.deleteFormFields(mockForm, [
        nonExistentFieldId,
      ])

      // Assert
      expect(actual._unsafeUnwrap()).toEqual(mockUpdatedForm)
      expect(deleteFormFieldsSpy).toHaveBeenCalledWith(mockForm._id, [
        nonExistentFieldId,
      ])
    })
  })

  describe('updateEndPage', () => {
    const updateSpy = jest.spyOn(FormModel, 'updateEndPageById')
    const MOCK_FORM_ID = new ObjectId().toHexString()
    const MOCK_NEW_END_PAGE: FormEndPage = {
      title: 'expected end page title',
      buttonLink: 'https://some-button-link.example.com',
      buttonText: 'expected button text',
      paragraph: 'some paragraph',
      paymentTitle: '',
      paymentParagraph: '',
    }

    it('should return updated end page when update is successful', async () => {
      // Arrange
      const mockUpdatedForm = {
        endPage: MOCK_NEW_END_PAGE,
      } as IFormDocument
      updateSpy.mockResolvedValueOnce(mockUpdatedForm)

      // Act
      const actual = await AdminFormService.updateEndPage(
        MOCK_FORM_ID,
        MOCK_NEW_END_PAGE,
      )

      // Assert
      expect(actual._unsafeUnwrap()).toEqual(MOCK_NEW_END_PAGE)
    })

    it('should return FormNotFoundError when form cannot be found', async () => {
      // Arrange
      updateSpy.mockResolvedValueOnce(null)

      // Act
      const actual = await AdminFormService.updateEndPage(
        MOCK_FORM_ID,
        MOCK_NEW_END_PAGE,
      )

      // Assert
      expect(actual._unsafeUnwrapErr()).toEqual(new FormNotFoundError())
    })

    it('should return DatabaseError when database model update throws an error', async () => {
      // Arrange
      const expectedErrorMsg = 'some error'
      updateSpy.mockRejectedValueOnce(new Error(expectedErrorMsg))

      // Act
      const actual = await AdminFormService.updateEndPage(
        MOCK_FORM_ID,
        MOCK_NEW_END_PAGE,
      )

      // Assert
      const actualError = actual._unsafeUnwrapErr()
      expect(actualError).toBeInstanceOf(DatabaseError)
      expect(actualError.message).toIncludeMultiple([
        expectedErrorMsg,
        'Please refresh and try again.',
      ])
    })
  })

  describe('updateStartPage', () => {
    const updateSpy = jest.spyOn(FormModel, 'updateStartPageById')
    const MOCK_FORM_ID = new ObjectId().toHexString()
    const MOCK_NEW_START_PAGE: FormStartPage = {
      colorTheme: FormColorTheme.Blue,
      paragraph: 'some paragraph',
      estTimeTaken: 10000000,
      logo: {
        state: FormLogoState.Default,
      },
    }

    it('should return updated start page when update is successful', async () => {
      // Arrange
      const mockUpdatedForm = {
        startPage: MOCK_NEW_START_PAGE,
      } as IFormDocument
      updateSpy.mockResolvedValueOnce(mockUpdatedForm)

      // Act
      const actual = await AdminFormService.updateStartPage(
        MOCK_FORM_ID,
        MOCK_NEW_START_PAGE,
      )

      // Assert
      expect(actual._unsafeUnwrap()).toEqual(MOCK_NEW_START_PAGE)
    })

    it('should return FormNotFoundError when form cannot be found', async () => {
      // Arrange
      updateSpy.mockResolvedValueOnce(null)

      // Act
      const actual = await AdminFormService.updateStartPage(
        MOCK_FORM_ID,
        MOCK_NEW_START_PAGE,
      )

      // Assert
      expect(actual._unsafeUnwrapErr()).toEqual(new FormNotFoundError())
    })

    it('should return DatabaseError when database model update throws an error', async () => {
      // Arrange
      const expectedErrorMsg = 'some error'
      updateSpy.mockRejectedValueOnce(new Error(expectedErrorMsg))

      // Act
      const actual = await AdminFormService.updateStartPage(
        MOCK_FORM_ID,
        MOCK_NEW_START_PAGE,
      )

      // Assert
      const actualError = actual._unsafeUnwrapErr()
      expect(actualError).toBeInstanceOf(DatabaseError)
      expect(actualError.message).toIncludeMultiple([
        expectedErrorMsg,
        'Please refresh and try again.',
      ])
    })
  })

  describe('updateFormLogic', () => {
    const logicId1 = new ObjectId()
    const logicId2 = new ObjectId()
    const mockEmailFormId = new ObjectId()
    const mockEncryptFormId = new ObjectId()

    const mockFormLogicOld = {
      form_logics: [
        {
          _id: logicId1,
          logicType: LogicType.ShowFields,
        } as FormLogicSchema,
        {
          _id: logicId2,
          logicType: LogicType.ShowFields,
        } as FormLogicSchema,
      ],
    }

    const updateLogicBody = {
      _id: String(logicId1),
      logicType: LogicType.PreventSubmit,
    } as LogicDto

    const updatedLogic = {
      _id: logicId1,
      logicType: LogicType.PreventSubmit,
    } as FormLogicSchema

    const mockFormLogicUpdated = {
      form_logics: [
        {
          _id: logicId1,
          logicType: LogicType.PreventSubmit,
        } as FormLogicSchema,
        {
          _id: logicId2,
          logicType: LogicType.ShowFields,
        } as FormLogicSchema,
      ],
    }

    const UPDATE_SPY = jest.spyOn(FormModel, 'updateFormLogic')

    let mockEmailForm: IPopulatedForm,
      mockEncryptForm: IPopulatedForm,
      mockEmailFormUpdated: IPopulatedForm,
      mockEncryptFormUpdated: IPopulatedForm

    beforeEach(() => {
      mockEmailForm = {
        _id: mockEmailFormId,
        status: FormStatus.Public,
        responseMode: FormResponseMode.Email,
        ...mockFormLogicOld,
      } as unknown as IPopulatedForm
      mockEncryptForm = {
        _id: mockEncryptFormId,
        status: FormStatus.Public,
        responseMode: FormResponseMode.Encrypt,
        ...mockFormLogicOld,
      } as unknown as IPopulatedForm
      mockEmailFormUpdated = {
        ...mockEmailForm,
        ...mockFormLogicUpdated,
      } as unknown as IPopulatedForm
      mockEncryptFormUpdated = {
        ...mockEncryptForm,
        ...mockFormLogicUpdated,
      } as unknown as IPopulatedForm
    })

    it('should return ok(updated logic) on successful form logic update for email mode form', async () => {
      // Arrange
      UPDATE_SPY.mockResolvedValue(mockEmailFormUpdated as IFormSchema)

      // Act
      const actualResult = await AdminFormService.updateFormLogic(
        mockEmailForm,
        logicId1.toHexString(),
        updateLogicBody,
      )

      // Assert
      expect(actualResult.isOk()).toEqual(true)
      expect(actualResult._unsafeUnwrap()).toEqual(updatedLogic)

      expect(UPDATE_SPY).toHaveBeenCalledWith(
        mockEmailForm._id.toHexString(),
        logicId1.toHexString(),
        updateLogicBody,
      )
    })

    it('should return ok(updated logic) on successful form logic update for encrypt mode form', async () => {
      // Arrange
      UPDATE_SPY.mockResolvedValue(mockEncryptFormUpdated as IFormSchema)

      // Act
      const actualResult = await AdminFormService.updateFormLogic(
        mockEncryptForm,
        logicId1.toHexString(),
        updateLogicBody,
      )

      // Assert
      expect(actualResult.isOk()).toEqual(true)
      expect(actualResult._unsafeUnwrap()).toEqual(updatedLogic)

      expect(UPDATE_SPY).toHaveBeenCalledWith(
        mockEncryptFormId.toHexString(),
        logicId1.toHexString(),
        updateLogicBody,
      )
    })

    it('should return LogicNotFoundError if logic does not exist on form', async () => {
      // Act
      const wrongLogicId = new ObjectId().toHexString()
      const actualResult = await AdminFormService.updateFormLogic(
        mockEmailForm,
        wrongLogicId,
        updateLogicBody,
      )

      // Assert
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toEqual(new LogicNotFoundError())
      expect(UPDATE_SPY).not.toHaveBeenCalled()
    })
  })

  describe('getFormField', () => {
    it('should return the form field when retrieval is successful', async () => {
      // Arrange
      const MOCK_FIELD = generateDefaultField(BasicField.Image)
      const MOCK_FORM = {
        title: 'some mock form',
        // Append created field to end of form_fields.
        form_fields: [MOCK_FIELD],
        _id: new ObjectId(),
      } as IPopulatedForm

      // Act
      const actual = await AdminFormService.getFormField(
        MOCK_FORM,
        String(MOCK_FIELD._id),
      )

      // Assert
      expect(actual._unsafeUnwrap()).toEqual(MOCK_FIELD)
    })

    it("should return FieldNotFoundError when the fieldId does not exist in the form's fields", async () => {
      // Arrange
      const MOCK_ID = new ObjectId().toHexString()
      const MOCK_FORM = {
        title: 'some mock form',
        // Append created field to end of form_fields.
        form_fields: [],
        _id: new ObjectId(),
      } as unknown as IPopulatedForm
      const expectedError = new FieldNotFoundError(
        `Attempted to retrieve field ${MOCK_ID} from ${MOCK_FORM._id} but field was not present`,
      )

      // Act
      const actual = await AdminFormService.getFormField(MOCK_FORM, MOCK_ID)

      // Assert
      expect(actual._unsafeUnwrapErr()).toEqual(expectedError)
    })
  })

  describe('checkIsWhitelistSettingValid', () => {
    const MOCK_VALID_UEN = '53244311W'
    const MOCK_VALID_FIN = 'F1612366T'
    const MOCK_VALID_NRIC = 'S7101844Z'

    it('should return isValid as true without invalidReason if whitelist setting contains valid submitterIds', () => {
      // Arrange
      const MOCK_WHITELIST_SETTING = [
        MOCK_VALID_NRIC,
        MOCK_VALID_FIN,
        MOCK_VALID_UEN,
      ]

      // Act
      const result = AdminFormService.checkIsWhitelistSettingValid(
        MOCK_WHITELIST_SETTING,
      )

      // Assert
      expect(result).toEqual({
        isValid: true,
      })
    })

    it('should return isValid as true without invalidReason if whitelist setting contains no submitterIds', () => {
      // Arrange
      const MOCK_WHITELIST_SETTING: string[] = []

      // Act
      const result = AdminFormService.checkIsWhitelistSettingValid(
        MOCK_WHITELIST_SETTING,
      )

      // Assert
      expect(result).toEqual({
        isValid: true,
      })
    })

    it('should return isValid as true without invalidReason if whitelist setting is null which means setting as isWhitelistEnabled to false', () => {
      // Arrange
      const MOCK_WHITELIST_SETTING = null

      // Act
      const result = AdminFormService.checkIsWhitelistSettingValid(
        MOCK_WHITELIST_SETTING,
      )

      // Assert
      expect(result).toEqual({
        isValid: true,
      })
    })

    it('should return duplicate submitter id error message if whitelist csv string has duplicate submitter ids', () => {
      // Arrange
      const MOCK_WHITELIST_SETTING = [
        MOCK_VALID_NRIC,
        MOCK_VALID_FIN,
        MOCK_VALID_UEN,
        MOCK_VALID_UEN,
      ]

      // Act
      const result = AdminFormService.checkIsWhitelistSettingValid(
        MOCK_WHITELIST_SETTING,
      )

      // Assert
      expect(result).toEqual({
        isValid: false,
        invalidReason: FORM_WHITELIST_SETTING_CONTAINS_DUPLICATES_ERROR_MESSAGE,
      })
    })

    it('should return empty row not allowed error message if whitelist csv string has empty rows', () => {
      // Arrange
      const MOCK_WHITELIST_SETTING = [
        MOCK_VALID_NRIC,
        MOCK_VALID_FIN,
        '',
        MOCK_VALID_UEN,
      ]

      // Act
      const result = AdminFormService.checkIsWhitelistSettingValid(
        MOCK_WHITELIST_SETTING,
      )

      // Assert
      expect(result).toEqual({
        isValid: false,
        invalidReason: FORM_WHITELIST_CONTAINS_EMPTY_ROWS_ERROR_MESSAGE,
      })
    })

    it('should return invalid submitter id error message if whitelist csv string has invalid submitter ids', () => {
      // Arrange
      const invalidSubmitterId = 'invalid'
      const MOCK_WHITELIST_SETTING = [
        MOCK_VALID_NRIC,
        MOCK_VALID_FIN,
        MOCK_VALID_UEN,
        invalidSubmitterId,
      ]

      // Act
      const result = AdminFormService.checkIsWhitelistSettingValid(
        MOCK_WHITELIST_SETTING,
      )

      // Assert
      expect(result).toEqual({
        isValid: false,
        invalidReason:
          FORM_WHITELIST_SETTING_CONTAINS_INVALID_FORMAT_SUBMITTERID_ERROR_MESSAGE(
            invalidSubmitterId,
          ),
      })
    })

    describe('with hidden UEN entity types', () => {
      const MOCK_HIDDEN_ENTITY_TYPE_UEN = 'T08QQ0001G'

      afterEach(() => {
        jest.restoreAllMocks()
      })

      it('should return invalid submitter id error message for a UEN with an unconfigured entity type', () => {
        // Arrange
        jest.replaceProperty(uenConfig, 'hiddenEntityTypes', [])

        // Act
        const result = AdminFormService.checkIsWhitelistSettingValid([
          MOCK_HIDDEN_ENTITY_TYPE_UEN,
        ])

        // Assert
        expect(result).toEqual({
          isValid: false,
          invalidReason:
            FORM_WHITELIST_SETTING_CONTAINS_INVALID_FORMAT_SUBMITTERID_ERROR_MESSAGE(
              MOCK_HIDDEN_ENTITY_TYPE_UEN,
            ),
        })
      })

      it('should return isValid as true for a UEN with a configured hidden entity type', () => {
        // Arrange
        jest.replaceProperty(uenConfig, 'hiddenEntityTypes', ['QQ'])

        // Act
        const result = AdminFormService.checkIsWhitelistSettingValid([
          MOCK_HIDDEN_ENTITY_TYPE_UEN,
        ])

        // Assert
        expect(result).toEqual({ isValid: true })
      })
    })
  })

  describe('getFormWhitelistSetting', () => {
    it('should not include myPrivateKey when fetching the whitelist setting', async () => {
      // Arrange
      const MOCK_FORM_ID = new ObjectId()

      const MOCK_WHITELISTED_SUBMITTER_IDS_CONTENT: EncryptedStringsMessageContent =
        {
          myPublicKey: 'some public key',
          cipherTexts: ['abc', 'def'],
          nonce: 'some nonce',
        }
      const MOCK_WHITELISTED_SUBMITTER_IDS_CONTENT_WITH_PK: EncryptedStringsMessageContentWithMyPrivateKey =
        {
          ...MOCK_WHITELISTED_SUBMITTER_IDS_CONTENT,
          myPrivateKey: 'some private key',
        }

      const LEAN_WHITELISTED_SUBMITTER_IDS_DOC = {
        formId: MOCK_FORM_ID,
        ...MOCK_WHITELISTED_SUBMITTER_IDS_CONTENT_WITH_PK,
      }

      const MOCK_WHITELISTED_SUBMITTER_ID_QUERY = {
        exec: jest.fn().mockResolvedValue(LEAN_WHITELISTED_SUBMITTER_IDS_DOC),
      }

      const formWhitelistedSubmitterIdsModelCreateSpy = jest
        .spyOn(FormWhitelistedSubmitterIdsModel, 'findById')
        .mockReturnValueOnce({
          lean: jest
            .fn()
            .mockReturnValue(MOCK_WHITELISTED_SUBMITTER_ID_QUERY) as any,
        } as any)

      const MOCK_ENCRYPTED_WHITELIST_DOCUMENT_ID = new ObjectId()

      const MOCK_FORM_DOCUMENT = {
        getWhitelistedSubmitterIds: jest.fn().mockReturnValue({
          isWhitelistEnabled: true,
          encryptedWhitelistedSubmitterIds:
            MOCK_ENCRYPTED_WHITELIST_DOCUMENT_ID,
        }),
      } as unknown as IPopulatedEncryptedForm

      // Act
      const whitelistedSettingResult =
        await AdminFormService.getFormWhitelistSetting(MOCK_FORM_DOCUMENT)

      // Assert no error occurred
      expect(formWhitelistedSubmitterIdsModelCreateSpy).toHaveBeenCalledWith(
        MOCK_ENCRYPTED_WHITELIST_DOCUMENT_ID,
      )
      expect(whitelistedSettingResult.isOk()).toEqual(true)
      // Assert that the myPrivateKey is not included in the fetched whitelist settings
      expect(whitelistedSettingResult._unsafeUnwrap()).toEqual(
        MOCK_WHITELISTED_SUBMITTER_IDS_CONTENT,
      )
    })
  })

  describe('updateOptionsToRecipientsMap', () => {
    describe('validation of field', () => {
      it('should return error if field is not a dropdown field', async () => {
        // Arrange
        const mockFormFields = [
          {
            _id: 'fieldId',
            fieldType: BasicField.ShortText,
          },
        ]
        const mockForm = {
          _id: 'formId',
          form_fields: mockFormFields,
          updateFormFieldById: jest.fn().mockResolvedValue({
            form_fields: [mockFormFields],
          }),
        } as unknown as IPopulatedForm

        const optionsMap = {}
        const fieldOptions: string[] = []

        // Act
        const result = await AdminFormService.updateOptionsToRecipientsMap(
          mockForm,
          'fieldId',
          optionsMap,
          fieldOptions,
        )

        // Assert
        expect(result.isErr()).toBe(true)
        expect(result._unsafeUnwrapErr()).toBeInstanceOf(EditFieldError)
      })

      it('should allow operation if field is a dropdown field', async () => {
        // Arrange
        const mockFormFields = [
          {
            _id: 'fieldId',
            fieldType: BasicField.Dropdown,
            fieldOptions: ['option1'],
            toObject: jest.fn().mockReturnValue({
              _id: 'fieldId',
              fieldType: BasicField.Dropdown,
              fieldOptions: ['option1'],
            }),
          },
        ]

        const mockForm = {
          _id: 'formId',
          form_fields: mockFormFields,
          updateFormFieldById: jest.fn().mockResolvedValue({
            form_fields: mockFormFields,
          }),
        } as unknown as IPopulatedForm

        const optionsMap = {
          option1: ['test1@example.com'],
        }
        const fieldOptions = Object.keys(optionsMap)

        // Act
        const result = await AdminFormService.updateOptionsToRecipientsMap(
          mockForm,
          'fieldId',
          optionsMap,
          fieldOptions,
        )

        // Assert
        expect(result.isOk()).toBe(true)
      })
    })

    describe('validation of options to recipients map', () => {
      it('should not return error if options to recipients map has options that are not in the field options', async () => {
        // Arrange
        const mockFormField = {
          _id: 'fieldId',
          fieldType: BasicField.Dropdown,
          fieldOptions: ['option1', 'option2'],
          toObject: jest.fn().mockReturnValue({
            _id: 'fieldId',
            fieldType: BasicField.Dropdown,
            fieldOptions: ['option1', 'option2'],
          }),
        }

        const mockForm = {
          _id: 'formId',
          form_fields: [mockFormField],
          updateFormFieldById: jest.fn().mockResolvedValue({
            form_fields: [mockFormField],
          }),
        } as unknown as IPopulatedForm

        const invalidOptionsMap = {
          option1: ['test1@example.com'],
          option2: ['test2@example.com'],
          option3: ['test3@example.com'],
        }
        const fieldOptions = Object.keys(invalidOptionsMap)

        // Act
        const result = await AdminFormService.updateOptionsToRecipientsMap(
          mockForm,
          'fieldId',
          invalidOptionsMap,
          fieldOptions,
        )

        // Assert
        // expect(result.isErr()).toBe(true)
        // expect(result._unsafeUnwrapErr().message).toBe(
        //   CONDITIONAL_ROUTING_MISMATCHED_OPTIONS_ERROR_MESSAGE,
        // )
        expect(result.isOk()).toBe(true)
      })

      it('should not return error if options to recipients map does not have options that are in the field options', async () => {
        // Arrange
        const mockFormField = {
          _id: 'fieldId',
          fieldType: BasicField.Dropdown,
          fieldOptions: ['option1', 'option2'],
          toObject: jest.fn().mockReturnValue({
            _id: 'fieldId',
            fieldType: BasicField.Dropdown,
            fieldOptions: ['option1', 'option2'],
          }),
        }

        const mockForm = {
          _id: 'formId',
          form_fields: [mockFormField],
          updateFormFieldById: jest.fn().mockResolvedValue({
            form_fields: [mockFormField],
          }),
        } as unknown as IPopulatedForm

        const lessOptionsMap = {
          option2: ['test2@example.com'],
        }
        const fieldOptions = Object.keys(lessOptionsMap)

        // Act
        const result = await AdminFormService.updateOptionsToRecipientsMap(
          mockForm,
          'fieldId',
          lessOptionsMap,
          fieldOptions,
        )

        // Assert
        expect(result.isOk()).toBe(true)
        expect(mockForm.updateFormFieldById).toHaveBeenCalledWith('fieldId', {
          _id: 'fieldId',
          fieldType: BasicField.Dropdown,
          fieldOptions: fieldOptions,
          optionsToRecipientsMap: lessOptionsMap,
        })
      })

      it('should return error if some options is empty string', async () => {
        // Arrange
        const mockForm = {
          _id: 'formId',
          form_fields: [
            {
              _id: 'fieldId',
              fieldType: BasicField.Dropdown,
              fieldOptions: ['option1', ''],
            },
          ],
        } as unknown as IPopulatedForm

        const emptyOptionsMap = {
          '': ['test@example.com'],
          option2: ['test2@example.com'],
        }
        const fieldOptions = Object.keys(emptyOptionsMap)

        // Act
        const result = await AdminFormService.updateOptionsToRecipientsMap(
          mockForm,
          'fieldId',
          emptyOptionsMap,
          fieldOptions,
        )

        // Assert
        expect(result.isErr()).toBe(true)
        expect(result._unsafeUnwrapErr().message).toBe(
          CONDITIONAL_ROUTING_EMAILS_OPTIONS_MISSING_ERROR_MESSAGE,
        )
      })

      it('should return error if some recipients value is not an array', async () => {
        // Arrange
        const mockForm = {
          _id: 'formId',
          form_fields: [
            {
              _id: 'fieldId',
              fieldType: BasicField.Dropdown,
              fieldOptions: ['option1'],
            },
          ],
          updateFormFieldById: jest.fn(),
        } as unknown as IPopulatedForm

        const nonArrayRecipientsMap = {
          option1: 'test@example.com',
        } as unknown as Record<string, string[]>

        // Act
        const result = await AdminFormService.updateOptionsToRecipientsMap(
          mockForm,
          'fieldId',
          nonArrayRecipientsMap,
          ['option1'],
        )

        // Assert
        expect(result.isErr()).toBe(true)
        expect(result._unsafeUnwrapErr().message).toBe(
          CONDITIONAL_ROUTING_EMAILS_OPTIONS_MISSING_ERROR_MESSAGE,
        )
        expect(mockForm.updateFormFieldById).not.toHaveBeenCalled()
      })

      it('should return error if some recipients are invalid emails', async () => {
        // Arrange
        const mockForm = {
          _id: 'formId',
          form_fields: [
            {
              _id: 'fieldId',
              fieldType: BasicField.Dropdown,
              fieldOptions: ['option1'],
            },
          ],
        } as unknown as IPopulatedForm

        const invalidEmailsMap = {
          option1: ['invalid-email', 'valid-email@example.com'],
          option2: ['valid-email2@example.com'],
        }
        const fieldOptions = Object.keys(invalidEmailsMap)

        // Act
        const result = await AdminFormService.updateOptionsToRecipientsMap(
          mockForm,
          'fieldId',
          invalidEmailsMap,
          fieldOptions,
        )

        // Assert
        expect(result.isErr()).toBe(true)
        expect(result._unsafeUnwrapErr().message).toBe(
          CONDITIONAL_ROUTING_INVALID_CSV_FORMAT_ERROR_MESSAGE,
        )
      })

      it('should save if the options to recipients map is valid', async () => {
        // Arrange
        const mockFormField = {
          _id: 'fieldId',
          fieldType: BasicField.Dropdown,
          fieldOptions: ['option1', 'option2'],
          toObject: jest.fn().mockReturnValue({
            _id: 'fieldId',
            fieldType: BasicField.Dropdown,
            fieldOptions: ['option1', 'option2'],
          }),
        }

        const mockForm = {
          _id: 'formId',
          form_fields: [mockFormField],
          updateFormFieldById: jest.fn().mockResolvedValue({
            form_fields: [mockFormField],
          }),
        }

        const validOptionsMap = {
          option1: ['test@example.com'],
          option2: [
            'test2@example.com',
            'test3@example.com',
            'test4@example.com',
          ],
        }
        const fieldOptions = Object.keys(validOptionsMap)

        // Act
        const result = await AdminFormService.updateOptionsToRecipientsMap(
          mockForm as unknown as IPopulatedForm,
          'fieldId',
          validOptionsMap,
          fieldOptions,
        )

        // Assert
        expect(result.isOk()).toBe(true)
        expect(mockForm.updateFormFieldById).toHaveBeenCalledWith('fieldId', {
          _id: 'fieldId',
          fieldType: BasicField.Dropdown,
          fieldOptions: ['option1', 'option2'],
          optionsToRecipientsMap: validOptionsMap,
        })
      })

      it('should save if the options to recipients map is empty aka deleted', async () => {
        // Arrange
        const mockFormField = {
          _id: 'fieldId',
          fieldType: BasicField.Dropdown,
          fieldOptions: ['option1'],
          toObject: jest.fn().mockReturnValue({
            _id: 'fieldId',
            fieldType: BasicField.Dropdown,
            fieldOptions: ['option1'],
          }),
        }

        const mockForm = {
          _id: 'formId',
          form_fields: [mockFormField],
          updateFormFieldById: jest.fn().mockResolvedValue({
            form_fields: [mockFormField],
          }),
        }

        // Act
        const result = await AdminFormService.updateOptionsToRecipientsMap(
          mockForm as unknown as IPopulatedForm,
          'fieldId',
          {},
          ['option1'],
        )

        // Assert
        expect(result.isOk()).toBe(true)
        expect(mockForm.updateFormFieldById).toHaveBeenCalledWith('fieldId', {
          _id: 'fieldId',
          fieldType: BasicField.Dropdown,
          fieldOptions: ['option1'],
          optionsToRecipientsMap: {},
        })
      })
    })
  })

  describe('createWorkflowStep', () => {
    it('should reject adding a step while the form is open to responses', async () => {
      // Arrange
      const updateSpy = jest.spyOn(MultirespondentFormModel, 'findOneAndUpdate')
      const mockForm = {
        _id: new ObjectId().toHexString(),
        responseMode: FormResponseMode.Multirespondent,
        status: FormStatus.Public,
        form_fields: [],
        workflow: [],
      } as unknown as IPopulatedForm

      // Act
      const result = await AdminFormService.createWorkflowStep(mockForm, {
        workflow_type: WorkflowType.Static,
        emails: ['step1@example.com'],
        edit: [],
      } as any)

      // Assert
      expect(result._unsafeUnwrapErr()).toBeInstanceOf(FormOpenToResponsesError)
      expect(updateSpy).not.toHaveBeenCalled()
    })

    describe('myinfo field restriction', () => {
      const MYINFO_FIELD_ID = new ObjectId().toHexString()
      const REGULAR_FIELD_ID = new ObjectId().toHexString()
      const EMAIL_FIELD_ID = new ObjectId().toHexString()

      const MOCK_FORM_FIELDS = [
        {
          _id: MYINFO_FIELD_ID,
          fieldType: BasicField.ShortText,
          title: 'MyInfo Name',
          myInfo: { attr: MyInfoAttribute.Name },
        },
        {
          _id: REGULAR_FIELD_ID,
          fieldType: BasicField.ShortText,
          title: 'Regular Field',
        },
        {
          _id: EMAIL_FIELD_ID,
          fieldType: BasicField.Email,
          title: 'Email Field',
        },
      ]

      it('should reject creating a non-first step with myinfo fields in edit', async () => {
        // Arrange
        const mockForm = {
          _id: new ObjectId().toHexString(),
          responseMode: FormResponseMode.Multirespondent,
          form_fields: MOCK_FORM_FIELDS,
          workflow: [
            {
              _id: 'step0',
              workflow_type: WorkflowType.Static,
              emails: ['step1@example.com'],
              edit: [MYINFO_FIELD_ID],
            },
          ],
        } as unknown as IPopulatedForm

        const newStep = {
          workflow_type: WorkflowType.Static,
          emails: ['step2@example.com'],
          edit: [MYINFO_FIELD_ID],
        }

        // Act
        const result = await AdminFormService.createWorkflowStep(
          mockForm,
          newStep as any,
        )

        // Assert
        expect(result.isErr()).toBe(true)
        expect(result._unsafeUnwrapErr()).toBeInstanceOf(
          MalformedParametersError,
        )
      })

      it('should allow creating a non-first step with only regular fields in edit', async () => {
        // Arrange
        const mockFormId = new ObjectId().toHexString()
        const mockUpdatedWorkflow = [
          {
            _id: 'step0',
            workflow_type: WorkflowType.Static,
            emails: ['step1@example.com'],
            edit: [MYINFO_FIELD_ID],
          },
          {
            workflow_type: WorkflowType.Static,
            emails: ['step2@example.com'],
            edit: [REGULAR_FIELD_ID],
          },
        ]
        const mockForm = {
          _id: mockFormId,
          responseMode: FormResponseMode.Multirespondent,
          form_fields: MOCK_FORM_FIELDS,
          workflow: [mockUpdatedWorkflow[0]],
        } as unknown as IPopulatedForm

        jest
          .spyOn(MultirespondentFormModel, 'findOneAndUpdate')
          // @ts-ignore
          .mockReturnValue({
            exec: jest.fn().mockResolvedValue({
              _id: mockFormId,
              workflow: mockUpdatedWorkflow,
            }),
          })

        const newStep = {
          workflow_type: WorkflowType.Static,
          emails: ['step2@example.com'],
          edit: [REGULAR_FIELD_ID],
        }

        // Act
        const result = await AdminFormService.createWorkflowStep(
          mockForm,
          newStep as any,
        )

        // Assert
        expect(result.isOk()).toBe(true)
      })

      it('should allow creating the first step with myinfo fields in edit', async () => {
        // Arrange
        const mockFormId = new ObjectId().toHexString()
        const mockUpdatedWorkflow = [
          {
            workflow_type: WorkflowType.Static,
            emails: ['step1@example.com'],
            edit: [MYINFO_FIELD_ID],
          },
        ]
        const mockForm = {
          _id: mockFormId,
          responseMode: FormResponseMode.Multirespondent,
          form_fields: MOCK_FORM_FIELDS,
          workflow: [],
        } as unknown as IPopulatedForm

        jest
          .spyOn(MultirespondentFormModel, 'findOneAndUpdate')
          // @ts-ignore
          .mockReturnValue({
            exec: jest.fn().mockResolvedValue({
              _id: mockFormId,
              workflow: mockUpdatedWorkflow,
            }),
          })

        const newStep = {
          workflow_type: WorkflowType.Static,
          emails: ['step1@example.com'],
          edit: [MYINFO_FIELD_ID],
        }

        // Act
        const result = await AdminFormService.createWorkflowStep(
          mockForm,
          newStep as any,
        )

        // Assert
        expect(result.isOk()).toBe(true)
      })
    })

    describe('payment gate', () => {
      const NEW_STEP = {
        workflow_type: WorkflowType.Static,
        emails: ['step1@example.com'],
        edit: [],
      }

      it('should reject adding a workflow step when payments are enabled', async () => {
        // Arrange
        const mockForm = {
          _id: new ObjectId().toHexString(),
          responseMode: FormResponseMode.Multirespondent,
          form_fields: [],
          workflow: [],
          payments_field: { enabled: true },
        } as unknown as IPopulatedForm

        // Act
        const result = await AdminFormService.createWorkflowStep(
          mockForm,
          NEW_STEP as any,
        )

        // Assert
        expect(result.isErr()).toBe(true)
        expect(result._unsafeUnwrapErr()).toBeInstanceOf(
          MalformedParametersError,
        )
      })

      it('should include the payments precondition in the update filter', async () => {
        // Arrange
        const mockFormId = new ObjectId().toHexString()
        const mockForm = {
          _id: mockFormId,
          responseMode: FormResponseMode.Multirespondent,
          form_fields: [],
          workflow: [],
          payments_field: { enabled: false },
        } as unknown as IPopulatedForm

        const updateSpy = jest
          .spyOn(MultirespondentFormModel, 'findOneAndUpdate')
          // @ts-ignore
          .mockReturnValue({
            exec: jest.fn().mockResolvedValue({
              _id: mockFormId,
              workflow: [NEW_STEP],
            }),
          })

        // Act
        const result = await AdminFormService.createWorkflowStep(
          mockForm,
          NEW_STEP as any,
        )

        // Assert
        expect(result.isOk()).toBe(true)
        expect(updateSpy).toHaveBeenCalledWith(
          { _id: mockFormId, 'payments_field.enabled': { $ne: true } },
          { workflow: [NEW_STEP] },
          { new: true, runValidators: true },
        )
      })

      it.each([0, 1])(
        'should return a refresh message when the write filter misses with %i existing steps',
        async (existingStepCount) => {
          // Arrange
          const mockForm = {
            _id: new ObjectId().toHexString(),
            responseMode: FormResponseMode.Multirespondent,
            form_fields: [],
            workflow: Array.from({ length: existingStepCount }, () => NEW_STEP),
            payments_field: { enabled: false },
          } as unknown as IPopulatedForm

          jest
            .spyOn(MultirespondentFormModel, 'findOneAndUpdate')
            // @ts-ignore
            .mockReturnValue({
              exec: jest.fn().mockResolvedValue(null),
            })

          // Act
          const result = await AdminFormService.createWorkflowStep(
            mockForm,
            NEW_STEP as any,
          )

          // Assert
          expect(result.isErr()).toBe(true)
          expect(result._unsafeUnwrapErr()).toBeInstanceOf(
            FormChangedWhileEditingError,
          )
          expect(result._unsafeUnwrapErr().message).toBe(
            'This form changed while you were editing. Refresh and try again.',
          )
        },
      )
    })
  })

  describe('updateFormWorkflowStep', () => {
    describe('myinfo field restriction', () => {
      const MYINFO_FIELD_ID = new ObjectId().toHexString()
      const REGULAR_FIELD_ID = new ObjectId().toHexString()

      const MOCK_FORM_FIELDS = [
        {
          _id: MYINFO_FIELD_ID,
          fieldType: BasicField.ShortText,
          title: 'MyInfo Name',
          myInfo: { attr: MyInfoAttribute.Name },
        },
        {
          _id: REGULAR_FIELD_ID,
          fieldType: BasicField.ShortText,
          title: 'Regular Field',
        },
      ]

      it('should reject updating a non-first step to include myinfo fields in edit', async () => {
        // Arrange
        const mockForm = {
          _id: new ObjectId().toHexString(),
          responseMode: FormResponseMode.Multirespondent,
          form_fields: MOCK_FORM_FIELDS,
          workflow: [
            {
              _id: 'step0',
              workflow_type: WorkflowType.Static,
              emails: ['step1@example.com'],
              edit: [MYINFO_FIELD_ID],
            },
            {
              _id: 'step1',
              workflow_type: WorkflowType.Static,
              emails: ['step2@example.com'],
              edit: [REGULAR_FIELD_ID],
            },
          ],
        } as unknown as IPopulatedForm

        const updatedStep = {
          _id: 'step1',
          workflow_type: WorkflowType.Static,
          emails: ['step2@example.com'],
          edit: [MYINFO_FIELD_ID],
        }

        // Act
        const result = await AdminFormService.updateFormWorkflowStep(
          mockForm,
          1,
          updatedStep as any,
        )

        // Assert
        expect(result.isErr()).toBe(true)
        expect(result._unsafeUnwrapErr()).toBeInstanceOf(
          MalformedParametersError,
        )
      })

      it('should allow updating a non-first step with only regular fields', async () => {
        // Arrange
        const mockFormId = new ObjectId().toHexString()
        const mockWorkflow = [
          {
            _id: 'step0',
            workflow_type: WorkflowType.Static,
            emails: ['step1@example.com'],
            edit: [MYINFO_FIELD_ID],
          },
          {
            _id: 'step1',
            workflow_type: WorkflowType.Static,
            emails: ['step2@example.com'],
            edit: [REGULAR_FIELD_ID],
          },
        ]
        const mockForm = {
          _id: mockFormId,
          responseMode: FormResponseMode.Multirespondent,
          form_fields: MOCK_FORM_FIELDS,
          workflow: mockWorkflow,
        } as unknown as IPopulatedForm

        jest
          .spyOn(MultirespondentFormModel, 'findOneAndUpdate')
          // @ts-ignore
          .mockReturnValue({
            exec: jest.fn().mockResolvedValue({
              _id: mockFormId,
              workflow: mockWorkflow,
            }),
          })

        const updatedStep = {
          _id: 'step1',
          workflow_type: WorkflowType.Static,
          emails: ['step2@example.com'],
          edit: [REGULAR_FIELD_ID],
        }

        // Act
        const result = await AdminFormService.updateFormWorkflowStep(
          mockForm,
          1,
          updatedStep as any,
        )

        // Assert
        expect(result.isOk()).toBe(true)
      })
    })
  })

  it.each(['update', 'delete'] as const)(
    'returns a refresh error when a one-step workflow %s finds no form',
    async (operation) => {
      const step = {
        _id: new ObjectId().toHexString(),
        workflow_type: WorkflowType.Static,
        emails: ['step1@example.com'],
        edit: [],
      }
      const form = {
        _id: new ObjectId(),
        responseMode: FormResponseMode.Multirespondent,
        status: FormStatus.Private,
        form_fields: [],
        workflow: [step],
      } as unknown as IPopulatedForm
      jest
        .spyOn(MultirespondentFormModel, 'findOneAndUpdate')
        // @ts-ignore
        .mockReturnValue({ exec: jest.fn().mockResolvedValue(null) })

      const result =
        operation === 'update'
          ? await AdminFormService.updateFormWorkflowStep(form, 0, step as any)
          : await AdminFormService.deleteFormWorkflowStep(form, 0)

      expect(result._unsafeUnwrapErr()).toBeInstanceOf(
        FormChangedWhileEditingError,
      )
    },
  )

  describe('identity fields in workflow updates', () => {
    const identityId = new ObjectId().toHexString()
    const regularId = new ObjectId().toHexString()
    const firstStep = {
      workflow_type: WorkflowType.Static,
      emails: [],
      edit: [identityId, regularId],
    }
    const nextStep = {
      workflow_type: WorkflowType.Static,
      emails: ['next@example.com'],
      edit: [regularId],
    }
    const makeForm = (status: FormStatus) =>
      ({
        _id: new ObjectId(),
        authType: FormAuthType.CP,
        responseMode: FormResponseMode.Multirespondent,
        status,
        webhook: { webhookFormat: 'v4' },
        form_fields: [
          {
            _id: identityId,
            fieldType: BasicField.Uen,
            corppass: { attr: CorppassAttribute.Uen },
          },
          { _id: regularId, fieldType: BasicField.ShortText },
        ],
        workflow: [firstStep, nextStep],
      }) as unknown as IPopulatedForm

    it.each([FormStatus.Public, FormStatus.Private])(
      'allows removing an identity from Step 1 on a %s form',
      async (status) => {
        const write = jest
          .spyOn(MultirespondentFormModel, 'findOneAndUpdate')
          // @ts-ignore
          .mockReturnValue({
            exec: jest.fn().mockResolvedValue({ _id: 'form', workflow: [] }),
          })
        const result = await AdminFormService.updateFormWorkflowStep(
          makeForm(status),
          0,
          { ...firstStep, edit: [regularId] } as any,
        )
        expect(result.isOk()).toBe(true)
        expect(write).toHaveBeenCalled()
      },
    )

    it('rejects assigning an identity to a later step', async () => {
      const write = jest.spyOn(MultirespondentFormModel, 'findOneAndUpdate')
      const result = await AdminFormService.updateFormWorkflowStep(
        makeForm(FormStatus.Private),
        1,
        { ...nextStep, edit: [identityId, regularId] } as any,
      )
      expect(result._unsafeUnwrapErr().message).toContain(
        'UEN fields can only be filled in by Step 1.',
      )
      expect(write).not.toHaveBeenCalled()
    })

    it('rejects an identity on a later step without a login when the flag is on', async () => {
      const write = jest.spyOn(MultirespondentFormModel, 'findOneAndUpdate')
      const result = await AdminFormService.updateFormWorkflowStep(
        makeForm(FormStatus.Private),
        1,
        { ...nextStep, edit: [identityId, regularId] } as any,
        { isStepLoginEnabled: true },
      )
      expect(result._unsafeUnwrapErr().message).toBe(
        '"UEN" can only be filled in by one step. Step 2 needs Corppass login to fill in "UEN".',
      )
      expect(write).not.toHaveBeenCalled()
    })

    it('rejects step login keys when the flag is off', async () => {
      const write = jest.spyOn(MultirespondentFormModel, 'findOneAndUpdate')
      const result = await AdminFormService.updateFormWorkflowStep(
        makeForm(FormStatus.Private),
        1,
        {
          ...nextStep,
          edit: [regularId],
          auth: { auth_type: FormAuthType.MyInfo },
        } as any,
      )
      expect(result._unsafeUnwrapErr()).toEqual(
        new MalformedParametersError(
          'Login on later steps is not available for this form',
        ),
      )
      expect(write).not.toHaveBeenCalled()
    })

    it('saves a later-step login with the step and drops the request-only keys', async () => {
      const write = jest
        .spyOn(MultirespondentFormModel, 'findOneAndUpdate')
        // @ts-ignore
        .mockReturnValue({
          exec: jest.fn().mockResolvedValue({ _id: 'form', workflow: [] }),
        })
      const auth = { auth_type: FormAuthType.CP, esrvc_id: 'ESRVC' }
      const stepOne = { ...firstStep, edit: [regularId] }
      const form = makeForm(FormStatus.Private)
      ;(form as unknown as { workflow: unknown[] }).workflow = [
        stepOne,
        nextStep,
      ]
      const result = await AdminFormService.updateFormWorkflowStep(
        form,
        1,
        {
          ...nextStep,
          edit: [identityId],
          auth,
          first_step_login: undefined,
        } as any,
        { isStepLoginEnabled: true },
      )
      expect(result.isOk()).toBe(true)
      expect(write).toHaveBeenCalledWith(
        expect.anything(),
        { workflow: [stepOne, { ...nextStep, edit: [identityId], auth }] },
        expect.anything(),
      )
    })

    it('keeps a saved later-step login on an open form when the flag is off', async () => {
      const write = jest
        .spyOn(MultirespondentFormModel, 'findOneAndUpdate')
        // @ts-ignore
        .mockReturnValue({
          exec: jest.fn().mockResolvedValue({ _id: 'form', workflow: [] }),
        })
      const auth = { auth_type: FormAuthType.CP, esrvc_id: 'ESRVC' }
      const stepOne = { ...firstStep, edit: [regularId] }
      const form = makeForm(FormStatus.Public)
      ;(form as unknown as { workflow: unknown[] }).workflow = [
        stepOne,
        { ...nextStep, auth },
      ]
      const editedStep = { ...nextStep, emails: ['other@example.com'] }

      // The flag-off editor sends no login for the step.
      const result = await AdminFormService.updateFormWorkflowStep(
        form,
        1,
        editedStep as any,
      )

      expect(result.isOk()).toBe(true)
      expect(write).toHaveBeenCalledWith(
        expect.anything(),
        { workflow: [stepOne, { ...editedStep, auth }] },
        expect.anything(),
      )
    })

    it('keeps a saved later-step login on an open form when the flag is on and the request has no login', async () => {
      const write = jest
        .spyOn(MultirespondentFormModel, 'findOneAndUpdate')
        // @ts-ignore
        .mockReturnValue({
          exec: jest.fn().mockResolvedValue({ _id: 'form', workflow: [] }),
        })
      const auth = { auth_type: FormAuthType.CP, esrvc_id: 'ESRVC' }
      const stepOne = { ...firstStep, edit: [regularId] }
      const form = makeForm(FormStatus.Public)
      ;(form as unknown as { workflow: unknown[] }).workflow = [
        stepOne,
        { ...nextStep, auth },
      ]
      const editedStep = { ...nextStep, emails: ['other@example.com'] }

      // An editor without login controls sends no auth key.
      const result = await AdminFormService.updateFormWorkflowStep(
        form,
        1,
        editedStep as any,
        { isStepLoginEnabled: true },
      )

      expect(result.isOk()).toBe(true)
      expect(write).toHaveBeenCalledWith(
        expect.anything(),
        { workflow: [stepOne, { ...editedStep, auth }] },
        expect.anything(),
      )
    })

    it('removes a saved later-step login when the request sends a null login', async () => {
      const write = jest
        .spyOn(MultirespondentFormModel, 'findOneAndUpdate')
        // @ts-ignore
        .mockReturnValue({
          exec: jest.fn().mockResolvedValue({ _id: 'form', workflow: [] }),
        })
      const auth = { auth_type: FormAuthType.CP, esrvc_id: 'ESRVC' }
      const stepOne = { ...firstStep, edit: [regularId] }
      const form = makeForm(FormStatus.Private)
      ;(form as unknown as { workflow: unknown[] }).workflow = [
        stepOne,
        { ...nextStep, auth },
      ]

      const result = await AdminFormService.updateFormWorkflowStep(
        form,
        1,
        { ...nextStep, auth: null } as any,
        { isStepLoginEnabled: true },
      )

      expect(result.isOk()).toBe(true)
      expect(write).toHaveBeenCalledWith(
        expect.anything(),
        { workflow: [stepOne, nextStep] },
        expect.anything(),
      )
    })
  })

  describe('workflow completeness', () => {
    const FIELD_ID = new ObjectId().toHexString()
    const OTHER_FIELD_ID = new ObjectId().toHexString()

    const MOCK_FORM_FIELDS = [
      { _id: FIELD_ID, fieldType: BasicField.ShortText, title: 'A field' },
      {
        _id: OTHER_FIELD_ID,
        fieldType: BasicField.ShortText,
        title: 'Another field',
      },
    ]

    const completeFirstStep = {
      _id: 'step0',
      workflow_type: WorkflowType.Static,
      emails: [],
      edit: [FIELD_ID],
    }
    const completeSecondStep = {
      _id: 'step1',
      workflow_type: WorkflowType.Static,
      emails: ['someone@example.com'],
      edit: [OTHER_FIELD_ID],
    }
    const incompleteSecondStep = {
      _id: 'step1',
      workflow_type: WorkflowType.Static,
      emails: [],
      edit: [OTHER_FIELD_ID],
    }

    const makeForm = (status: FormStatus, workflow: unknown[]) =>
      ({
        _id: new ObjectId().toHexString(),
        responseMode: FormResponseMode.Multirespondent,
        status,
        form_fields: MOCK_FORM_FIELDS,
        workflow,
      }) as unknown as IPopulatedForm

    const mockDbSuccess = () =>
      jest
        .spyOn(MultirespondentFormModel, 'findOneAndUpdate')
        // @ts-ignore
        .mockReturnValue({
          exec: jest.fn().mockResolvedValue({
            _id: new ObjectId().toHexString(),
            workflow: [],
          }),
        })

    it.each<[string, FormStatus, unknown[], unknown, boolean]>([
      [
        'private, incomplete',
        FormStatus.Private,
        [completeFirstStep],
        incompleteSecondStep,
        true,
      ],
      [
        'public, incomplete',
        FormStatus.Public,
        [completeFirstStep],
        incompleteSecondStep,
        false,
      ],
    ])(
      'createWorkflowStep: %s -> ok=%s',
      async (_name, status, workflow, step, expectOk) => {
        mockDbSuccess()
        const result = await AdminFormService.createWorkflowStep(
          makeForm(status, workflow),
          step as any,
        )
        expect(result.isOk()).toBe(expectOk)
      },
    )

    it('should name the offending step, 1-indexed', async () => {
      const result = await AdminFormService.updateFormWorkflowStep(
        makeForm(FormStatus.Public, [completeFirstStep, completeSecondStep]),
        1,
        incompleteSecondStep as any,
      )
      expect(result._unsafeUnwrapErr()).toBeInstanceOf(MalformedParametersError)
      expect(result._unsafeUnwrapErr().message).toContain('step 2')
    })

    it('should reject emptying a step on a public form', async () => {
      const result = await AdminFormService.updateFormWorkflowStep(
        makeForm(FormStatus.Public, [completeFirstStep, completeSecondStep]),
        1,
        incompleteSecondStep as any,
      )
      expect(result.isErr()).toBe(true)
    })

    it('should reject a deletion that leaves an incomplete step behind, without mutating', async () => {
      const workflow = [
        completeFirstStep,
        completeSecondStep,
        incompleteSecondStep,
      ]
      const result = await AdminFormService.deleteFormWorkflowStep(
        makeForm(FormStatus.Public, workflow),
        1,
      )
      expect(result.isErr()).toBe(true)
      expect(workflow).toHaveLength(3)
    })

    it('should delete the step when the number arrives as a string', async () => {
      jest
        .spyOn(MultirespondentFormModel, 'findOneAndUpdate')
        // @ts-ignore
        .mockReturnValue({
          exec: jest.fn().mockResolvedValue({ _id: 'form', workflow: [] }),
        })
      const workflow = [completeFirstStep, completeSecondStep]

      const result = await AdminFormService.deleteFormWorkflowStep(
        makeForm(FormStatus.Private, workflow),
        '1' as unknown as number,
      )

      expect(result.isOk()).toBe(true)
      expect(MultirespondentFormModel.findOneAndUpdate).toHaveBeenCalledWith(
        expect.anything(),
        { workflow: [completeFirstStep] },
        expect.anything(),
      )
    })

    it('should allow a deletion that leaves a complete workflow', async () => {
      mockDbSuccess()
      const result = await AdminFormService.deleteFormWorkflowStep(
        makeForm(FormStatus.Public, [completeFirstStep, completeSecondStep]),
        1,
      )
      expect(result.isOk()).toBe(true)
    })
  })
})

describe('convertSubmitterIdCollection', () => {
  const makeForm = (overrides: Record<string, unknown> = {}) =>
    ({
      status: FormStatus.Private,
      authType: FormAuthType.CP,
      responseMode: FormResponseMode.Multirespondent,
      isSubmitterIdCollectionEnabled: true,
      increment: jest.fn(),
      ...overrides,
    }) as unknown as IPopulatedForm
  it('saves only if the form is unchanged since it was loaded', async () => {
    const increment = jest.fn()
    const insertFormFields = jest
      .fn()
      .mockResolvedValue({ getSettings: () => ({}) })
    const result = await AdminFormService.convertSubmitterIdCollection(
      makeForm({ increment, insertFormFields }),
    )
    expect(result.isOk()).toBe(true)
    // The version check must be set before the save is sent.
    expect(increment.mock.invocationCallOrder[0]).toBeLessThan(
      insertFormFields.mock.invocationCallOrder[0],
    )
  })
  it('returns a conflict when another request changed the form first', async () => {
    const insertFormFields = jest.fn().mockRejectedValue(
      // @ts-ignore
      new mongoose.Error.VersionError({}, 1, ['form_fields']),
    )
    const result = await AdminFormService.convertSubmitterIdCollection(
      makeForm({ insertFormFields }),
    )
    expect(result._unsafeUnwrapErr()).toEqual(
      new DatabaseConflictError(
        'This form has just been changed. Refresh the page and try again.',
      ),
    )
  })
  it.each([
    { status: FormStatus.Public },
    { isSubmitterIdCollectionEnabled: false },
    { authType: FormAuthType.NIL },
  ])('rejects unavailable conversion %j without writing', async (overrides) => {
    const insertFormFields = jest.fn()
    const result = await AdminFormService.convertSubmitterIdCollection(
      makeForm({ ...overrides, insertFormFields }),
    )
    expect(result.isErr()).toBe(true)
    expect(insertFormFields).not.toHaveBeenCalled()
  })
  it('assigns converted fields to an existing MRF Step 1', async () => {
    const insertFormFields = jest
      .fn()
      .mockResolvedValue({ getSettings: () => ({}) })
    const form = makeForm({
      insertFormFields,
      workflow: [{ edit: ['existing'] }],
    })
    await AdminFormService.convertSubmitterIdCollection(form)
    const [[newFields]] = insertFormFields.mock.calls
    expect(
      (form as unknown as { workflow: { edit: unknown[] }[] }).workflow[0].edit,
    ).toEqual([
      'existing',
      ...newFields.map(({ _id }: { _id: unknown }) => String(_id)),
    ])
  })
  it('converts both Corppass identities in one append operation', async () => {
    const settings = { isSubmitterIdCollectionEnabled: false }
    const insertFormFields = jest
      .fn()
      .mockResolvedValue({ getSettings: () => settings })
    const form = makeForm({ insertFormFields })
    const result = await AdminFormService.convertSubmitterIdCollection(form)
    expect(result._unsafeUnwrap()).toEqual(settings)
    expect(form.isSubmitterIdCollectionEnabled).toBe(false)
    // NRIC/FIN comes first, as in the builder's Corppass panel.
    expect(insertFormFields).toHaveBeenCalledWith([
      expect.objectContaining({
        fieldType: BasicField.Nric,
        corppass: { attr: CorppassAttribute.Uid },
      }),
      expect.objectContaining({
        fieldType: BasicField.Uen,
        corppass: { attr: CorppassAttribute.Uen },
      }),
    ])
  })
})
