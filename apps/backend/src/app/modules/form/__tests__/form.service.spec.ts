import dbHandler from '__tests__/unit/backend/helpers/jest-db'
import { ObjectId } from 'bson'
import {
  BasicField,
  FormAuthType,
  FormResponseMode,
  FormStatus,
  PublicFormDto,
  SubmissionType,
  WorkflowType,
} from 'formsg-shared/types'
import * as CryptoUtils from 'formsg-shared/utils/crypto'
import { merge, times } from 'lodash'
import mongoose from 'mongoose'
import { okAsync } from 'neverthrow'

import getFormModel from 'src/app/models/form.server.model'
import getFormWhitelistSubmitterIdsModel from 'src/app/models/form_whitelist.server.model'
import getSubmissionModel from 'src/app/models/submission.server.model'
import { IFormSchema, IPopulatedForm } from 'src/types'

import * as SmsService from '../../../services/sms/sms.service'
import { ApplicationError, DatabaseError } from '../../core/core.errors'
import { MissingSubmitterIdError } from '../../submission/submission.errors'
import * as SubmissionService from '../../submission/submission.service'
import {
  FormDeletedError,
  FormNotFoundError,
  FormWhitelistSettingNotFoundError,
  PrivateFormError,
} from '../form.errors'
import * as FormService from '../form.service'
import * as HotFormCache from '../hot-form-cache'

const MOCK_FORM_ID = new ObjectId()
const Form = getFormModel(mongoose)
const Submission = getSubmissionModel(mongoose)
const FormWhitelistSubmitterIds = getFormWhitelistSubmitterIdsModel(mongoose)

const mockMultirespondentSubmissionForForm = (
  formId: mongoose.Types.ObjectId,
) => {
  const workflowId = new ObjectId()
  const fieldId = new ObjectId()
  return {
    form: formId,
    submissionType: SubmissionType.Multirespondent,
    form_fields: [{ _id: fieldId, fieldType: BasicField.ShortText }],
    form_logics: [],
    workflow: [
      { _id: workflowId, workflow_type: WorkflowType.Static, emails: [] },
    ],
    submissionPublicKey: 'mockPublicKey',
    encryptedSubmissionSecretKey: 'mockEncryptedSubmissionSecretKey',
    encryptedContent: 'mockEncryptedContent',
    version: 1,
    created: new Date('2020-01-01'),
    workflowStep: 0,
    submittedSteps: [],
  }
}

const MOCK_ADMIN_OBJ_ID = new ObjectId()
const MOCK_FORM_PARAMS = {
  title: 'Test Form',
  admin: String(MOCK_ADMIN_OBJ_ID),
}
const MOCK_ENCRYPTED_FORM_PARAMS = {
  ...MOCK_FORM_PARAMS,
  publicKey: 'mockPublicKey',
  responseMode: FormResponseMode.Encrypt,
}

jest.mock('formsg-shared/utils/crypto')
const MockCryptoUtils = jest.mocked(CryptoUtils)

jest.mock('src/app/services/sms/sms.service')
const MockSmsService = jest.mocked(SmsService)

describe('FormService', () => {
  beforeAll(async () => {
    await dbHandler.connect()
    await dbHandler.insertFormCollectionReqs({
      userId: MOCK_ADMIN_OBJ_ID,
    })
  })

  afterEach(() => jest.clearAllMocks())

  afterAll(async () => {
    await dbHandler.clearDatabase()
    await dbHandler.closeDatabase()
  })

  describe('checkHasRespondentNotWhitelistedFailure', () => {
    it('should check for submitterId whitelisting for multirespondent mode forms', async () => {
      const mockWhitelistId = new ObjectId().toHexString()
      const mockCipherText = 'mockCipherText'
      const findEncryptionPropertiesByIdSpy = jest
        .spyOn(FormWhitelistSubmitterIds, 'findEncryptionPropertiesById')
        .mockResolvedValueOnce({
          myPublicKey: 'mockMyPublicKey',
          myPrivateKey: 'mockMyPrivateKey',
          nonce: Buffer.from('mock-nonce-value').toString('base64'),
        })
      const checkIfSubmitterIdIsWhitelistedSpy = jest
        .spyOn(FormWhitelistSubmitterIds, 'checkIfSubmitterIdIsWhitelisted')
        .mockResolvedValueOnce({ _id: mockWhitelistId } as any)
      MockCryptoUtils.encryptString.mockReturnValueOnce({
        cipherText: mockCipherText,
      } as any)

      const form = {
        _id: new ObjectId(),
        responseMode: FormResponseMode.Multirespondent,
        authType: FormAuthType.SP,
        publicKey: 'mockPublicKey',
        getWhitelistedSubmitterIds: () => ({
          isWhitelistEnabled: true,
          encryptedWhitelistedSubmitterIds: mockWhitelistId,
        }),
      } as unknown as IPopulatedForm

      const result = await FormService.checkHasRespondentNotWhitelistedFailure(
        form,
        'mockSubmitterId',
      )

      expect(findEncryptionPropertiesByIdSpy).toHaveBeenCalledWith(
        mockWhitelistId,
      )
      expect(result.isOk()).toBe(true)
      expect(result._unsafeUnwrap()).toBe(false)

      findEncryptionPropertiesByIdSpy.mockRestore()
      checkIfSubmitterIdIsWhitelistedSpy.mockRestore()
    })

    it('should check for submitterId whitelisting for encrypt mode forms', async () => {
      const mockWhitelistId = new ObjectId().toHexString()
      const mockCipherText = 'mockCipherText'
      const findEncryptionPropertiesByIdSpy = jest
        .spyOn(FormWhitelistSubmitterIds, 'findEncryptionPropertiesById')
        .mockResolvedValueOnce({
          myPublicKey: 'mockMyPublicKey',
          myPrivateKey: 'mockMyPrivateKey',
          nonce: Buffer.from('mock-nonce-value').toString('base64'),
        })
      const checkIfSubmitterIdIsWhitelistedSpy = jest
        .spyOn(FormWhitelistSubmitterIds, 'checkIfSubmitterIdIsWhitelisted')
        .mockResolvedValueOnce({ _id: mockWhitelistId } as any)
      MockCryptoUtils.encryptString.mockReturnValueOnce({
        cipherText: mockCipherText,
      } as any)

      const form = {
        _id: new ObjectId(),
        responseMode: FormResponseMode.Encrypt,
        authType: FormAuthType.SP,
        publicKey: 'mockPublicKey',
        getWhitelistedSubmitterIds: () => ({
          isWhitelistEnabled: true,
          encryptedWhitelistedSubmitterIds: mockWhitelistId,
        }),
      } as unknown as IPopulatedForm

      const result = await FormService.checkHasRespondentNotWhitelistedFailure(
        form,
        'mockSubmitterId',
      )

      expect(findEncryptionPropertiesByIdSpy).toHaveBeenCalledWith(
        mockWhitelistId,
      )
      expect(result.isOk()).toBe(true)
      expect(result._unsafeUnwrap()).toBe(false)

      findEncryptionPropertiesByIdSpy.mockRestore()
      checkIfSubmitterIdIsWhitelistedSpy.mockRestore()
    })
    it('should return false if form is not encrypt or multirespondent mode', async () => {
      const form = {
        _id: new ObjectId(),
        responseMode: FormResponseMode.Email,
        authType: FormAuthType.SP,
      } as unknown as IPopulatedForm

      const result = await FormService.checkHasRespondentNotWhitelistedFailure(
        form,
        'mockSubmitterId',
      )

      expect(result.isOk()).toBe(true)
      expect(result._unsafeUnwrap()).toBe(false)
    })

    it('should return false if form auth type is nil', async () => {
      const form = {
        _id: new ObjectId(),
        responseMode: FormResponseMode.Encrypt,
        authType: FormAuthType.NIL,
      } as unknown as IPopulatedForm

      const result = await FormService.checkHasRespondentNotWhitelistedFailure(
        form,
        'mockSubmitterId',
      )

      expect(result.isOk()).toBe(true)
      expect(result._unsafeUnwrap()).toBe(false)
    })

    it('should return false if form whitelist setting is disabled', async () => {
      const form = {
        _id: new ObjectId(),
        responseMode: FormResponseMode.Encrypt,
        authType: FormAuthType.SP,
        getWhitelistedSubmitterIds: () => ({
          isWhitelistEnabled: false,
          encryptedWhitelistedSubmitterIds: undefined,
        }),
      } as unknown as IPopulatedForm

      const result = await FormService.checkHasRespondentNotWhitelistedFailure(
        form,
        'mockSubmitterId',
      )

      expect(result.isOk()).toBe(true)
      expect(result._unsafeUnwrap()).toBe(false)
    })

    it('should return MissingSubmitterIdError if submitterId is not set but form whitelist setting is enabled', async () => {
      const mockWhitelistId = new ObjectId().toHexString()
      const form = {
        _id: new ObjectId(),
        responseMode: FormResponseMode.Encrypt,
        authType: FormAuthType.SP,
        getWhitelistedSubmitterIds: () => ({
          isWhitelistEnabled: true,
          encryptedWhitelistedSubmitterIds: mockWhitelistId,
        }),
      } as unknown as IPopulatedForm

      const result = await FormService.checkHasRespondentNotWhitelistedFailure(
        form,
        undefined,
      )

      expect(result.isErr()).toBe(true)
      expect(result._unsafeUnwrapErr()).toBeInstanceOf(MissingSubmitterIdError)
    })

    it('should return FormWhitelistSettingNotFoundError if form whitelist setting is enabled but whitelist id is not set', async () => {
      const form = {
        _id: new ObjectId(),
        responseMode: FormResponseMode.Encrypt,
        authType: FormAuthType.SP,
        getWhitelistedSubmitterIds: () => ({
          isWhitelistEnabled: true,
          encryptedWhitelistedSubmitterIds: undefined,
        }),
      } as unknown as IPopulatedForm

      const result = await FormService.checkHasRespondentNotWhitelistedFailure(
        form,
        'mockSubmitterId',
      )

      expect(result.isErr()).toBe(true)
      expect(result._unsafeUnwrapErr()).toBeInstanceOf(
        FormWhitelistSettingNotFoundError,
      )
    })

    it('should return ApplicationError if form does not have a public key', async () => {
      const mockWhitelistId = new ObjectId().toHexString()
      const form = {
        _id: new ObjectId(),
        responseMode: FormResponseMode.Encrypt,
        authType: FormAuthType.SP,
        publicKey: undefined,
        getWhitelistedSubmitterIds: () => ({
          isWhitelistEnabled: true,
          encryptedWhitelistedSubmitterIds: mockWhitelistId,
        }),
      } as unknown as IPopulatedForm

      const result = await FormService.checkHasRespondentNotWhitelistedFailure(
        form,
        'mockSubmitterId',
      )

      expect(result.isErr()).toBe(true)
      expect(result._unsafeUnwrapErr()).toBeInstanceOf(ApplicationError)
    })

    it('should return false if submitterId is whitelisted', async () => {
      const mockWhitelistId = new ObjectId().toHexString()
      const findEncryptionPropertiesByIdSpy = jest
        .spyOn(FormWhitelistSubmitterIds, 'findEncryptionPropertiesById')
        .mockResolvedValueOnce({
          myPublicKey: 'mockMyPublicKey',
          myPrivateKey: 'mockMyPrivateKey',
          nonce: Buffer.from('mock-nonce-value').toString('base64'),
        })
      const checkIfSubmitterIdIsWhitelistedSpy = jest
        .spyOn(FormWhitelistSubmitterIds, 'checkIfSubmitterIdIsWhitelisted')
        .mockResolvedValueOnce({ _id: mockWhitelistId } as any)
      MockCryptoUtils.encryptString.mockReturnValueOnce({
        cipherText: 'mockCipherText',
      } as any)

      const form = {
        _id: new ObjectId(),
        responseMode: FormResponseMode.Encrypt,
        authType: FormAuthType.SP,
        publicKey: 'mockPublicKey',
        getWhitelistedSubmitterIds: () => ({
          isWhitelistEnabled: true,
          encryptedWhitelistedSubmitterIds: mockWhitelistId,
        }),
      } as unknown as IPopulatedForm

      const result = await FormService.checkHasRespondentNotWhitelistedFailure(
        form,
        'mockSubmitterId',
      )

      expect(result.isOk()).toBe(true)
      expect(result._unsafeUnwrap()).toBe(false)

      findEncryptionPropertiesByIdSpy.mockRestore()
      checkIfSubmitterIdIsWhitelistedSpy.mockRestore()
    })

    it('should return true if submitterId is not whitelisted', async () => {
      const mockWhitelistId = new ObjectId().toHexString()
      const findEncryptionPropertiesByIdSpy = jest
        .spyOn(FormWhitelistSubmitterIds, 'findEncryptionPropertiesById')
        .mockResolvedValueOnce({
          myPublicKey: 'mockMyPublicKey',
          myPrivateKey: 'mockMyPrivateKey',
          nonce: Buffer.from('mock-nonce-value').toString('base64'),
        })
      const checkIfSubmitterIdIsWhitelistedSpy = jest
        .spyOn(FormWhitelistSubmitterIds, 'checkIfSubmitterIdIsWhitelisted')
        .mockResolvedValueOnce(false)
      MockCryptoUtils.encryptString.mockReturnValueOnce({
        cipherText: 'mockCipherText',
      } as any)

      const form = {
        _id: new ObjectId(),
        responseMode: FormResponseMode.Encrypt,
        authType: FormAuthType.SP,
        publicKey: 'mockPublicKey',
        getWhitelistedSubmitterIds: () => ({
          isWhitelistEnabled: true,
          encryptedWhitelistedSubmitterIds: mockWhitelistId,
        }),
      } as unknown as IPopulatedForm

      const result = await FormService.checkHasRespondentNotWhitelistedFailure(
        form,
        'mockSubmitterId',
      )

      expect(result.isOk()).toBe(true)
      expect(result._unsafeUnwrap()).toBe(true)

      findEncryptionPropertiesByIdSpy.mockRestore()
      checkIfSubmitterIdIsWhitelistedSpy.mockRestore()
    })

    it('should return ApplicationError if error occurs while checking if submitterId is whitelisted', async () => {
      const mockWhitelistId = new ObjectId().toHexString()
      const findEncryptionPropertiesByIdSpy = jest
        .spyOn(FormWhitelistSubmitterIds, 'findEncryptionPropertiesById')
        .mockRejectedValueOnce(new Error('db error'))

      const form = {
        _id: new ObjectId(),
        responseMode: FormResponseMode.Encrypt,
        authType: FormAuthType.SP,
        publicKey: 'mockPublicKey',
        getWhitelistedSubmitterIds: () => ({
          isWhitelistEnabled: true,
          encryptedWhitelistedSubmitterIds: mockWhitelistId,
        }),
      } as unknown as IPopulatedForm

      const result = await FormService.checkHasRespondentNotWhitelistedFailure(
        form,
        'mockSubmitterId',
      )

      expect(result.isErr()).toBe(true)
      expect(result._unsafeUnwrapErr()).toBeInstanceOf(ApplicationError)
      expect(result._unsafeUnwrapErr().message).toBe(
        'Error while checking if submitterId is whitelisted',
      )

      findEncryptionPropertiesByIdSpy.mockRestore()
    })
  })

  describe('checkHasSingleSubmissionValidationFailure', () => {
    const singleCheckFormId = new ObjectId().toHexString()
    const singleCheckSubmitterId = 'mock-hashed-submitter-id'
    const singleCheckLegacySubmitterId = 'mock-legacy-hashed-submitter-id'

    it('should return false if isSingleSubmission setting is disabled', async () => {
      const existsSpy = jest.spyOn(Submission, 'exists')

      const form = {
        _id: singleCheckFormId,
        responseMode: FormResponseMode.Encrypt,
        isSingleSubmission: false,
      } as unknown as PublicFormDto

      const result =
        await FormService.checkHasSingleSubmissionValidationFailure(
          form,
          singleCheckSubmitterId,
        )

      expect(existsSpy).not.toHaveBeenCalled()
      expect(result.isOk()).toBe(true)
      expect(result._unsafeUnwrap()).toBe(false)

      existsSpy.mockRestore()
    })

    it('should return MissingSubmitterIdError if submitterId is not set and isSingleSubmission setting is enabled', async () => {
      const existsSpy = jest.spyOn(Submission, 'exists')

      const form = {
        _id: singleCheckFormId,
        responseMode: FormResponseMode.Multirespondent,
        isSingleSubmission: true,
      } as unknown as PublicFormDto

      const result =
        await FormService.checkHasSingleSubmissionValidationFailure(form, '')

      expect(existsSpy).not.toHaveBeenCalled()
      expect(result.isErr()).toBe(true)
      expect(result._unsafeUnwrapErr()).toBeInstanceOf(MissingSubmitterIdError)
      expect(result._unsafeUnwrapErr().message).toEqual(
        'Cannot find submitterId which is required for single submission per submitterId form',
      )

      existsSpy.mockRestore()
    })

    it('should count both step-one and pre-migration storage responses if form is mrf and isSingleSubmission setting is enabled', async () => {
      const existsSpy = jest.spyOn(Submission, 'exists').mockResolvedValue(null)

      const form = {
        _id: singleCheckFormId,
        responseMode: FormResponseMode.Multirespondent,
        isSingleSubmission: true,
      } as unknown as PublicFormDto

      const result =
        await FormService.checkHasSingleSubmissionValidationFailure(
          form,
          singleCheckSubmitterId,
        )

      expect(existsSpy).toHaveBeenCalledWith({
        form: singleCheckFormId,
        $or: [
          {
            submissionType: SubmissionType.Multirespondent,
            'submittedSteps.0.submitterId': singleCheckSubmitterId,
          },
          {
            submissionType: SubmissionType.Encrypt,
            submitterId: singleCheckSubmitterId,
          },
        ],
      })
      expect(result.isOk()).toBe(true)
      expect(result._unsafeUnwrap()).toBe(false)

      existsSpy.mockRestore()
    })

    it('should send encrypt mode query if form is encrypt mode and isSingleSubmission setting is enabled', async () => {
      const existsSpy = jest.spyOn(Submission, 'exists').mockResolvedValue(null)

      const form = {
        _id: singleCheckFormId,
        responseMode: FormResponseMode.Encrypt,
        isSingleSubmission: true,
      } as unknown as PublicFormDto

      const result =
        await FormService.checkHasSingleSubmissionValidationFailure(
          form,
          singleCheckSubmitterId,
        )

      expect(existsSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          form: singleCheckFormId,
          submitterId: singleCheckSubmitterId,
        }),
      )
      expect(result.isOk()).toBe(true)
      expect(result._unsafeUnwrap()).toBe(false)

      existsSpy.mockRestore()
    })

    it('should match storage responses under either hash if a legacy submitterId is given', async () => {
      const existsSpy = jest.spyOn(Submission, 'exists').mockResolvedValue(null)

      const form = {
        _id: singleCheckFormId,
        responseMode: FormResponseMode.Encrypt,
        isSingleSubmission: true,
      } as unknown as PublicFormDto

      await FormService.checkHasSingleSubmissionValidationFailure(
        form,
        singleCheckSubmitterId,
        singleCheckLegacySubmitterId,
      )

      expect(existsSpy).toHaveBeenCalledWith({
        form: singleCheckFormId,
        submitterId: {
          $in: [singleCheckSubmitterId, singleCheckLegacySubmitterId],
        },
      })

      existsSpy.mockRestore()
    })

    it('should log a previous-format match if the submitter has already responded', async () => {
      const existsSpy = jest
        .spyOn(Submission, 'exists')
        .mockResolvedValue({ _id: new ObjectId() })
      const logMatchSpy = jest
        .spyOn(SubmissionService, 'logPreviousFormatSubmitterIdMatch')
        .mockResolvedValue()

      const form = {
        _id: singleCheckFormId,
        responseMode: FormResponseMode.Encrypt,
        isSingleSubmission: true,
      } as unknown as PublicFormDto

      const result =
        await FormService.checkHasSingleSubmissionValidationFailure(
          form,
          singleCheckSubmitterId,
          singleCheckLegacySubmitterId,
        )

      expect(result._unsafeUnwrap()).toBe(true)
      expect(logMatchSpy).toHaveBeenCalledWith({
        formId: singleCheckFormId,
        legacySubmitterId: singleCheckLegacySubmitterId,
        logMeta: expect.objectContaining({
          action: 'checkHasSingleSubmissionValidationFailure',
        }),
      })

      existsSpy.mockRestore()
      logMatchSpy.mockRestore()
    })

    it('should match pre-migration storage responses under either hash if form is mrf and a legacy submitterId is given', async () => {
      const existsSpy = jest.spyOn(Submission, 'exists').mockResolvedValue(null)

      const form = {
        _id: singleCheckFormId,
        responseMode: FormResponseMode.Multirespondent,
        isSingleSubmission: true,
      } as unknown as PublicFormDto

      await FormService.checkHasSingleSubmissionValidationFailure(
        form,
        singleCheckSubmitterId,
        singleCheckLegacySubmitterId,
      )

      expect(existsSpy).toHaveBeenCalledWith({
        form: singleCheckFormId,
        $or: [
          {
            submissionType: SubmissionType.Multirespondent,
            'submittedSteps.0.submitterId': singleCheckSubmitterId,
          },
          {
            submissionType: SubmissionType.Encrypt,
            submitterId: {
              $in: [singleCheckSubmitterId, singleCheckLegacySubmitterId],
            },
          },
        ],
      })

      existsSpy.mockRestore()
    })
  })

  describe('deactivateForm', () => {
    it('should call Form.deactivateById', async () => {
      const mock = jest.spyOn(Form, 'deactivateById')
      await FormService.deactivateForm(String(MOCK_FORM_ID))
      expect(mock).toHaveBeenCalledWith(String(MOCK_FORM_ID))
    })

    it('should evict the form from the hot form cache', async () => {
      HotFormCache.setIfHot({
        _id: MOCK_FORM_ID,
        shouldCache: true,
      } as unknown as IPopulatedForm)

      await FormService.deactivateForm(String(MOCK_FORM_ID))

      expect(HotFormCache.get(String(MOCK_FORM_ID))).toBeUndefined()
    })
  })

  describe('retrieveFullFormById', () => {
    it('should return full populated form successfully', async () => {
      // Arrange
      const formId = new ObjectId().toHexString()
      const expectedForm = {
        _id: formId,
        title: 'mock title',
        admin: {
          _id: new ObjectId(),
          email: 'mockEmail@example.com',
        },
      } as unknown as IPopulatedForm
      const retrieveFormSpy = jest
        .spyOn(Form, 'getFullFormById')
        .mockResolvedValueOnce(expectedForm)

      // Act
      const actualResult = await FormService.retrieveFullFormById(formId)

      // Assert
      expect(retrieveFormSpy).toHaveBeenCalledTimes(1)
      expect(actualResult.isOk()).toEqual(true)
      expect(actualResult._unsafeUnwrap()).toEqual(expectedForm)
    })

    it('should return FormNotFoundError if formId is invalid', async () => {
      // Arrange
      const formId = new ObjectId().toHexString()
      // Resolve query to null.
      const retrieveFormSpy = jest
        .spyOn(Form, 'getFullFormById')
        .mockResolvedValueOnce(null)

      // Act
      const actualResult = await FormService.retrieveFullFormById(formId)

      // Assert
      expect(retrieveFormSpy).toHaveBeenCalledTimes(1)
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toBeInstanceOf(FormNotFoundError)
    })

    it('should return FormNotFoundError when retrieved form does not contain admin', async () => {
      // Arrange
      const formId = new ObjectId().toHexString()
      const expectedForm = {
        _id: formId,
        title: 'mock title',
        // Note no admin key-value.
      } as unknown as IPopulatedForm
      const retrieveFormSpy = jest
        .spyOn(Form, 'getFullFormById')
        .mockResolvedValueOnce(expectedForm)

      // Act
      const actualResult = await FormService.retrieveFullFormById(formId)

      // Assert
      expect(retrieveFormSpy).toHaveBeenCalledTimes(1)
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toBeInstanceOf(FormNotFoundError)
    })

    it('should return DatabaseError when error occurs whilst querying database', async () => {
      // Arrange
      const formId = new ObjectId().toHexString()
      // Mock rejection.
      const retrieveFormSpy = jest
        .spyOn(Form, 'getFullFormById')
        .mockRejectedValueOnce(new Error('Some error'))

      // Act
      const actualResult = await FormService.retrieveFullFormById(formId)

      // Assert
      expect(retrieveFormSpy).toHaveBeenCalledTimes(1)
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toBeInstanceOf(DatabaseError)
    })
  })

  describe('retrieveFormKeysById', () => {
    it('should return form successfully', async () => {
      // Arrange
      const formId = new ObjectId().toHexString()
      const expectedForm = {
        _id: formId,
        title: 'mock title',
        admin: {
          _id: new ObjectId(),
          email: 'mockEmail@example.com',
        },
      } as unknown as IPopulatedForm
      const retrieveFormSpy = jest
        .spyOn(Form, 'getFullFormById')
        .mockResolvedValueOnce(expectedForm)

      // Act
      const actualResult = await FormService.retrieveFormKeysById(formId, [
        'title',
        'admin',
      ])

      // Assert
      expect(retrieveFormSpy).toHaveBeenCalledTimes(1)
      expect(actualResult.isOk()).toEqual(true)
      expect(actualResult._unsafeUnwrap()).toEqual(expectedForm)
    })

    it('should return FormNotFoundError if formId is invalid', async () => {
      // Arrange
      const formId = new ObjectId().toHexString()
      // Resolve query to null.
      const retrieveFormSpy = jest
        .spyOn(Form, 'getFullFormById')
        .mockResolvedValueOnce(null)

      // Act
      const actualResult = await FormService.retrieveFormKeysById(formId, [
        'title',
        'admin',
      ])

      // Assert
      expect(retrieveFormSpy).toHaveBeenCalledTimes(1)
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toBeInstanceOf(FormNotFoundError)
    })

    it('should still return retrieved form even when it does not contain admin', async () => {
      // Arrange
      const formId = new ObjectId().toHexString()
      const expectedForm = {
        _id: formId,
        title: 'mock title',
        // Note no admin key-value.
      } as unknown as IPopulatedForm
      const retrieveFormSpy = jest
        .spyOn(Form, 'getFullFormById')
        .mockResolvedValueOnce(expectedForm)

      // Act
      const actualResult = await FormService.retrieveFormKeysById(formId, [
        'title',
      ])

      // Assert
      expect(retrieveFormSpy).toHaveBeenCalledTimes(1)
      expect(actualResult.isOk()).toEqual(true)
      expect(actualResult._unsafeUnwrap()).toEqual(expectedForm)
    })

    it('should return DatabaseError when error occurs whilst querying database', async () => {
      // Arrange
      const formId = new ObjectId().toHexString()
      // Mock rejection.
      const retrieveFormSpy = jest
        .spyOn(Form, 'getFullFormById')
        .mockRejectedValueOnce(new Error('Some error'))

      // Act
      const actualResult = await FormService.retrieveFormKeysById(formId, [
        'title',
        'admin',
      ])

      // Assert
      expect(retrieveFormSpy).toHaveBeenCalledTimes(1)
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toBeInstanceOf(DatabaseError)
    })
  })

  describe('retrieveFormById', () => {
    it('should return form successfully', async () => {
      // Arrange
      const formId = new ObjectId().toHexString()
      const expectedForm = {
        _id: formId,
        title: 'mock title',
        admin: new ObjectId(),
      } as IFormSchema
      const retrieveFormSpy = jest.spyOn(Form, 'findById').mockReturnValueOnce({
        exec: jest.fn().mockResolvedValue(expectedForm),
      } as unknown as mongoose.Query<any, any>)

      // Act
      const actualResult = await FormService.retrieveFormById(formId)

      // Assert
      expect(retrieveFormSpy).toHaveBeenCalledTimes(1)
      expect(actualResult.isOk()).toEqual(true)
      expect(actualResult._unsafeUnwrap()).toEqual(expectedForm)
    })

    it('should return FormNotFoundError if formId is invalid', async () => {
      // Arrange
      const formId = new ObjectId().toHexString()
      // Resolve query to null.
      const retrieveFormSpy = jest.spyOn(Form, 'findById').mockReturnValueOnce({
        exec: jest.fn().mockResolvedValue(null),
      } as unknown as mongoose.Query<any, any>)

      // Act
      const actualResult = await FormService.retrieveFormById(formId)

      // Assert
      expect(retrieveFormSpy).toHaveBeenCalledTimes(1)
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toBeInstanceOf(FormNotFoundError)
    })

    it('should return FormNotFoundError when retrieved form does not contain admin', async () => {
      // Arrange
      const formId = new ObjectId().toHexString()
      const expectedForm = {
        _id: formId,
        title: 'mock title',
        // Note no admin key-value.
      } as IFormSchema
      const retrieveFormSpy = jest.spyOn(Form, 'findById').mockReturnValueOnce({
        exec: jest.fn().mockResolvedValue(expectedForm),
      } as unknown as mongoose.Query<any, any>)

      // Act
      const actualResult = await FormService.retrieveFormById(formId)

      // Assert
      expect(retrieveFormSpy).toHaveBeenCalledTimes(1)
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toBeInstanceOf(FormNotFoundError)
    })

    it('should return DatabaseError when error occurs whilst querying database', async () => {
      // Arrange
      const formId = new ObjectId().toHexString()
      // Mock rejection.
      const retrieveFormSpy = jest.spyOn(Form, 'findById').mockReturnValueOnce({
        exec: jest.fn().mockRejectedValue(new Error('some error')),
      } as unknown as mongoose.Query<any, any>)

      // Act
      const actualResult = await FormService.retrieveFormById(formId)

      // Assert
      expect(retrieveFormSpy).toHaveBeenCalledTimes(1)
      expect(actualResult.isErr()).toEqual(true)
      expect(actualResult._unsafeUnwrapErr()).toBeInstanceOf(DatabaseError)
    })
  })

  describe('checkFormSmsLimitAndDeactivateForm', () => {
    it('should let requests through when form has not yet reached sms threshold limit', async () => {
      // Arrange
      const form = {
        _id: new ObjectId(),
      } as IPopulatedForm

      MockSmsService.retrieveSmsCounts.mockReturnValue(okAsync(1))

      // Act
      const actual = await FormService.checkFormSmsLimitAndDeactivateForm(form)

      // Assert
      expect(actual._unsafeUnwrap()).toEqual(form)
    })

    it('should let requests through when form does not have any mobile isVerifiable field', async () => {
      // Arrange
      const form = {
        _id: new ObjectId(),
        form_fields: [{ fieldType: BasicField.Mobile, isVerifiable: false }],
      } as IPopulatedForm

      MockSmsService.retrieveSmsCounts.mockReturnValue(okAsync(10001))

      // Act
      const actual = await FormService.checkFormSmsLimitAndDeactivateForm(form)

      // Assert
      expect(actual._unsafeUnwrap()).toEqual(form)
    })

    it('should not let requests through when form has reached the sms threshold limit', async () => {
      // Arrange
      const formParams = merge({}, MOCK_ENCRYPTED_FORM_PARAMS, {
        status: FormStatus.Public,
        form_fields: [{ fieldType: BasicField.Mobile, isVerifiable: true }],
      })
      const validForm = new Form(formParams)
      const form = (await validForm.save()) as IPopulatedForm

      MockSmsService.retrieveSmsCounts.mockReturnValue(okAsync(10001))

      // Act
      const actual = await FormService.checkFormSmsLimitAndDeactivateForm(form)

      // Assert
      expect(actual._unsafeUnwrapErr()).toEqual(
        new PrivateFormError(
          'Sms Verification made after form submission limit was reached',
          form.title,
        ),
      )
      const updated = await Form.findById(form._id)
      expect(updated!.status).toBe('PRIVATE')
    })
  })

  describe('checkFormSubmissionLimitAndDeactivateForm', () => {
    describe('for storage mode forms', () => {
      it('should let requests through when form has no submission limit', async () => {
        // Arrange
        const form = {
          responseMode: FormResponseMode.Encrypt,
          _id: new ObjectId(),
          submissionLimit: null,
        } as IPopulatedForm

        // Act
        const actual =
          await FormService.checkFormSubmissionLimitAndDeactivateForm(form)

        // Assert
        expect(actual._unsafeUnwrap()).toEqual(form)
      })

      it('should return the form when the submission limit is not reached', async () => {
        // Arrange
        const formParams = merge({}, MOCK_ENCRYPTED_FORM_PARAMS, {
          status: FormStatus.Public,
          submissionLimit: 10,
        })
        const validForm = new Form(formParams)
        const form = await validForm.save()

        const submissionPromises = times(5, () =>
          Submission.create({
            form: form._id,
            myInfoFields: [],
            submissionType: SubmissionType.Encrypt,
            encryptedContent: 'mockEncryptedContent',
            version: 1,
            created: new Date('2020-01-01'),
          }),
        )
        await Promise.all(submissionPromises)

        // Act
        const actual =
          await FormService.checkFormSubmissionLimitAndDeactivateForm(
            form as IPopulatedForm,
          )

        // Assert
        expect(actual._unsafeUnwrap()).toBe(form)
      })

      it('should not let requests through and deactivate form when form has reached submission limit', async () => {
        // Arrange
        const formParams = merge({}, MOCK_ENCRYPTED_FORM_PARAMS, {
          status: FormStatus.Public,
          submissionLimit: 5,
        })
        const validForm = new Form(formParams)
        const form = (await validForm.save()) as IPopulatedForm

        const submissionPromises = times(5, () =>
          Submission.create({
            form: form._id,
            myInfoFields: [],
            submissionType: SubmissionType.Encrypt,
            encryptedContent: 'mockEncryptedContent',
            version: 1,
            created: new Date('2020-01-01'),
          }),
        )
        await Promise.all(submissionPromises)

        // Act
        const actual =
          await FormService.checkFormSubmissionLimitAndDeactivateForm(form)

        // Assert
        expect(actual._unsafeUnwrapErr()).toEqual(
          new PrivateFormError(
            'Submission made after form submission limit was reached',
            form.title,
          ),
        )
        const updated = await Form.findById(form._id)
        expect(updated!.status).toBe('PRIVATE')
      })
    })

    describe('for mrf forms', () => {
      it('should let requests through when form has no submission limit', async () => {
        // Arrange
        const form = {
          _id: new ObjectId(),
          responseMode: FormResponseMode.Multirespondent,
          submissionLimit: null,
        } as IPopulatedForm

        // Act
        const actual =
          await FormService.checkFormSubmissionLimitAndDeactivateForm(form)

        // Assert
        expect(actual._unsafeUnwrap()).toEqual(form)
      })

      it('should return the form when the submission limit is not reached', async () => {
        // Arrange
        const formParams = merge({}, MOCK_ENCRYPTED_FORM_PARAMS, {
          responseMode: FormResponseMode.Multirespondent,
          status: FormStatus.Public,
          submissionLimit: 10,
        })
        const validForm = new Form(formParams)
        const form = await validForm.save()

        const submissionPromises = times(5, () =>
          Submission.create(mockMultirespondentSubmissionForForm(form._id)),
        )
        await Promise.all(submissionPromises)

        // Act
        const actual =
          await FormService.checkFormSubmissionLimitAndDeactivateForm(
            form as IPopulatedForm,
          )

        // Assert
        expect(actual._unsafeUnwrap()).toBe(form)
      })

      it('should not let requests through and deactivate form when form has reached submission limit', async () => {
        // Arrange
        const formParams = merge({}, MOCK_ENCRYPTED_FORM_PARAMS, {
          responseMode: FormResponseMode.Multirespondent,
          status: FormStatus.Public,
          submissionLimit: 5,
        })
        const validForm = new Form(formParams)
        const form = (await validForm.save()) as IPopulatedForm

        const submissionPromises = times(5, () =>
          Submission.create(mockMultirespondentSubmissionForForm(form._id)),
        )
        await Promise.all(submissionPromises)

        // Act
        const actual =
          await FormService.checkFormSubmissionLimitAndDeactivateForm(form)

        // Assert
        expect(actual._unsafeUnwrapErr()).toEqual(
          new PrivateFormError(
            'Submission made after form submission limit was reached',
            form.title,
          ),
        )
        const updated = await Form.findById(form._id)
        expect(updated!.status).toBe('PRIVATE')
      })

      it('should count pre-migration encrypt submissions towards the submission limit', async () => {
        // Arrange
        // A mode-migrated multirespondent form retains its pre-migration
        // encrypt submissions; both types count towards the limit.
        const formParams = merge({}, MOCK_ENCRYPTED_FORM_PARAMS, {
          responseMode: FormResponseMode.Multirespondent,
          status: FormStatus.Public,
          submissionLimit: 5,
        })
        const validForm = new Form(formParams)
        const form = (await validForm.save()) as IPopulatedForm

        const encryptSubmissionPromises = times(3, () =>
          Submission.create({
            form: form._id,
            myInfoFields: [],
            submissionType: SubmissionType.Encrypt,
            encryptedContent: 'mockEncryptedContent',
            version: 1,
            created: new Date('2020-01-01'),
          }),
        )
        const mrfSubmissionPromises = times(2, () =>
          Submission.create(mockMultirespondentSubmissionForForm(form._id)),
        )
        await Promise.all([
          ...encryptSubmissionPromises,
          ...mrfSubmissionPromises,
        ])

        // Act
        const actual =
          await FormService.checkFormSubmissionLimitAndDeactivateForm(form)

        // Assert
        expect(actual._unsafeUnwrapErr()).toEqual(
          new PrivateFormError(
            'Submission made after form submission limit was reached',
            form.title,
          ),
        )
        const updated = await Form.findById(form._id)
        expect(updated!.status).toBe('PRIVATE')
      })
    })
  })

  describe('isFormPublic', () => {
    it('should return true when form is public', async () => {
      // Arrange
      const form = {
        _id: new ObjectId(),
        // Form public.
        status: FormStatus.Public,
      } as IPopulatedForm

      // Act
      const actual = FormService.isFormPublic(form)

      // Assert
      expect(actual._unsafeUnwrap()).toEqual(true)
    })

    it('should return PrivateFormError when a public form is past its scheduled expiry', async () => {
      const form = {
        _id: new ObjectId(),
        status: FormStatus.Public,
        closeAt: new Date(Date.now() - 60 * 1000),
        inactiveMessage: 'test inactive message',
      } as unknown as IPopulatedForm

      const actual = FormService.isFormPublic(form)

      expect(actual._unsafeUnwrapErr()).toEqual(
        new PrivateFormError(form.inactiveMessage, form.title),
      )
    })

    it('should return PrivateFormError when the expiry is exactly now', async () => {
      // The deadline is inclusive: 2359 means closed at 2359.
      const now = new Date()
      jest.useFakeTimers().setSystemTime(now)
      const form = {
        _id: new ObjectId(),
        status: FormStatus.Public,
        closeAt: now,
        inactiveMessage: 'test inactive message',
      } as unknown as IPopulatedForm

      const actual = FormService.isFormPublic(form)

      jest.useRealTimers()
      expect(actual.isErr()).toEqual(true)
    })

    it('should return true when a public form has a future expiry', async () => {
      const form = {
        _id: new ObjectId(),
        status: FormStatus.Public,
        closeAt: new Date(Date.now() + 60 * 60 * 1000),
      } as unknown as IPopulatedForm

      const actual = FormService.isFormPublic(form)

      expect(actual._unsafeUnwrap()).toEqual(true)
    })

    it('should return true when a public form has no expiry set', async () => {
      const form = {
        _id: new ObjectId(),
        status: FormStatus.Public,
        closeAt: null,
      } as unknown as IPopulatedForm

      const actual = FormService.isFormPublic(form)

      expect(actual._unsafeUnwrap()).toEqual(true)
    })

    it('should still report a deleted form as deleted even when past its expiry', async () => {
      const form = {
        _id: new ObjectId(),
        status: FormStatus.Archived,
        closeAt: new Date(Date.now() - 60 * 1000),
      } as unknown as IPopulatedForm

      const actual = FormService.isFormPublic(form)

      expect(actual._unsafeUnwrapErr()).toEqual(new FormDeletedError())
    })

    it('should return FormDeletedError when form has been deleted', async () => {
      // Arrange
      const form = {
        _id: new ObjectId(),
        // Form deleted.
        status: FormStatus.Archived,
      } as IPopulatedForm

      // Act
      const actual = FormService.isFormPublic(form)

      // Assert
      expect(actual._unsafeUnwrapErr()).toEqual(new FormDeletedError())
    })

    it('should return PrivateFormError with form inactive message and title when form is private', async () => {
      // Arrange
      const form = {
        _id: new ObjectId(),
        // Form private.
        status: FormStatus.Private,
        inactiveMessage: 'test inactive message',
      } as IPopulatedForm

      // Act
      const actual = FormService.isFormPublic(form)

      // Assert
      expect(actual._unsafeUnwrapErr()).toEqual(
        new PrivateFormError(form.inactiveMessage, form.title),
      )
    })

    it('should return ApplicationError when form does not have status', async () => {
      // Arrange
      const form = {
        _id: new ObjectId(),
        // Form without status.
      } as IPopulatedForm

      // Act
      const actual = FormService.isFormPublic(form)

      // Assert
      expect(actual._unsafeUnwrapErr()).toEqual(new ApplicationError())
    })
  })
})
