/* eslint-disable @typescript-eslint/ban-ts-comment */
import {
  createAuthedSession,
  logoutSession,
} from '__tests__/integration/helpers/express-auth'
import { setupApp } from '__tests__/integration/helpers/express-setup'
import { buildCelebrateError } from '__tests__/unit/backend/helpers/celebrate'
import { generateDefaultField } from '__tests__/unit/backend/helpers/generate-form-data'
import dbHandler from '__tests__/unit/backend/helpers/jest-db'
import { jsonParseStringify } from '__tests__/unit/backend/helpers/serialize-data'
import { CLIENT_CHECKBOX_OTHERS_INPUT_VALUE } from 'formsg-shared/constants/form'
import {
  BasicField,
  FormColorTheme,
  FormEndPage,
  FormLogoState,
  FormOrigin,
  FormResponseMode,
  FormStartPage,
  FormStatus,
} from 'formsg-shared/types'
import { omit, pick } from 'lodash'
import mongoose, { Types } from 'mongoose'
import { err, errAsync, okAsync } from 'neverthrow'
import supertest, { Session } from 'supertest-session'

import { statsdClient } from 'src/app/config/datadog-statsd-client'
import getAdminFeedbackModel from 'src/app/models/admin_feedback.server.model'
import getFormModel, {
  getEmailFormModel,
  getEncryptedFormModel,
} from 'src/app/models/form.server.model'
import getUserModel from 'src/app/models/user.server.model'
import * as AuthService from 'src/app/modules/auth/auth.service'
import {
  DatabaseError,
  DatabasePayloadSizeError,
} from 'src/app/modules/core/core.errors'
import { formatErrorRecoveryMessage } from 'src/app/utils/handle-mongo-error'
import { IAdminFeedbackSchema, IPopulatedForm, IUserSchema } from 'src/types'

import * as AdminFormService from '../../../../../../modules/form/admin-form/admin-form.service'
import { AdminFormsRouter } from '../admin-forms.routes'

// Prevent rate limiting.
jest.mock('src/app/utils/limit-rate')
jest.mock('nodemailer', () => ({
  createTransport: jest.fn().mockReturnValue({
    sendMail: jest.fn().mockResolvedValue(true),
  }),
}))

// Avoid async refresh calls
jest.mock('src/app/modules/spcp/spcp.oidc.client.ts')

const UserModel = getUserModel(mongoose)
const FormModel = getFormModel(mongoose)
const EmailFormModel = getEmailFormModel(mongoose)
const EncryptFormModel = getEncryptedFormModel(mongoose)
const AdminFeedbackModel = getAdminFeedbackModel(mongoose)

const app = setupApp('/admin/forms', AdminFormsRouter, {
  setupWithAuth: true,
})

describe('admin-form.form.routes', () => {
  let request: Session
  let defaultUser: IUserSchema

  beforeAll(async () => await dbHandler.connect())
  beforeEach(async () => {
    request = supertest(app)
    const { user } = await dbHandler.insertFormCollectionReqs()
    // Default all requests to come from authenticated user.
    request = await createAuthedSession(user.email, request)
    defaultUser = user
  })
  afterEach(async () => {
    await dbHandler.clearDatabase()
    jest.restoreAllMocks()
  })
  afterAll(async () => await dbHandler.closeDatabase())

  describe('GET /admin/forms', () => {
    it('should return 200 with empty array when user has no forms', async () => {
      // Act
      const response = await request.get('/admin/forms')

      // Assert
      expect(response.status).toEqual(200)
      expect(response.body).toEqual([])
    })

    it('should return 200 with a list of forms managed by the user', async () => {
      // Arrange
      // Create separate user
      const collabUser = (
        await dbHandler.insertFormCollectionReqs({
          userId: new Types.ObjectId(),
          mailName: 'collab-user',
          shortName: 'collabUser',
        })
      ).user

      const ownForm = await EmailFormModel.create({
        title: 'Own form',
        emails: [defaultUser.email],
        admin: defaultUser._id,
      })
      const collabForm = await EncryptFormModel.create({
        title: 'Collab form',
        publicKey: 'some public key',
        emails: [],
        admin: collabUser._id,
        permissionList: [{ email: defaultUser.email }],
      })
      // Create already archived form, should not be fetched even though
      // owner is defaultUser
      await EmailFormModel.create({
        title: 'Archived form',
        emails: defaultUser.email,
        admin: defaultUser._id,
        status: FormStatus.Archived,
      })
      // Create form that user is not collaborator/admin of. Should not be
      // fetched.
      await EncryptFormModel.create({
        title: 'Does not matter',
        publicKey: 'abracadabra',
        emails: [],
        admin: collabUser._id,
        // No permissions for anyone else.
      })

      // Act
      const response = await request.get('/admin/forms')

      // Assert
      // Should only receive ownForm and collabForm
      const expected = await FormModel.find({
        _id: {
          $in: [ownForm._id, collabForm._id],
        },
      })
        .select('_id title admin lastModified status responseMode')
        .sort('-lastModified')
        .populate({
          path: 'admin',
          populate: {
            path: 'agency',
          },
        })
        .lean()
      expect(response.body).toEqual(jsonParseStringify(expected))
      expect(response.status).toEqual(200)
    })

    it('should return 401 when user is not logged in', async () => {
      // Arrange
      await logoutSession(request)

      // Act
      const response = await request.get('/admin/forms')

      // Assert
      expect(response.status).toEqual(401)
      expect(response.body).toEqual({
        message: 'User is unauthorized.',
        messageKey: 'features.login.backendErrors.unauthorized',
      })
    })

    it('should return 422 when user of given id cannot be found in the database', async () => {
      // Arrange
      // Delete user after login.
      await dbHandler.clearCollection(UserModel.collection.name)

      // Act
      const response = await request.get('/admin/forms')

      // Assert
      expect(response.status).toEqual(422)
      expect(response.body).toEqual({ message: 'User not found' })
    })

    it('should return 500 when database errors occur', async () => {
      // Arrange
      // Mock database error.
      jest
        .spyOn(FormModel, 'getMetaByUserIdOrEmail')
        .mockRejectedValueOnce(new Error('something went wrong'))

      // Act
      const response = await request.get('/admin/forms')

      // Assert
      expect(response.status).toEqual(500)
      expect(response.body).toEqual({
        message: 'Something went wrong. Please try again.',
      })
    })
  })

  describe('POST /admin/forms', () => {
    it('should return 200 with newly created email mode form', async () => {
      // Arrange
      const createEmailParams = {
        form: {
          emails: defaultUser.email,
          responseMode: 'email',
          title: 'email mode form test',
          // Extra keys should be fine.
          someExtraKey: 'extra value that will be ignored.',
        },
      }

      // Act
      const response = await request
        .post('/admin/forms')
        .send(createEmailParams)

      // Assert
      expect(response.status).toEqual(200)
      expect(response.body).toEqual(
        expect.objectContaining({
          admin: String(defaultUser._id),
          emails: [defaultUser.email],
          responseMode: FormResponseMode.Email,
          status: FormStatus.Private,
          title: createEmailParams.form.title,
          form_fields: [],
          form_logics: [],
        }),
      )
    })

    it('should offer save draft on a form created from scratch', async () => {
      // Act
      const response = await request.post('/admin/forms').send({
        form: {
          emails: defaultUser.email,
          responseMode: FormResponseMode.Email,
          title: 'new form gets save draft',
        },
      })

      // Assert
      expect(response.status).toEqual(200)
      expect(response.body.isSaveDraftEnabled).toEqual(true)
      const saved = await FormModel.findById(response.body._id)
      expect(saved?.isSaveDraftEnabled).toEqual(true)
    })

    it('should return 200 with newly created storage mode form', async () => {
      // Arrange
      const createStorageParams = {
        form: {
          responseMode: 'encrypt',
          title: 'storage mode form test',
          publicKey: 'some random public key',
          emails: [],
          // Extra keys should be fine.
          someExtraKey: 'extra value that will be ignored.',
        },
      }

      // Act
      const response = await request
        .post('/admin/forms')
        .send(createStorageParams)

      // Assert
      expect(response.status).toEqual(200)
      expect(response.body).toEqual(
        expect.objectContaining({
          admin: String(defaultUser._id),
          publicKey: createStorageParams.form.publicKey,
          emails: [],
          responseMode: FormResponseMode.Encrypt,
          status: FormStatus.Private,
          title: createStorageParams.form.title,
          form_fields: [],
          form_logics: [],
        }),
      )
    })

    it('should persist form origins onto metadata when creating an MRF form', async () => {
      // Arrange
      const createMrfParams = {
        form: {
          responseMode: FormResponseMode.Multirespondent,
          title: 'mrf form with paper origin',
          publicKey: 'some random public key',
          metadata: {
            formOrigins: {
              value: [FormOrigin.Paper, FormOrigin.DigitalSpreadsheet],
            },
          },
        },
      }

      // Act
      const response = await request.post('/admin/forms').send(createMrfParams)

      // Assert
      expect(response.status).toEqual(200)
      expect(response.body).toEqual(
        expect.objectContaining({
          responseMode: FormResponseMode.Multirespondent,
          metadata: expect.objectContaining({
            formOrigins: {
              value: [FormOrigin.Paper, FormOrigin.DigitalSpreadsheet],
            },
          }),
        }),
      )
      // Persisted in a single create write (no follow-up update).
      const saved = await FormModel.findById(response.body._id)
      expect(saved?.metadata?.formOrigins).toEqual({
        value: [FormOrigin.Paper, FormOrigin.DigitalSpreadsheet],
      })
    })

    it('should return 400 when an unrecognised form origin code is provided', async () => {
      // Act
      const response = await request.post('/admin/forms').send({
        form: {
          responseMode: FormResponseMode.Multirespondent,
          title: 'mrf form with bad origin',
          publicKey: 'some random public key',
          metadata: { formOrigins: { value: ['not-a-real-origin'] } },
        },
      })

      // Assert
      expect(response.status).toEqual(400)
      expect(response.body.message).toEqual('Validation failed')
    })

    it('should return 400 when form origins contain duplicate values', async () => {
      // Act
      const response = await request.post('/admin/forms').send({
        form: {
          responseMode: FormResponseMode.Multirespondent,
          title: 'mrf form with duplicate origins',
          publicKey: 'some random public key',
          metadata: {
            formOrigins: { value: [FormOrigin.Paper, FormOrigin.Paper] },
          },
        },
      })

      // Assert
      expect(response.status).toEqual(400)
      expect(response.body.message).toEqual('Validation failed')
    })

    it('should return 200 when no form origins are provided (legacy / flag-off)', async () => {
      // Act
      const response = await request.post('/admin/forms').send({
        form: {
          responseMode: FormResponseMode.Multirespondent,
          title: 'mrf form without origins',
          publicKey: 'some random public key',
        },
      })

      // Assert
      expect(response.status).toEqual(200)
    })

    it('should persist form origins on a non-MRF create (origins are best-effort, mode-agnostic)', async () => {
      const response = await request.post('/admin/forms').send({
        form: {
          responseMode: FormResponseMode.Encrypt,
          title: 'storage form with origins',
          publicKey: 'some random public key',
          emails: [],
          metadata: { formOrigins: { value: [FormOrigin.Paper] } },
        },
      })

      // Assert
      expect(response.status).toEqual(200)
      const saved = await FormModel.findById(response.body._id)
      expect(saved?.metadata?.formOrigins).toEqual({
        value: [FormOrigin.Paper],
      })
    })

    it('should persist an "Other" origin with its free-text detail in othersInput', async () => {
      const response = await request.post('/admin/forms').send({
        form: {
          responseMode: FormResponseMode.Multirespondent,
          title: 'mrf form with other origin',
          publicKey: 'some random public key',
          metadata: {
            formOrigins: {
              value: [FormOrigin.Paper, CLIENT_CHECKBOX_OTHERS_INPUT_VALUE],
              othersInput: 'Carrier pigeon',
            },
          },
        },
      })

      // Assert
      expect(response.status).toEqual(200)
      const saved = await FormModel.findById(response.body._id)
      expect(saved?.metadata?.formOrigins).toEqual({
        value: [FormOrigin.Paper, CLIENT_CHECKBOX_OTHERS_INPUT_VALUE],
        othersInput: 'Carrier pigeon',
      })
    })

    it('should return 400 when metadata contains keys other than formOrigins', async () => {
      // The rest of FormMetadata (e.g. internal counters) is server-managed.
      const response = await request.post('/admin/forms').send({
        form: {
          responseMode: FormResponseMode.Multirespondent,
          title: 'mrf form with smuggled metadata',
          publicKey: 'some random public key',
          metadata: {
            formOrigins: { value: [FormOrigin.Paper] },
            mfb_text_prompt_count: 9000,
          },
        },
      })

      // Assert
      expect(response.status).toEqual(400)
      expect(response.body.message).toEqual('Validation failed')
    })

    it('should return 400 when formOrigins contains keys other than value/othersInput', async () => {
      const response = await request.post('/admin/forms').send({
        form: {
          responseMode: FormResponseMode.Multirespondent,
          title: 'mrf form with bad formOrigins shape',
          publicKey: 'some random public key',
          metadata: {
            formOrigins: { value: [FormOrigin.Paper], unexpected: true },
          },
        },
      })

      // Assert
      expect(response.status).toEqual(400)
      expect(response.body.message).toEqual('Validation failed')
    })

    it('should return 400 when form origins value is an empty array', async () => {
      const response = await request.post('/admin/forms').send({
        form: {
          responseMode: FormResponseMode.Multirespondent,
          title: 'mrf form with empty origins',
          publicKey: 'some random public key',
          metadata: { formOrigins: { value: [] } },
        },
      })

      // Assert
      expect(response.status).toEqual(400)
    })

    it('should return 400 when body.form.publicKey is missing', async () => {
      // Act
      const response = await request.post('/admin/forms').send({
        form: {
          responseMode: 'encrypt',
          title: 'storage mode form test',
          emails: [],
          // Missing publicKey value.
        },
      })

      // Assert
      expect(response.status).toEqual(400)
      expect(response.body).toEqual(
        buildCelebrateError({ body: { key: 'form.publicKey' } }),
      )
    })

    it('should return 200 when body.form.emails is an empty array when creating an encrypt form', async () => {
      // Act
      const response = await request.post('/admin/forms').send({
        form: {
          title: 'new encrypt form',
          responseMode: FormResponseMode.Encrypt,
          publicKey: 'some random public key',
          emails: [],
        },
      })

      // Assert
      expect(response.status).toEqual(200)
      expect(response.body).toEqual(
        expect.objectContaining({
          admin: String(defaultUser._id),
          emails: [],
          responseMode: FormResponseMode.Encrypt,
          status: FormStatus.Private,
          title: 'new encrypt form',
          form_fields: [],
          form_logics: [],
        }),
      )
    })

    it('should return 400 when body.form.emails is not present when creating an encrypt form', async () => {
      // Prepare
      const createStorageParams = {
        form: {
          responseMode: 'encrypt',
          title: 'storage mode form test',
          publicKey: 'some random public key',
          // Missing emails value.
        },
      }

      // Act
      const response = await request
        .post('/admin/forms')
        .send(createStorageParams)

      // Assert
      expect(response.status).toEqual(400)
      expect(response.body).toEqual(
        buildCelebrateError({ body: { key: 'form.emails' } }),
      )
    })

    it('should return 400 when body.form.responseMode is missing', async () => {
      // Act
      const response = await request.post('/admin/forms').send({
        form: {
          // responseMode missing.
          title: 'storage mode form test',
          emails: 'some@example.com',
        },
      })

      // Assert
      expect(response.status).toEqual(400)
      expect(response.body).toEqual(
        buildCelebrateError({ body: { key: 'form.responseMode' } }),
      )
    })

    it('should return 400 when body.form.title is missing', async () => {
      // Act
      const response = await request.post('/admin/forms').send({
        form: {
          // title is missing.
          responseMode: FormResponseMode.Email,
          emails: 'some@example.com',
        },
      })

      // Assert
      expect(response.status).toEqual(400)
      expect(response.body).toEqual(
        buildCelebrateError({ body: { key: 'form.title' } }),
      )
    })

    it('should return 400 when body.form.emails is missing when creating an email form', async () => {
      // Act
      const response = await request.post('/admin/forms').send({
        form: {
          title: 'new email form',
          responseMode: FormResponseMode.Email,
          // body.emails missing.
        },
      })

      // Assert
      expect(response.status).toEqual(400)
      expect(response.body).toEqual(
        buildCelebrateError({
          body: { key: 'form.emails' },
        }),
      )
    })

    it('should return 400 when body.form.emails is an empty string when creating an email form', async () => {
      // Act
      const response = await request.post('/admin/forms').send({
        form: {
          title: 'new email form',
          responseMode: FormResponseMode.Email,
          emails: '',
        },
      })

      // Assert
      expect(response.status).toEqual(400)
      expect(response.body).toEqual(
        buildCelebrateError({
          body: {
            key: 'form.emails',
            message: '"form.emails" is not allowed to be empty',
          },
        }),
      )
    })

    it('should return 400 when body.form.emails is an empty array when creating an email form', async () => {
      // Act
      const response = await request.post('/admin/forms').send({
        form: {
          title: 'new email form',
          responseMode: FormResponseMode.Email,
          emails: [],
        },
      })

      // Assert
      expect(response.status).toEqual(400)
      expect(response.body).toEqual(
        buildCelebrateError({
          body: {
            key: 'form.emails',
            message: '"form.emails" must contain at least 1 items',
          },
        }),
      )
    })

    it('should return 400 when body.form.publicKey is missing when creating a storage mode form', async () => {
      // Act
      const response = await request.post('/admin/forms').send({
        form: {
          title: 'new storage mode form',
          responseMode: FormResponseMode.Encrypt,
          emails: [],
          // publicKey missing.
        },
      })

      // Assert
      expect(response.status).toEqual(400)
      expect(response.body).toEqual(
        buildCelebrateError({
          body: {
            key: 'form.publicKey',
          },
        }),
      )
    })

    it('should return 400 when body.form.publicKey is an empty string when creating a storage mode form', async () => {
      // Act
      const response = await request.post('/admin/forms').send({
        form: {
          title: 'new storage mode form',
          responseMode: FormResponseMode.Encrypt,
          emails: [],
          publicKey: '',
        },
      })

      // Assert
      expect(response.status).toEqual(400)
      expect(response.body).toEqual(
        buildCelebrateError({
          body: {
            key: 'form.publicKey',
            message: '"form.publicKey" contains an invalid value',
          },
        }),
      )
    })

    it('should return 401 when user is not logged in', async () => {
      // Arrange
      await logoutSession(request)

      // Act
      const response = await request
        .post('/admin/forms')
        .send('does not matter')

      // Assert
      expect(response.status).toEqual(401)
      expect(response.body).toEqual({
        message: 'User is unauthorized.',
        messageKey: 'features.login.backendErrors.unauthorized',
      })
    })

    it('should return 413 when a payload for created form exceeds the size limit', async () => {
      // Arrange
      const createStorageParams = {
        form: {
          responseMode: 'encrypt',
          title: 'storage mode form test',
          publicKey: 'some random public key',
          emails: [],
        },
      }

      const payloadSizeError = new DatabasePayloadSizeError(
        'Creating a real > 16MB file in tests did not seem like a good idea',
      )
      jest
        .spyOn(AdminFormService, 'createForm')
        .mockReturnValueOnce(errAsync(payloadSizeError))

      // Act
      const response = await request
        .post('/admin/forms')
        .send(createStorageParams)

      // Assert
      expect(response.status).toEqual(413)
      expect(response.body).toEqual({ message: payloadSizeError.message })
    })

    it('should return 422 when user cannot be found in the database', async () => {
      // Arrange
      const createEmailParams = {
        form: {
          emails: defaultUser.email,
          responseMode: 'email',
          title: 'email mode form test',
        },
      }
      await dbHandler.clearCollection(UserModel.collection.name)

      // Act
      const response = await request
        .post('/admin/forms')
        .send(createEmailParams)

      // Assert
      expect(response.status).toEqual(422)
      expect(response.body).toEqual({ message: 'User not found' })
    })

    it('should return 422 when form creation results in a database validation error', async () => {
      // Arrange
      const emailParamsWithInvalidDomain = {
        form: {
          emails: defaultUser.email,
          responseMode: 'email',
          title: 'email mode form test should fail',
          permissionList: [{ email: 'not a valid email' }],
        },
      }

      // Act
      const response = await request
        .post('/admin/forms')
        .send(emailParamsWithInvalidDomain)

      // Assert
      expect(response.status).toEqual(422)
      expect(response.body).toEqual({
        message:
          'Error: [Failed to update collaborators list.]. Please refresh and try again. If you still need help, email us at form@open.gov.sg.',
      })
    })

    it('should return 500 when database error occurs whilst creating a form', async () => {
      // Arrange
      const createStorageParams = {
        form: {
          responseMode: 'encrypt',
          title: 'storage mode form test',
          publicKey: 'some random public key',
          emails: [],
        },
      }

      const databaseError = new DatabaseError('something went wrong')
      jest
        .spyOn(AdminFormService, 'createForm')
        .mockReturnValueOnce(errAsync(databaseError))

      // Act
      const response = await request
        .post('/admin/forms')
        .send(createStorageParams)

      // Assert
      expect(response.status).toEqual(500)
      expect(response.body).toEqual({
        message: databaseError.message,
      })
    })
  })

  describe('GET /admin/forms/all-transfer-owner', () => {
    it('should return 200 with true if all forms were transferred to new owner', async () => {
      // Arrange
      const newOwner = (
        await dbHandler.insertFormCollectionReqs({
          userId: new Types.ObjectId(),
          mailName: 'new-owner',
          shortName: 'newOwner',
        })
      ).user

      // Act
      const response = await request
        .post(`/admin/forms/all-transfer-owner`)
        .send({
          email: newOwner.email,
        })

      // Assert
      expect(response.status).toEqual(200)
      expect(response.body).toEqual(true)
    })

    it('should return 400 when body.email is an invalid email', async () => {
      // Act
      const response = await request
        .post(`/admin/forms/all-transfer-owner`)
        .send({ email: 'not an email' })

      // Assert
      expect(response.status).toEqual(400)
      expect(response.body).toEqual({
        ...buildCelebrateError(
          { body: { key: 'email', message: 'Please enter a valid email' } },
          { message: 'Please enter a valid email' },
        ),
        messageKey:
          'features.adminForm.backendErrors.collaborators.invalidEmail',
      })
    })

    it('should return 200 with true without transferring forms when the new owner is not in the database', async () => {
      // Arrange
      const emailNotInDb = 'notindb@example.com'
      const ownForm = await EmailFormModel.create({
        title: 'Own form',
        emails: [defaultUser.email],
        admin: defaultUser._id,
      })

      // Act
      const response = await request
        .post(`/admin/forms/all-transfer-owner`)
        .send({ email: emailNotInDb })

      // Assert
      expect(response.status).toEqual(200)
      expect(response.body).toEqual(true)
      const formAfter = await FormModel.findById(ownForm._id)
      expect(String(formAfter?.admin)).toEqual(String(defaultUser._id))
    })

    it('should return 400 when the new owner is already the current owner', async () => {
      // Act
      const response = await request
        .post(`/admin/forms/all-transfer-owner`)
        .send({ email: defaultUser.email })

      // Assert
      expect(response.status).toEqual(400)
      expect(response.body).toEqual({
        message: 'You are already the owner of this form',
      })
    })

    it('should return 401 when user is not logged in', async () => {
      // Arrange
      const newOwner = (
        await dbHandler.insertFormCollectionReqs({
          userId: new Types.ObjectId(),
          mailName: 'new-owner',
          shortName: 'newOwner',
        })
      ).user

      await logoutSession(request)

      // Act
      const response = await request
        .post('/admin/forms/all-transfer-owner')
        .send({ email: newOwner.email })

      // Assert
      expect(response.status).toEqual(401)
      expect(response.body).toEqual({
        message: 'User is unauthorized.',
        messageKey: 'features.login.backendErrors.unauthorized',
      })
    })

    it('should return 422 when user of given id cannot be found in the database', async () => {
      // Arrange
      const newOwner = (
        await dbHandler.insertFormCollectionReqs({
          userId: new Types.ObjectId(),
          mailName: 'new-owner',
          shortName: 'newOwner',
        })
      ).user
      // Delete user after login.
      await dbHandler.clearCollection(UserModel.collection.name)

      // Act
      const response = await request
        .post('/admin/forms/all-transfer-owner')
        .send({ email: newOwner.email })

      // Assert
      expect(response.status).toEqual(422)
      expect(response.body).toEqual({ message: 'User not found' })
    })

    it('should return 500 when database errors occur', async () => {
      // Arrange
      const newOwner = (
        await dbHandler.insertFormCollectionReqs({
          userId: new Types.ObjectId(),
          mailName: 'new-owner',
          shortName: 'newOwner',
        })
      ).user
      // Mock database error.
      const errorMsg = 'something went wrong'
      jest
        .spyOn(FormModel, 'transferAllFormsToNewOwner')
        .mockRejectedValueOnce(new Error(errorMsg))

      // Act
      const response = await request
        .post('/admin/forms/all-transfer-owner')
        .send({ email: newOwner.email })

      // Assert
      expect(response.status).toEqual(500)
      expect(response.body).toEqual({
        message: `${formatErrorRecoveryMessage(errorMsg)}`,
      })
    })
  })

  describe('GET /admin/forms/:formId', () => {
    it('should return 200 with retrieved form when user is admin', async () => {
      // Arrange
      const ownForm = await EmailFormModel.create({
        title: 'Own form',
        emails: [defaultUser.email],
        admin: defaultUser._id,
      })

      const response = await request.get(`/admin/forms/${ownForm._id}`)
      // Act

      // Assert
      const expected = await FormModel.findById(ownForm._id)
        .populate({
          path: 'admin',
          populate: {
            path: 'agency',
          },
        })
        .lean()
      expect(response.status).toEqual(200)
      expect(response.body).not.toBeNull()
      expect(response.body).toMatchObject({
        form: jsonParseStringify(expected),
      })
    })

    it('should return 200 with retrieved form when user has read permissions', async () => {
      // Arrange
      // Create separate user
      const collabUser = (
        await dbHandler.insertFormCollectionReqs({
          userId: new Types.ObjectId(),
          mailName: 'collab-user',
          shortName: 'collabUser',
        })
      ).user

      const collabForm = await EncryptFormModel.create({
        title: 'Collab form',
        publicKey: 'some public key',
        emails: [],
        admin: collabUser._id,
        permissionList: [{ email: defaultUser.email, write: false }],
      })

      // Act
      const response = await request.get(`/admin/forms/${collabForm._id}`)

      // Assert
      const expected = await FormModel.findById(collabForm._id)
        .populate({
          path: 'admin',
          populate: {
            path: 'agency',
          },
        })
        .lean()
      expect(response.status).toEqual(200)
      expect(response.body).not.toBeNull()
      expect(response.body).toMatchObject({
        form: jsonParseStringify(expected),
      })
    })

    it('should return 401 when user is not logged in', async () => {
      // Arrange
      await logoutSession(request)

      // Act
      const response = await request.get(`/admin/forms/${new Types.ObjectId()}`)

      // Assert
      expect(response.status).toEqual(401)
      expect(response.body).toEqual({
        message: 'User is unauthorized.',
        messageKey: 'features.login.backendErrors.unauthorized',
      })
    })

    it('should return 403 when user does not have read permissions to form', async () => {
      // Arrange
      const anotherUser = (
        await dbHandler.insertFormCollectionReqs({
          userId: new Types.ObjectId(),
          mailName: 'some-user',
          shortName: 'someUser',
        })
      ).user
      // Form that defaultUser has no access to.
      const inaccessibleForm = await EncryptFormModel.create({
        title: 'Collab form',
        publicKey: 'some public key',
        admin: anotherUser._id,
        permissionList: [],
      })

      // Act
      const response = await request.get(`/admin/forms/${inaccessibleForm._id}`)

      // Assert
      expect(response.status).toEqual(403)
      expect(response.body).toEqual({
        message: expect.stringContaining(
          'not authorized to perform read operation',
        ),
      })
    })

    it('should return 404 when form cannot be found', async () => {
      // Arrange
      const invalidFormId = new Types.ObjectId().toHexString()

      // Act
      const response = await request.get(`/admin/forms/${invalidFormId}`)

      // Assert
      expect(response.status).toEqual(404)
      expect(response.body).toEqual({ message: 'Form not found' })
    })

    it('should return 410 when form to retrieve is archived', async () => {
      // Arrange
      const archivedForm = await EncryptFormModel.create({
        title: 'archived form',
        status: FormStatus.Archived,
        responseMode: FormResponseMode.Encrypt,
        publicKey: 'does not matter',
        admin: defaultUser._id,
      })

      // Act
      const response = await request.get(`/admin/forms/${archivedForm._id}`)

      // Assert
      expect(response.status).toEqual(410)
      expect(response.body).toEqual({ message: 'Form has been archived' })
    })

    it('should return 422 when user in session cannot be retrieved from the database', async () => {
      // Arrange
      // Clear user collection
      await dbHandler.clearCollection(UserModel.collection.name)

      // Act
      const response = await request.get(`/admin/forms/${new Types.ObjectId()}`)

      // Assert
      expect(response.status).toEqual(422)
      expect(response.body).toEqual({ message: 'User not found' })
    })

    it('should return 500 when database error occurs whilst retrieving form', async () => {
      // Arrange
      jest
        .spyOn(FormModel, 'getFullFormById')
        .mockRejectedValueOnce(new Error('some error'))

      // Act
      const response = await request.get(`/admin/forms/${new Types.ObjectId()}`)

      // Assert
      expect(response.status).toEqual(500)
      expect(response.body).toEqual({
        message: 'Something went wrong. Please try again.',
      })
    })
  })

  describe('DELETE /admin/forms/:formId', () => {
    it('should return 200 with success message when form is successfully archived', async () => {
      // Arrange
      const formToArchive = await EmailFormModel.create({
        title: 'Form to archive',
        emails: [defaultUser.email],
        admin: defaultUser._id,
      })
      expect(formToArchive.status).toEqual(FormStatus.Private)

      // Act
      const response = await request.delete(`/admin/forms/${formToArchive._id}`)

      // Assert
      const form = await EmailFormModel.findById(formToArchive._id)
      expect(response.status).toEqual(200)
      expect(response.body).toEqual({
        message: 'Form has been archived',
        messageKey: 'features.adminForm.backendSuccess.archived',
      })
      expect(form?.status).toEqual(FormStatus.Archived)
    })

    it('should return 401 when user is not logged in', async () => {
      // Arrange
      await logoutSession(request)
      const formToArchive = await EmailFormModel.create({
        title: 'Form to archive',
        emails: [defaultUser.email],
        admin: defaultUser._id,
      })

      // Act
      const response = await request.delete(`/admin/forms/${formToArchive._id}`)

      // Assert
      expect(response.status).toEqual(401)
      expect(response.body).toEqual({
        message: 'User is unauthorized.',
        messageKey: 'features.login.backendErrors.unauthorized',
      })
    })

    it('should return 403 when user does not have permissions to archive form', async () => {
      // Arrange
      // Create separate user
      const collabUser = (
        await dbHandler.insertFormCollectionReqs({
          userId: new Types.ObjectId(),
          mailName: 'collab-user',
          shortName: 'collabUser',
        })
      ).user
      const randomForm = await EncryptFormModel.create({
        title: 'form that user has no delete access to',
        admin: collabUser._id,
        publicKey: 'some random key',
        // Current user only has write access but not admin.
        permissionList: [{ email: defaultUser.email, write: true }],
      })

      // Act
      const response = await request.delete(`/admin/forms/${randomForm._id}`)

      // Assert
      expect(response.status).toEqual(403)
      expect(response.body).toEqual({
        message: `User ${defaultUser.email} not authorized to perform delete operation on Form ${randomForm._id}.`,
      })
    })

    it('should return 404 when form to archive cannot be found', async () => {
      // Arrange
      const invalidFormId = new Types.ObjectId()

      // Act
      const response = await request.delete(`/admin/forms/${invalidFormId}`)

      // Assert
      expect(response.status).toEqual(404)
      expect(response.body).toEqual({ message: 'Form not found' })
    })

    it('should return 410 when form is already archived', async () => {
      // Arrange
      // Create archived form.
      const archivedForm = await EmailFormModel.create({
        title: 'Form already archived',
        emails: [defaultUser.email],
        admin: defaultUser._id,
        status: FormStatus.Archived,
      })

      // Act
      const response = await request.delete(`/admin/forms/${archivedForm._id}`)

      // Assert
      expect(response.status).toEqual(410)
      expect(response.body).toEqual({ message: 'Form has been archived' })
    })

    it('should return 422 when user in session cannot be found in the database', async () => {
      // Arrange
      const formToArchive = await EmailFormModel.create({
        title: 'Form to archive',
        emails: [defaultUser.email],
        admin: defaultUser._id,
      })
      // Delete user after login.
      await dbHandler.clearCollection(UserModel.collection.name)

      // Act
      const response = await request.delete(`/admin/forms/${formToArchive._id}`)

      // Assert
      expect(response.status).toEqual(422)
      expect(response.body).toEqual({ message: 'User not found' })
    })

    it('should return 500 when database error occurs whilst archiving form', async () => {
      // Arrange
      const formToArchive = await EmailFormModel.create({
        title: 'Form to archive',
        emails: [defaultUser.email],
        admin: defaultUser._id,
      })
      // Mock database error during archival.
      jest
        .spyOn(AdminFormService, 'archiveForm')
        .mockReturnValueOnce(errAsync(new DatabaseError()))

      // Act
      const response = await request.delete(`/admin/forms/${formToArchive._id}`)

      // Assert
      expect(response.status).toEqual(500)
      expect(response.body).toEqual({
        message: 'Something went wrong. Please try again.',
      })
    })
  })

  describe('POST /admin/forms/:formId/duplicate', () => {
    it('should return 200 with the duplicated form dashboard view', async () => {
      // Arrange
      // Create form.
      const formToDupe = await EmailFormModel.create({
        title: 'Original form title',
        emails: [defaultUser.email],
        admin: defaultUser._id,
      })

      const dupeParams = {
        responseMode: FormResponseMode.Encrypt,
        title: 'new duplicated form title',
        publicKey: 'some public key',
        emails: [],
      }

      // Act
      const response = await request
        .post(`/admin/forms/${formToDupe._id}/duplicate`)
        .send(dupeParams)

      // Assert
      expect(response.status).toEqual(200)
      expect(response.body).toEqual(
        expect.objectContaining({
          _id: expect.any(String),
          admin: expect.objectContaining({
            _id: String(defaultUser._id),
          }),
          responseMode: dupeParams.responseMode,
          title: dupeParams.title,
          status: FormStatus.Private,
        }),
      )
    })

    // Neither picking up the new-form default nor being reset by the copy.
    it.each([true, false])(
      "should inherit the source form's save draft setting of %s, rather than the new-form default",
      async (isSaveDraftEnabled) => {
        // Arrange
        const formToDupe = await EmailFormModel.create({
          title: `source form, save draft ${isSaveDraftEnabled}`,
          emails: [defaultUser.email],
          admin: defaultUser._id,
          isSaveDraftEnabled,
        })

        // Act
        const response = await request
          .post(`/admin/forms/${formToDupe._id}/duplicate`)
          .send({
            responseMode: FormResponseMode.Email,
            title: `duplicate, save draft ${isSaveDraftEnabled}`,
            emails: [defaultUser.email],
          })

        // Assert
        expect(response.status).toEqual(200)
        const duplicated = await FormModel.findById(response.body._id)
        expect(duplicated?.isSaveDraftEnabled).toEqual(isSaveDraftEnabled)
      },
    )

    it('should return 400 when body.emails is missing when duplicating to an email form', async () => {
      // Arrange
      const formToDupe = await EncryptFormModel.create({
        title: 'some form',
        admin: defaultUser._id,
        publicKey: 'some random key',
        emails: [],
      })

      // Act
      const response = await request
        .post(`/admin/forms/${formToDupe._id}/duplicate`)
        .send({
          title: 'new email form',
          responseMode: FormResponseMode.Email,
          // body.emails missing.
        })

      // Assert
      expect(response.status).toEqual(400)
      expect(response.body).toEqual(
        buildCelebrateError({
          body: { key: 'emails' },
        }),
      )
    })

    it('should return 400 when body.emails is an empty string when duplicating to an email form', async () => {
      // Arrange
      const formToDupe = await EncryptFormModel.create({
        title: 'some form',
        admin: defaultUser._id,
        publicKey: 'some random key',
        emails: [],
      })

      // Act
      const response = await request
        .post(`/admin/forms/${formToDupe._id}/duplicate`)
        .send({
          title: 'new email form',
          responseMode: FormResponseMode.Email,
          emails: '',
        })

      // Assert
      expect(response.status).toEqual(400)
      expect(response.body).toEqual(
        buildCelebrateError({
          body: {
            key: 'emails',
            message: '"emails" is not allowed to be empty',
          },
        }),
      )
    })

    it('should return 400 when body.emails is an empty array when duplicating to an email form', async () => {
      // Arrange
      const formToDupe = await EncryptFormModel.create({
        title: 'some form',
        admin: defaultUser._id,
        publicKey: 'some random key',
        emails: [],
      })

      // Act
      const response = await request
        .post(`/admin/forms/${formToDupe._id}/duplicate`)
        .send({
          title: 'new email form',
          responseMode: FormResponseMode.Email,
          emails: [],
        })

      // Assert
      expect(response.status).toEqual(400)
      expect(response.body).toEqual(
        buildCelebrateError({
          body: {
            key: 'emails',
            message: '"emails" must contain at least 1 items',
          },
        }),
      )
    })

    it('should return 400 when body.publicKey is missing when duplicating to a storage mode form', async () => {
      // Arrange
      const formToDupe = await EncryptFormModel.create({
        title: 'some form',
        admin: defaultUser._id,
        publicKey: 'some random key',
        emails: [],
      })

      // Act
      const response = await request
        .post(`/admin/forms/${formToDupe._id}/duplicate`)
        .send({
          title: 'new storage mode form',
          responseMode: FormResponseMode.Encrypt,
          emails: [],
          // publicKey missing.
        })

      // Assert
      expect(response.status).toEqual(400)
      expect(response.body).toEqual(
        buildCelebrateError({
          body: {
            key: 'publicKey',
          },
        }),
      )
    })

    it('should return 200 when body.emails is an empty array when duplicating to an storage form', async () => {
      // Arrange
      const formToDupe = await EncryptFormModel.create({
        title: 'some form',
        admin: defaultUser._id,
        publicKey: 'some random key',
        emails: [],
      })

      // Act
      const dupeParams = {
        title: 'new storage mode form',
        responseMode: FormResponseMode.Encrypt,
        publicKey: 'another random key',
        emails: [],
      }
      const response = await request
        .post(`/admin/forms/${formToDupe._id}/duplicate`)
        .send(dupeParams)

      // Assert
      expect(response.status).toEqual(200)
      expect(response.body).toEqual(
        expect.objectContaining({
          _id: expect.any(String),
          admin: expect.objectContaining({
            _id: String(defaultUser._id),
          }),
          responseMode: dupeParams.responseMode,
          title: dupeParams.title,
          status: FormStatus.Private,
        }),
      )
    })

    it('should have empty body.emails when duplicating from non-empty emails form', async () => {
      // Arrange
      const formToDupe = await EmailFormModel.create({
        title: 'some form',
        admin: defaultUser._id,
        publicKey: 'some random key',
        emails: ['test@example.com'],
      })

      // Act
      const dupeParams = {
        title: 'new storage mode form',
        responseMode: FormResponseMode.Encrypt,
        publicKey: 'another random key',
        emails: [],
      }
      const response = await request
        .post(`/admin/forms/${formToDupe._id}/duplicate`)
        .send(dupeParams)

      // Because duplicate endpoint returns dashboard view, which doesn't
      // contain emails for us to compare
      const get_response = await request.get(
        `/admin/forms/${response.body._id}`,
      )

      // Assert
      expect(response.status).toEqual(200)
      expect(get_response.status).toEqual(200)
      expect(get_response.body.form.emails).toEqual([])
    })

    it('should return 400 when body.publicKey is an empty string when duplicating to a storage mode form', async () => {
      // Arrange
      const formToDupe = await EncryptFormModel.create({
        title: 'some form',
        admin: defaultUser._id,
        publicKey: 'some random key',
        emails: [],
      })

      // Act
      const response = await request
        .post(`/admin/forms/${formToDupe._id}/duplicate`)
        .send({
          title: 'new storage mode form',
          responseMode: FormResponseMode.Encrypt,
          publicKey: '',
          emails: [],
        })

      // Assert
      expect(response.status).toEqual(400)
      expect(response.body).toEqual(
        buildCelebrateError({
          body: {
            key: 'publicKey',
            message: '"publicKey" contains an invalid value',
          },
        }),
      )
    })

    it('should return 200 when body.emails is present when duplicating to a storage mode form', async () => {
      // Arrange
      const formToDupe = await EncryptFormModel.create({
        title: 'some form',
        admin: defaultUser._id,
        publicKey: 'some random key',
        emails: [],
      })

      // Act
      const response = await request
        .post(`/admin/forms/${formToDupe._id}/duplicate`)
        .send({
          title: 'new storage mode form',
          responseMode: FormResponseMode.Encrypt,
          publicKey: 'another random key',
          emails: [],
        })

      // Assert
      expect(response.status).toEqual(200)
    })

    it('should return 400 when body.title is missing', async () => {
      // Arrange
      const formToDupe = await EncryptFormModel.create({
        title: 'some form',
        admin: defaultUser._id,
        publicKey: 'some random key',
      })

      // Act
      const response = await request
        .post(`/admin/forms/${formToDupe._id}/duplicate`)
        .send({
          // title is missing.
          responseMode: FormResponseMode.Email,
          emails: 'test@example.com',
        })

      // Assert
      expect(response.status).toEqual(400)
      expect(response.body).toEqual(
        buildCelebrateError({
          body: { key: 'title' },
        }),
      )
    })

    it('should return 400 when body.responseMode is missing', async () => {
      // Arrange
      const formToDupe = await EncryptFormModel.create({
        title: 'some form',
        admin: defaultUser._id,
        publicKey: 'some random key',
      })

      // Act
      const response = await request
        .post(`/admin/forms/${formToDupe._id}/duplicate`)
        .send({
          title: 'something',
          // responseMode missing.
          emails: 'test@example.com',
        })

      // Assert
      expect(response.status).toEqual(400)
      expect(response.body).toEqual(
        buildCelebrateError({
          body: { key: 'responseMode' },
        }),
      )
    })

    it('should return 401 when user is not logged in', async () => {
      // Arrange
      await logoutSession(request)
      // Create form.
      const formToDupe = await EmailFormModel.create({
        title: 'Original form title',
        emails: [defaultUser.email],
        admin: defaultUser._id,
      })

      // Act
      const response = await request
        .post(`/admin/forms/${formToDupe._id}/duplicate`)
        .send('does not matter')

      // Assert
      expect(response.status).toEqual(401)
      expect(response.body).toEqual({
        message: 'User is unauthorized.',
        messageKey: 'features.login.backendErrors.unauthorized',
      })
    })

    it('should return 403 when user does not have read permissions to form', async () => {
      // Arrange
      // Create separate user
      const someUser = (
        await dbHandler.insertFormCollectionReqs({
          userId: new Types.ObjectId(),
          mailName: 'some-user',
          shortName: 'someUser',
        })
      ).user
      const randomForm = await EncryptFormModel.create({
        title: 'form that user has no delete access to',
        admin: someUser._id,
        publicKey: 'some random key',
        emails: [],
        // Current user has no access to this form,
        permissionList: [],
      })

      // Act
      const response = await request
        .post(`/admin/forms/${randomForm._id}/duplicate`)
        .send({
          responseMode: FormResponseMode.Encrypt,
          title: 'new duplicated form title',
          publicKey: 'some public key',
          emails: [],
        })

      // Assert
      expect(response.status).toEqual(403)
      expect(response.body).toEqual({
        message: `User ${defaultUser.email} not authorized to perform read operation on Form ${randomForm._id}.`,
      })
    })

    it('should return 404 when form to duplicate cannot be found', async () => {
      // Arrange
      const invalidFormId = new Types.ObjectId()

      // Act
      const response = await request
        .post(`/admin/forms/${invalidFormId}/duplicate`)
        .send({
          responseMode: FormResponseMode.Encrypt,
          title: 'new duplicated form title',
          publicKey: 'some public key',
          emails: [],
        })

      // Assert
      expect(response.status).toEqual(404)
      expect(response.body).toEqual({ message: 'Form not found' })
    })

    it('should return 410 when form is already archived', async () => {
      // Arrange
      // Create archived form.
      const archivedForm = await EmailFormModel.create({
        title: 'Form already archived',
        emails: [defaultUser.email],
        admin: defaultUser._id,
        status: FormStatus.Archived,
      })

      // Act
      const response = await request
        .post(`/admin/forms/${archivedForm._id}/duplicate`)
        .send({
          responseMode: FormResponseMode.Email,
          emails: 'anyrandomEmail@example.com',
          title: 'cool new title',
        })

      // Assert
      expect(response.status).toEqual(410)
      expect(response.body).toEqual({ message: 'Form has been archived' })
    })

    it('should return 422 when user in session cannot be found in the database', async () => {
      // Arrange
      // Delete user after login.
      await dbHandler.clearCollection(UserModel.collection.name)

      // Act
      const response = await request
        .post(`/admin/forms/${new Types.ObjectId()}/duplicate`)
        .send({
          responseMode: FormResponseMode.Encrypt,
          title: 'does not matter',
          publicKey: 'some public key',
          emails: [],
        })

      // Assert
      expect(response.status).toEqual(422)
      expect(response.body).toEqual({ message: 'User not found' })
    })

    it('should return 400 when duplicating form with invalid email', async () => {
      // Arrange
      // Create form.
      const formToDupe = await EmailFormModel.create({
        title: 'Original form title',
        emails: [defaultUser.email],
        admin: defaultUser._id,
      })

      const invalidEmailDupeParams = {
        responseMode: FormResponseMode.Email,
        emails: 'notAnEmail, should return error',
        title: 'cool new title',
      }

      // Act
      const response = await request
        .post(`/admin/forms/${formToDupe._id}/duplicate`)
        .send(invalidEmailDupeParams)

      // Assert
      expect(response.status).toEqual(400)
      expect(response.body).toEqual(
        buildCelebrateError({
          body: {
            key: 'emails',
            message: '"emails" must be a valid email',
          },
        }),
      )
    })

    it('should return 400 when form origins contain duplicate values', async () => {
      // Arrange
      const formToDupe = await EncryptFormModel.create({
        title: 'form to duplicate',
        admin: defaultUser._id,
        publicKey: 'some random key',
        emails: [],
      })

      // Act
      const response = await request
        .post(`/admin/forms/${formToDupe._id}/duplicate`)
        .send({
          responseMode: FormResponseMode.Multirespondent,
          title: 'duplicated mrf form with duplicate origins',
          publicKey: 'some random public key',
          metadata: {
            formOrigins: { value: [FormOrigin.Paper, FormOrigin.Paper] },
          },
        })

      // Assert
      expect(response.status).toEqual(400)
      expect(response.body.message).toEqual('Validation failed')
    })
  })

  describe('POST /admin/forms/:formId/use-template', () => {
    /** A public form usable as a template source for the tests below. */
    const createPublicTemplateForm = () =>
      EncryptFormModel.create({
        title: 'public template form',
        admin: defaultUser._id,
        publicKey: 'some random key',
        emails: [],
        status: FormStatus.Public,
      })

    it('should persist form origins onto metadata when creating an MRF form from a template', async () => {
      // Arrange
      const templateForm = await createPublicTemplateForm()

      // Act
      const response = await request
        .post(`/admin/forms/${templateForm._id}/use-template`)
        .send({
          responseMode: FormResponseMode.Multirespondent,
          title: 'mrf form from template with origins',
          publicKey: 'some random public key',
          metadata: {
            formOrigins: {
              value: [FormOrigin.Paper, FormOrigin.DigitalSpreadsheet],
            },
          },
        })

      // Assert
      expect(response.status).toEqual(200)
      // Persisted in the single create write, alongside the template tracking id.
      const saved = await FormModel.findById(response.body._id)
      expect(saved?.metadata?.formOrigins).toEqual({
        value: [FormOrigin.Paper, FormOrigin.DigitalSpreadsheet],
      })
      expect(String(saved?.metadata?.template_form_id)).toEqual(
        String(templateForm._id),
      )
    })

    // Template-started forms staying off is the accepted gap.
    it.each([true, false])(
      "should inherit the template's save draft setting of %s, rather than the new-form default",
      async (isSaveDraftEnabled) => {
        // Arrange
        const templateForm = await createPublicTemplateForm()
        await templateForm.updateOne({ isSaveDraftEnabled })

        // Act
        const response = await request
          .post(`/admin/forms/${templateForm._id}/use-template`)
          .send({
            responseMode: FormResponseMode.Encrypt,
            title: `form from template, save draft ${isSaveDraftEnabled}`,
            publicKey: 'some random public key',
            emails: [],
          })

        // Assert
        expect(response.status).toEqual(200)
        const started = await FormModel.findById(response.body._id)
        expect(started?.isSaveDraftEnabled).toEqual(isSaveDraftEnabled)
      },
    )

    it('should return 400 when an unrecognised form origin code is provided', async () => {
      // Arrange
      const templateForm = await createPublicTemplateForm()

      // Act
      const response = await request
        .post(`/admin/forms/${templateForm._id}/use-template`)
        .send({
          responseMode: FormResponseMode.Multirespondent,
          title: 'mrf form from template with bad origin',
          publicKey: 'some random public key',
          metadata: { formOrigins: { value: ['not-a-real-origin'] } },
        })

      // Assert
      expect(response.status).toEqual(400)
      expect(response.body.message).toEqual('Validation failed')
    })

    it('should return 400 when form origins contain duplicate values', async () => {
      // Arrange
      const templateForm = await createPublicTemplateForm()

      // Act
      const response = await request
        .post(`/admin/forms/${templateForm._id}/use-template`)
        .send({
          responseMode: FormResponseMode.Multirespondent,
          title: 'mrf form from template with duplicate origins',
          publicKey: 'some random public key',
          metadata: {
            formOrigins: { value: [FormOrigin.Paper, FormOrigin.Paper] },
          },
        })

      // Assert
      expect(response.status).toEqual(400)
      expect(response.body.message).toEqual('Validation failed')
    })

    it('should persist an "Other" origin with its free-text detail in othersInput', async () => {
      // Arrange
      const templateForm = await createPublicTemplateForm()

      // Act
      const response = await request
        .post(`/admin/forms/${templateForm._id}/use-template`)
        .send({
          responseMode: FormResponseMode.Multirespondent,
          title: 'mrf form from template with other',
          publicKey: 'some random public key',
          metadata: {
            formOrigins: {
              value: [CLIENT_CHECKBOX_OTHERS_INPUT_VALUE],
              othersInput: 'Carrier pigeon',
            },
          },
        })

      // Assert
      expect(response.status).toEqual(200)
      const saved = await FormModel.findById(response.body._id)
      expect(saved?.metadata?.formOrigins).toEqual({
        value: [CLIENT_CHECKBOX_OTHERS_INPUT_VALUE],
        othersInput: 'Carrier pigeon',
      })
    })

    it('should persist form origins on a non-MRF use-template (mode-agnostic)', async () => {
      const templateForm = await createPublicTemplateForm()

      // Act
      const response = await request
        .post(`/admin/forms/${templateForm._id}/use-template`)
        .send({
          responseMode: FormResponseMode.Encrypt,
          title: 'storage form from template with origins',
          publicKey: 'some random public key',
          emails: [],
          metadata: { formOrigins: { value: [FormOrigin.Paper] } },
        })

      // Assert
      expect(response.status).toEqual(200)
      const saved = await FormModel.findById(response.body._id)
      expect(saved?.metadata?.formOrigins).toEqual({
        value: [FormOrigin.Paper],
      })
    })

    it('should not copy form origins over from the source form', async () => {
      // The admin's answer describes their own process, never the template
      // author's — when no answer is sent, the new form carries no origins.
      const templateForm = await EncryptFormModel.create({
        title: 'public template form with origins',
        admin: defaultUser._id,
        publicKey: 'some random key',
        emails: [],
        status: FormStatus.Public,
        metadata: { formOrigins: { value: [FormOrigin.Paper] } },
      })

      // Act
      const response = await request
        .post(`/admin/forms/${templateForm._id}/use-template`)
        .send({
          responseMode: FormResponseMode.Multirespondent,
          title: 'mrf form from template without origins',
          publicKey: 'some random public key',
        })

      // Assert
      expect(response.status).toEqual(200)
      const saved = await FormModel.findById(response.body._id)
      expect(saved?.metadata?.formOrigins).toBeUndefined()
      expect(String(saved?.metadata?.template_form_id)).toEqual(
        String(templateForm._id),
      )
    })

    it('should return 400 when metadata contains keys other than formOrigins', async () => {
      // The rest of FormMetadata (e.g. internal counters) is server-managed.
      const templateForm = await createPublicTemplateForm()

      // Act
      const response = await request
        .post(`/admin/forms/${templateForm._id}/use-template`)
        .send({
          responseMode: FormResponseMode.Multirespondent,
          title: 'mrf form from template with smuggled metadata',
          publicKey: 'some random public key',
          metadata: {
            formOrigins: { value: [FormOrigin.Paper] },
            mfb_text_prompt_count: 9000,
          },
        })

      // Assert
      expect(response.status).toEqual(400)
      expect(response.body.message).toEqual('Validation failed')
    })

    it('should persist form origins when duplicating a form', async () => {
      // The duplicate-form modal re-asks the origin question, just like
      // use-template. Origins are never copied from the source form.
      const formToDupe = await EncryptFormModel.create({
        title: 'form to duplicate',
        admin: defaultUser._id,
        publicKey: 'some random key',
        emails: [],
      })

      // Act
      const response = await request
        .post(`/admin/forms/${formToDupe._id}/duplicate`)
        .send({
          responseMode: FormResponseMode.Multirespondent,
          title: 'duplicated mrf form with origins',
          publicKey: 'some random public key',
          metadata: { formOrigins: { value: [FormOrigin.Paper] } },
        })

      // Assert
      expect(response.status).toEqual(200)
      const saved = await FormModel.findById(response.body._id)
      expect(saved?.metadata?.formOrigins).toEqual({
        value: [FormOrigin.Paper],
      })
    })
  })

  describe('POST /admin/forms/:formId/collaborators/transfer-owner', () => {
    it('should return 200 with updated form and owner transferred', async () => {
      // Arrange
      const formToTransfer = await EmailFormModel.create({
        title: 'Original form title',
        emails: [defaultUser.email],
        admin: defaultUser._id,
      })
      const newOwner = (
        await dbHandler.insertFormCollectionReqs({
          userId: new Types.ObjectId(),
          mailName: 'new-owner',
          shortName: 'newOwner',
        })
      ).user

      // Act
      const response = await request
        .post(`/admin/forms/${formToTransfer._id}/collaborators/transfer-owner`)
        .send({
          email: newOwner.email,
        })

      // Assert
      const expected = {
        form: expect.objectContaining({
          _id: String(formToTransfer._id),
          // Admin should be new owner.
          admin: expect.objectContaining({
            _id: String(newOwner._id),
          }),
          // Original owner should still have write permissions.
          permissionList: [
            expect.objectContaining({
              email: defaultUser.email,
              write: true,
            }),
          ],
        }),
      }
      expect(response.status).toEqual(200)
      expect(response.body).toEqual(expected)
    })

    it('should return 400 when body.email is missing', async () => {
      // Arrange
      const someFormId = new Types.ObjectId().toHexString()

      // Act
      const response = await request
        .post(`/admin/forms/${someFormId}/collaborators/transfer-owner`)
        // Missing email.
        .send({})

      // Assert
      expect(response.status).toEqual(400)
      expect(response.body).toEqual(
        buildCelebrateError({ body: { key: 'email' } }),
      )
    })

    it('should return 400 when body.email is an invalid email', async () => {
      // Arrange
      const someFormId = new Types.ObjectId().toHexString()

      // Act
      const response = await request
        .post(`/admin/forms/${someFormId}/collaborators/transfer-owner`)
        .send({ email: 'not an email' })

      // Assert
      expect(response.status).toEqual(400)
      expect(response.body).toEqual({
        ...buildCelebrateError(
          { body: { key: 'email', message: 'Please enter a valid email' } },
          { message: 'Please enter a valid email' },
        ),
        messageKey:
          'features.adminForm.backendErrors.collaborators.invalidEmail',
      })
    })

    it('should return 400 when body.email contains multiple emails', async () => {
      // Arrange
      const someFormId = new Types.ObjectId().toHexString()

      // Act
      const response = await request
        .post(`/admin/forms/${someFormId}/collaborators/transfer-owner`)
        .send({ email: 'first@example.com,second@example.com' })

      // Assert
      expect(response.status).toEqual(400)
      expect(response.body).toEqual({
        ...buildCelebrateError(
          { body: { key: 'email', message: 'Please enter a valid email' } },
          { message: 'Please enter a valid email' },
        ),
        messageKey:
          'features.adminForm.backendErrors.collaborators.invalidEmail',
      })
    })

    it('should return 400 when the new owner is not in the database', async () => {
      // Arrange
      const emailNotInDb = 'notindb@example.com'
      const formToTransfer = await EncryptFormModel.create({
        title: 'Original form title',
        admin: defaultUser._id,
        publicKey: 'some public key',
      })

      // Act
      const response = await request
        .post(`/admin/forms/${formToTransfer._id}/collaborators/transfer-owner`)
        .send({ email: emailNotInDb })

      // Assert
      expect(response.status).toEqual(400)
      expect(response.body).toEqual({
        message: `${emailNotInDb} must have logged in once before being added as Owner`,
      })
    })

    it('should return 400 when the new owner is already the current owner', async () => {
      // Arrange
      const formToTransfer = await EncryptFormModel.create({
        title: 'Original form title',
        admin: defaultUser._id,
        publicKey: 'some public key',
      })

      // Act
      const response = await request
        .post(`/admin/forms/${formToTransfer._id}/collaborators/transfer-owner`)
        .send({ email: defaultUser.email })

      // Assert
      expect(response.status).toEqual(400)
      expect(response.body).toEqual({
        message: 'You are already the owner of this form',
      })
    })

    it('should return 403 when current user is not the owner of the form', async () => {
      // Arrange
      const anotherUser = (
        await dbHandler.insertFormCollectionReqs({
          userId: new Types.ObjectId(),
          mailName: 'some-user',
          shortName: 'someUser',
        })
      ).user
      const yetAnotherUser = (
        await dbHandler.insertFormCollectionReqs({
          userId: new Types.ObjectId(),
          mailName: 'anotheranother-user',
          shortName: 'someOtherUser',
        })
      ).user
      const notOwnerForm = await EmailFormModel.create({
        title: 'Original form title',
        emails: [anotherUser.email],
        admin: anotherUser._id,
      })

      // Act
      const response = await request
        .post(`/admin/forms/${notOwnerForm._id}/collaborators/transfer-owner`)
        .send({ email: yetAnotherUser.email })

      // Assert
      expect(response.status).toEqual(403)
      expect(response.body).toEqual({
        message: expect.stringContaining(
          'not authorized to perform delete operation',
        ),
      })
    })

    it('should return 404 when form to transfer cannot be found', async () => {
      // Arrange
      const invalidFormId = new Types.ObjectId().toHexString()
      const anotherUser = (
        await dbHandler.insertFormCollectionReqs({
          userId: new Types.ObjectId(),
          mailName: 'some-user',
          shortName: 'someUser',
        })
      ).user

      // Act
      const response = await request
        .post(`/admin/forms/${invalidFormId}/collaborators/transfer-owner`)
        .send({ email: anotherUser.email })

      // Assert
      expect(response.status).toEqual(404)
      expect(response.body).toEqual({
        message: 'Form not found',
      })
    })

    it('should return 410 when the form to transfer is already archived', async () => {
      // Arrange
      const archivedForm = await EncryptFormModel.create({
        title: 'Original form title',
        admin: defaultUser._id,
        publicKey: 'some public key',
        // Already deleted.
        status: FormStatus.Archived,
      })
      const anotherUser = (
        await dbHandler.insertFormCollectionReqs({
          userId: new Types.ObjectId(),
          mailName: 'some-user',
          shortName: 'someUser',
        })
      ).user

      // Act
      const response = await request
        .post(`/admin/forms/${archivedForm._id}/collaborators/transfer-owner`)
        .send({ email: anotherUser.email })

      // Assert
      expect(response.status).toEqual(410)
      expect(response.body).toEqual({ message: 'Form has been archived' })
    })

    it('should return 422 when the user in session cannot be retrieved from the database', async () => {
      // Arrange
      const anotherUser = (
        await dbHandler.insertFormCollectionReqs({
          userId: new Types.ObjectId(),
          mailName: 'some-user',
          shortName: 'someUser',
        })
      ).user
      const formToTransfer = await EncryptFormModel.create({
        title: 'Original form title',
        admin: defaultUser._id,
        publicKey: 'some public key',
      })
      // Delete user after login.
      await dbHandler.clearCollection(UserModel.collection.name)

      // Act
      const response = await request
        .post(`/admin/forms/${formToTransfer._id}/collaborators/transfer-owner`)
        .send({ email: anotherUser.email })

      // Assert
      expect(response.status).toEqual(422)
      expect(response.body).toEqual({ message: 'User not found' })
    })
  })

  describe('GET /admin/forms/:formId/fields/', () => {
    it('should return 200 with success message when form field is successfully retrieved', async () => {
      // Arrange
      const MOCK_FIELD = generateDefaultField(BasicField.Rating)
      const MOCK_FORM = await EmailFormModel.create({
        title: 'Form to retrieve',
        emails: [defaultUser.email],
        admin: defaultUser._id,
        form_fields: [MOCK_FIELD],
      })

      // Act
      const response = await request.get(
        `/admin/forms/${MOCK_FORM._id}/fields/${MOCK_FIELD._id}`,
      )

      // Assert
      expect(response.status).toEqual(200)
      expect(response.body).toEqual(jsonParseStringify(MOCK_FIELD))
    })

    it('should return 403 when user does not have permissions to retrieve form field', async () => {
      // Arrange
      // Create separate user
      const collabUser = (
        await dbHandler.insertFormCollectionReqs({
          userId: new Types.ObjectId(),
          mailName: 'collab-user',
          shortName: 'collabUser',
        })
      ).user
      const MOCK_FIELD = generateDefaultField(BasicField.Rating)
      const MOCK_FORM = await EncryptFormModel.create({
        title: 'form that user has no read access to',
        admin: collabUser._id,
        publicKey: 'some random key',
      })

      // Act
      const response = await request.get(
        `/admin/forms/${MOCK_FORM._id}/fields/${MOCK_FIELD._id}`,
      )

      // Assert
      expect(response.status).toEqual(403)
      expect(response.body).toEqual({
        message: `User ${defaultUser.email} not authorized to perform read operation on Form ${MOCK_FORM._id}.`,
      })
    })

    it('should return 404 when form to retrieve cannot be found', async () => {
      // Arrange
      const MOCK_FIELD = generateDefaultField(BasicField.Rating)
      const invalidFormId = new Types.ObjectId().toHexString()

      // Act
      const response = await request.get(
        `/admin/forms/${invalidFormId}/fields/${MOCK_FIELD._id}`,
      )

      // Assert
      expect(response.status).toEqual(404)
      expect(response.body).toEqual({ message: 'Form not found' })
    })

    it('should return 404 when form field to retrieve cannot be found', async () => {
      // Arrange
      const MOCK_FIELD = generateDefaultField(BasicField.Rating)
      const MOCK_FORM = await EmailFormModel.create({
        title: 'Form to retrieve',
        emails: [defaultUser.email],
        admin: defaultUser._id,
        form_fields: [],
      })

      // Act
      const response = await request.get(
        `/admin/forms/${MOCK_FORM._id}/fields/${MOCK_FIELD._id}`,
      )

      // Assert
      expect(response.status).toEqual(404)
      expect(response.body).toEqual({
        message: `Attempted to retrieve field ${MOCK_FIELD._id} from ${MOCK_FORM._id} but field was not present`,
      })
    })

    it('should return 410 when form is already archived', async () => {
      // Arrange
      const MOCK_FIELD = generateDefaultField(BasicField.Rating)
      const archivedForm = await EmailFormModel.create({
        title: 'Form already archived',
        emails: [defaultUser.email],
        admin: defaultUser._id,
        status: FormStatus.Archived,
      })

      // Act
      const response = await request.get(
        `/admin/forms/${archivedForm._id}/fields/${MOCK_FIELD._id}`,
      )

      // Assert
      expect(response.status).toEqual(410)
      expect(response.body).toEqual({ message: 'Form has been archived' })
    })

    it('should return 422 when user in session cannot be found in the database', async () => {
      // Arrange
      const MOCK_FORM = await EmailFormModel.create({
        title: 'Form to retrieve',
        emails: [defaultUser.email],
        admin: defaultUser._id,
      })
      const MOCK_FIELD = generateDefaultField(BasicField.Rating)
      // Delete user after login.
      await dbHandler.clearCollection(UserModel.collection.name)

      // Act
      const response = await request.get(
        `/admin/forms/${MOCK_FORM._id}/fields/${MOCK_FIELD._id}`,
      )

      // Assert
      expect(response.status).toEqual(422)
      expect(response.body).toEqual({ message: 'User not found' })
    })

    it('should return 500 when database error occurs whilst archiving form', async () => {
      // Arrange
      const MOCK_FORM = await EmailFormModel.create({
        title: 'Form to retrieve',
        emails: [defaultUser.email],
        admin: defaultUser._id,
      })
      const MOCK_FIELD = generateDefaultField(BasicField.Rating)
      // Mock database error during retrieval.
      jest
        .spyOn(AdminFormService, 'getFormField')
        .mockReturnValueOnce(err(new DatabaseError()))

      // Act
      const response = await request.get(
        `/admin/forms/${MOCK_FORM._id}/fields/${MOCK_FIELD._id}`,
      )

      // Assert
      expect(response.status).toEqual(500)
      expect(response.body).toEqual({
        message: 'Something went wrong. Please try again.',
      })
    })
  })

  describe('PUT /:formId/fields', () => {
    it('should return 200 if form field contains valid utf8 encoded unicode character sequence', async () => {
      // Arrange
      const fieldToInsert = omit(
        generateDefaultField(BasicField.Dropdown, {
          fieldOptions: ['Option1'],
        }),
        ['_id', 'globalId', 'getQuestion'],
      )

      const formToUpdate = (await EmailFormModel.create({
        title: 'Form to update',
        emails: [defaultUser.email],
        admin: defaultUser._id,
        form_fields: [generateDefaultField(BasicField.Rating)],
      })) as IPopulatedForm

      // Act
      await request
        .post(`/admin/forms/${formToUpdate._id}/fields`)
        // No positional argument
        .send(fieldToInsert)

      const formToCheck = await EmailFormModel.findById(formToUpdate._id).lean()

      const insertedField = formToCheck!.form_fields![1]
      const insertedFieldId = insertedField._id

      const updatedField = { ...insertedField, fieldOptions: ['Option1\u00ae'] }

      const fieldUpdateResponse = await request
        .put(`/admin/forms/${formToUpdate._id}/fields/${insertedFieldId}`)
        // No positional argument
        .send(updatedField)

      const formToCheckUpdated = await EmailFormModel.findById(
        formToUpdate._id,
      ).lean()

      // Assert
      expect(formToCheckUpdated!.form_fields![1]).toMatchObject(updatedField) //Updated field should be last in array
      expect(fieldUpdateResponse.status).toEqual(200)
      expect(fieldUpdateResponse.body).toMatchObject(omit(updatedField, '_id'))
    })

    it('should return 200 if form field contains string with escaped backslash which looks like utf8 encoded unicode character sequence', async () => {
      // Arrange
      const fieldToInsert = omit(
        generateDefaultField(BasicField.Dropdown, {
          fieldOptions: ['Option1'],
        }),
        ['_id', 'globalId', 'getQuestion'],
      )

      const formToUpdate = (await EmailFormModel.create({
        title: 'Form to update',
        emails: [defaultUser.email],
        admin: defaultUser._id,
        form_fields: [generateDefaultField(BasicField.Rating)],
      })) as IPopulatedForm

      // Act
      await request
        .post(`/admin/forms/${formToUpdate._id}/fields`)
        // No positional argument
        .send(fieldToInsert)

      const formToCheck = await EmailFormModel.findById(formToUpdate._id).lean()

      const insertedField = formToCheck!.form_fields![1]
      const insertedFieldId = insertedField._id

      const updatedField = {
        ...insertedField,
        fieldOptions: ['Option1\\udbbb'],
      }

      const fieldUpdateResponse = await request
        .put(`/admin/forms/${formToUpdate._id}/fields/${insertedFieldId}`)
        // No positional argument
        .send(updatedField)

      const formToCheckUpdated = await EmailFormModel.findById(
        formToUpdate._id,
      ).lean()

      // Assert
      expect(formToCheckUpdated!.form_fields![1]).toMatchObject(updatedField) //Updated field should be last in array
      expect(fieldUpdateResponse.status).toEqual(200)
      expect(fieldUpdateResponse.body).toMatchObject(omit(updatedField, '_id'))
    })

    it('should return 400 if form field contains invalid utf8 encoded unicode character sequence', async () => {
      // Arrange
      const fieldToInsert = omit(
        generateDefaultField(BasicField.Dropdown, {
          fieldOptions: ['Option1'],
        }),
        ['_id', 'globalId', 'getQuestion'],
      )

      const formToUpdate = (await EmailFormModel.create({
        title: 'Form to update',
        emails: [defaultUser.email],
        admin: defaultUser._id,
        form_fields: [generateDefaultField(BasicField.Rating)],
      })) as IPopulatedForm

      // Act
      await request
        .post(`/admin/forms/${formToUpdate._id}/fields`)
        // No positional argument
        .send(fieldToInsert)

      const formToCheck = await EmailFormModel.findById(formToUpdate._id).lean()

      const insertedField = formToCheck!.form_fields![1]
      const insertedFieldId = insertedField._id

      const updatedField = {
        ...insertedField,
        fieldOptions: ['Option1\u00ae\udbbb'],
      }

      const fieldUpdateResponse = await request
        .put(`/admin/forms/${formToUpdate._id}/fields/${insertedFieldId}`)
        // No positional argument
        .send(updatedField)

      // Assert
      expect(fieldUpdateResponse.status).toEqual(400)
    })
  })

  describe('PUT /:formId/fields/:fieldId/options-to-recipients-map', () => {
    it('should return 400 when a recipients value is not an array', async () => {
      // Arrange
      const formId = new Types.ObjectId().toHexString()
      const fieldId = new Types.ObjectId().toHexString()

      // Act
      const response = await request
        .put(
          `/admin/forms/${formId}/fields/${fieldId}/options-to-recipients-map`,
        )
        .send({
          optionsToRecipientsMap: { option1: 'a@example.com' },
          fieldOptions: ['option1'],
        })

      // Assert
      expect(response.status).toEqual(400)
      expect(response.body).toEqual(
        buildCelebrateError({
          body: {
            key: 'optionsToRecipientsMap.option1',
            message: '"optionsToRecipientsMap.option1" must be an array',
          },
        }),
      )
    })
  })

  describe('POST /:formId/fields', () => {
    it('should return 200 with created form field with positional argument', async () => {
      // Arrange
      const fieldToInsert = omit(generateDefaultField(BasicField.Date), [
        '_id',
        'globalId',
        'getQuestion',
      ])
      const formToUpdate = (await EmailFormModel.create({
        title: 'Form to update',
        emails: [defaultUser.email],
        admin: defaultUser._id,
        form_fields: [
          generateDefaultField(BasicField.HomeNo),
          generateDefaultField(BasicField.Rating),
        ],
      })) as IPopulatedForm

      // Act
      const response = await request
        .post(`/admin/forms/${formToUpdate._id}/fields`)
        .send(fieldToInsert)
        .query({ to: 0 })

      // Assert
      const formToCheck = await EmailFormModel.findById(formToUpdate._id).lean()
      expect(formToCheck?.form_fields).toMatchObject([
        // Inserted field should be first in field array.
        fieldToInsert,
        ...formToUpdate.toObject().form_fields,
      ])
      expect(response.status).toEqual(200)
      expect(response.body).toMatchObject(fieldToInsert)
    })

    it('should return 200 with created form field with positive out of bounds positional argument', async () => {
      // Arrange
      const fieldToInsert = omit(generateDefaultField(BasicField.Date), [
        '_id',
        'globalId',
        'getQuestion',
      ])
      const formToUpdate = (await EmailFormModel.create({
        title: 'Form to update',
        emails: [defaultUser.email],
        admin: defaultUser._id,
        form_fields: [
          generateDefaultField(BasicField.HomeNo),
          generateDefaultField(BasicField.Rating),
        ],
      })) as IPopulatedForm

      // Act
      const response = await request
        .post(`/admin/forms/${formToUpdate._id}/fields`)
        .send(fieldToInsert)
        // Out of bounds, should insert at last index.
        .query({ to: 1000 })

      // Assert
      const formToCheck = await EmailFormModel.findById(formToUpdate._id).lean()
      expect(formToCheck?.form_fields).toMatchObject([
        ...formToUpdate.toObject().form_fields,
        // Inserted field should be last in field array due to out of bounds positional argument.
        fieldToInsert,
      ])
      expect(response.status).toEqual(200)
      expect(response.body).toMatchObject(fieldToInsert)
    })

    it('should return 200 with created form field (without pos arg)', async () => {
      // Arrange
      const fieldToInsert = omit(generateDefaultField(BasicField.ShortText), [
        '_id',
        'globalId',
        'getQuestion',
      ])
      const formToUpdate = (await EmailFormModel.create({
        title: 'Form to update',
        emails: [defaultUser.email],
        admin: defaultUser._id,
        form_fields: [
          generateDefaultField(BasicField.HomeNo),
          generateDefaultField(BasicField.Rating),
        ],
      })) as IPopulatedForm

      // Act
      const response = await request
        .post(`/admin/forms/${formToUpdate._id}/fields`)
        // No positional argument
        .send(fieldToInsert)

      // Assert
      const formToCheck = await EmailFormModel.findById(formToUpdate._id).lean()
      expect(formToCheck?.form_fields).toMatchObject([
        ...formToUpdate.toObject().form_fields,
        // Inserted field should be last in field array.
        fieldToInsert,
      ])
      expect(response.status).toEqual(200)
      expect(response.body).toMatchObject(fieldToInsert)
    })

    it('should return 200 if form field contains valid utf8 encoded unicode character sequence', async () => {
      // Arrange
      const fieldToInsert = omit(
        generateDefaultField(BasicField.Dropdown, {
          fieldOptions: ['Option1\u00ae'],
        }),
        ['_id', 'globalId', 'getQuestion'],
      )
      const formToUpdate = (await EmailFormModel.create({
        title: 'Form to update',
        emails: [defaultUser.email],
        admin: defaultUser._id,
        form_fields: [generateDefaultField(BasicField.Rating)],
      })) as IPopulatedForm

      // Act
      const response = await request
        .post(`/admin/forms/${formToUpdate._id}/fields`)
        // No positional argument
        .send(fieldToInsert)

      // Assert
      const formToCheck = await EmailFormModel.findById(formToUpdate._id).lean()
      expect(formToCheck?.form_fields).toMatchObject([
        ...formToUpdate.toObject().form_fields,
        // Inserted field should be last in field array.
        fieldToInsert,
      ])
      expect(response.status).toEqual(200)
      expect(response.body).toMatchObject(fieldToInsert)
    })

    it('should return 200 if form field contains string with escaped backslash which looks like utf8 encoded unicode character sequence', async () => {
      // Arrange
      const fieldToInsert = omit(
        generateDefaultField(BasicField.Dropdown, {
          fieldOptions: ['Option1\\udbbb'],
        }),
        ['_id', 'globalId', 'getQuestion'],
      )
      const formToUpdate = (await EmailFormModel.create({
        title: 'Form to update',
        emails: [defaultUser.email],
        admin: defaultUser._id,
        form_fields: [generateDefaultField(BasicField.Rating)],
      })) as IPopulatedForm

      // Act
      const response = await request
        .post(`/admin/forms/${formToUpdate._id}/fields`)
        // No positional argument
        .send(fieldToInsert)

      // Assert
      const formToCheck = await EmailFormModel.findById(formToUpdate._id).lean()
      expect(formToCheck?.form_fields).toMatchObject([
        ...formToUpdate.toObject().form_fields,
        // Inserted field should be last in field array.
        fieldToInsert,
      ])
      expect(response.status).toEqual(200)
      expect(response.body).toMatchObject(fieldToInsert)
    })

    it('should return 400 if form field contains invalid utf8 encoded unicode character sequence', async () => {
      // Arrange
      const fieldToInsert = omit(
        generateDefaultField(BasicField.Dropdown, {
          fieldOptions: ['Option1\u00ae\udbbb'], // \udbbb is invalid encoding
        }),
        ['_id', 'globalId', 'getQuestion'],
      )
      const formToUpdate = (await EmailFormModel.create({
        title: 'Form to update',
        emails: [defaultUser.email],
        admin: defaultUser._id,
        form_fields: [generateDefaultField(BasicField.Rating)],
      })) as IPopulatedForm

      // Act
      const response = await request
        .post(`/admin/forms/${formToUpdate._id}/fields`)
        // No positional argument
        .send(fieldToInsert)

      // Assert
      expect(response.status).toEqual(400)
    })

    it('should return 400 with negative positional argument', async () => {
      // Arrange
      const fieldToNotInsert = omit(generateDefaultField(BasicField.Date), [
        '_id',
        'globalId',
        'getQuestion',
      ])
      const formToUpdate = (await EmailFormModel.create({
        title: 'Form to update',
        emails: [defaultUser.email],
        admin: defaultUser._id,
        form_fields: [
          generateDefaultField(BasicField.HomeNo),
          generateDefaultField(BasicField.Rating),
        ],
      })) as IPopulatedForm

      // Act
      const response = await request
        .post(`/admin/forms/${formToUpdate._id}/fields`)
        .send(fieldToNotInsert)
        // Negative out of bounds, should insert at first index
        .query({ to: -1 })

      // Assert
      // Should have validation error
      expect(response.status).toEqual(400)
    })

    it('should return 401 when user is not logged in', async () => {
      // Arrange
      await logoutSession(request)

      const formToUpdate = (await EmailFormModel.create({
        title: 'Form to update',
        emails: [defaultUser.email],
        admin: defaultUser._id,
        form_fields: [generateDefaultField(BasicField.Date)],
      })) as IPopulatedForm

      const fieldToNotInsert = omit(generateDefaultField(BasicField.Date), [
        '_id',
        'globalId',
        'getQuestion',
      ])

      // Act
      const response = await request
        .post(`/admin/forms/${formToUpdate._id}/fields`)
        .send(fieldToNotInsert)

      // Assert
      expect(response.status).toEqual(401)
      expect(response.body).toEqual({
        message: 'User is unauthorized.',
        messageKey: 'features.login.backendErrors.unauthorized',
      })
    })
  })

  describe('POST /:formId/fields/:fieldId/duplicate', () => {
    it('should return 200 with updated form with duplicated field', async () => {
      // Arrange
      const fieldToDuplicate = generateDefaultField(BasicField.Date)
      const formToUpdate = (await EmailFormModel.create({
        title: 'Form to update',
        emails: [defaultUser.email],
        admin: defaultUser._id,
        form_fields: [fieldToDuplicate],
      })) as IPopulatedForm

      const expectedOriginalField = {
        ...omit(fieldToDuplicate, ['getQuestion']),
        _id: new Types.ObjectId(fieldToDuplicate._id),
      }
      const expectedDuplicatedField = {
        ...omit(fieldToDuplicate, ['_id', 'globalId', 'getQuestion']), // do not compare _id and globalId
      }

      // Act
      const response = await request.post(
        `/admin/forms/${formToUpdate._id}/fields/${fieldToDuplicate._id}/duplicate`,
      )

      // Assert
      const actual = await EmailFormModel.findById(formToUpdate._id).lean()

      const actualOriginalField = omit(actual?.form_fields![0], [
        'dateValidation',
      ])

      const actualDuplicatedField = omit(actual?.form_fields![1], [
        '_id',
        'globalId',
        'dateValidation',
      ])

      expect(response.status).toEqual(200)
      expect(actualOriginalField).toEqual(expectedOriginalField)
      expect(actualDuplicatedField).toEqual(expectedDuplicatedField)
      expect(actual?.__v).toEqual(1) // mongoose version key should be incremented by one upon save()
      expect({
        ...response.body,
        _id: new Types.ObjectId(response.body._id),
      }).toEqual(actual?.form_fields![1])
    })

    it('should return 401 when user is not logged in', async () => {
      // Arrange
      await logoutSession(request)

      const formToUpdate = (await EmailFormModel.create({
        title: 'Form to update',
        emails: [defaultUser.email],
        admin: defaultUser._id,
        form_fields: [generateDefaultField(BasicField.Date)],
      })) as IPopulatedForm

      const fieldToDuplicate = formToUpdate.form_fields[0]

      // Act
      const response = await request.post(
        `/admin/forms/${formToUpdate._id}/fields/${fieldToDuplicate._id}/duplicate`,
      )

      // Assert
      expect(response.status).toEqual(401)
      expect(response.body).toEqual({
        message: 'User is unauthorized.',
        messageKey: 'features.login.backendErrors.unauthorized',
      })
    })

    it('should return 403 when user does not have permissions to update form', async () => {
      // Arrange
      // Create separate user
      const collabUser = (
        await dbHandler.insertFormCollectionReqs({
          userId: new Types.ObjectId(),
          mailName: 'collab-user',
          shortName: 'collabUser',
        })
      ).user

      const randomForm = (await EncryptFormModel.create({
        title: 'form that user has no write access to',
        admin: collabUser._id,
        publicKey: 'some random key',
        permissionList: [{ email: defaultUser.email }],
        form_fields: [generateDefaultField(BasicField.Date)],
      })) as IPopulatedForm

      const fieldToDuplicate = randomForm.form_fields[0]

      // Act
      const response = await request.post(
        `/admin/forms/${randomForm._id}/fields/${fieldToDuplicate._id}/duplicate`,
      )

      // Assert
      expect(response.status).toEqual(403)
      expect(response.body).toEqual({
        message: `User ${defaultUser.email} not authorized to perform write operation on Form ${randomForm._id}.`,
      })
    })

    it('should return 404 when form to update cannot be found', async () => {
      // Arrange
      const invalidFormId = new Types.ObjectId()
      const randomFieldId = new Types.ObjectId()

      // Act
      const response = await request.post(
        `/admin/forms/${invalidFormId}/fields/${randomFieldId}/duplicate`,
      )

      // Assert
      expect(response.status).toEqual(404)
      expect(response.body).toEqual({ message: 'Form not found' })
    })

    it('should return 404 when field to duplicate cannot be found', async () => {
      // Arrange
      const formToUpdate = (await EmailFormModel.create({
        title: 'Form to update',
        emails: [defaultUser.email],
        admin: defaultUser._id,
        form_fields: [generateDefaultField(BasicField.Date)],
      })) as IPopulatedForm

      const randomFieldId = new Types.ObjectId()

      // Act
      const response = await request.post(
        `/admin/forms/${formToUpdate._id}/fields/${randomFieldId}/duplicate`,
      )

      // Assert
      expect(response.status).toEqual(404)
      expect(response.body).toEqual({
        message: `Attempted to retrieve field ${randomFieldId} from ${formToUpdate._id} but field was not present`,
      })
    })

    it('should return 410 when form is already archived', async () => {
      // Arrange
      // Create archived form.
      const archivedForm = (await EmailFormModel.create({
        title: 'Form already archived',
        emails: [defaultUser.email],
        admin: defaultUser._id,
        form_fields: [generateDefaultField(BasicField.Date)],
        status: FormStatus.Archived,
      })) as IPopulatedForm

      const fieldToDuplicate = archivedForm.form_fields[0]

      // Act
      const response = await request.post(
        `/admin/forms/${archivedForm._id}/fields/${fieldToDuplicate._id}/duplicate`,
      )

      // Assert
      expect(response.status).toEqual(410)
      expect(response.body).toEqual({ message: 'Form has been archived' })
    })

    it('should return 422 when user in session cannot be found in the database', async () => {
      // Arrange
      const formToUpdate = (await EmailFormModel.create({
        title: 'Form to archive',
        emails: [defaultUser.email],
        admin: defaultUser._id,
        form_fields: [generateDefaultField(BasicField.Date)],
      })) as IPopulatedForm

      const fieldToDuplicate = formToUpdate.form_fields[0]

      // Delete user after login.
      await dbHandler.clearCollection(UserModel.collection.name)

      // Act
      const response = await request.post(
        `/admin/forms/${formToUpdate._id}/fields/${fieldToDuplicate._id}/duplicate`,
      )

      // Assert
      expect(response.status).toEqual(422)
      expect(response.body).toEqual({ message: 'User not found' })
    })

    it('should return 500 when database error occurs whilst updating form', async () => {
      // Arrange
      const formToUpdate = (await EmailFormModel.create({
        title: 'Form to update',
        emails: [defaultUser.email],
        admin: defaultUser._id,
        form_fields: [generateDefaultField(BasicField.Date)],
      })) as IPopulatedForm

      const fieldToDuplicate = formToUpdate.form_fields[0]

      formToUpdate.save = jest
        .fn()
        .mockRejectedValue(new Error('something happened'))

      jest
        .spyOn(AuthService, 'getFormAfterPermissionChecks')
        .mockReturnValue(okAsync(formToUpdate))

      // Act
      const response = await request.post(
        `/admin/forms/${formToUpdate._id}/fields/${fieldToDuplicate._id}/duplicate`,
      )

      // Assert
      expect(response.status).toEqual(500)
      expect(response.body).toEqual({
        message:
          'Error: [something happened]. Please refresh and try again. If you still need help, email us at form@open.gov.sg.',
      })
    })
  })

  describe('PUT /admin/forms/:formId/start-page', () => {
    const MOCK_START_PAGE: Partial<FormStartPage> = {
      paragraph: 'old end page',
    }

    const MOCK_UPDATED_START_PAGE: FormStartPage = {
      paragraph: 'new mock start page title',
      colorTheme: FormColorTheme.Blue,
      logo: {
        state: FormLogoState.None,
      },
      estTimeTaken: 10,
      paragraphTranslations: [],
    }

    it('should return 200 when the request is successful', async () => {
      // Arrange
      const form = await EmailFormModel.create({
        emails: [defaultUser.email],
        title: 'email me',
        admin: defaultUser._id,
        startPage: MOCK_START_PAGE,
      })

      // Act
      const resp = await request
        .put(`/admin/forms/${form._id}/start-page`)
        .send(MOCK_UPDATED_START_PAGE)

      // Assert
      expect(resp.status).toBe(200)
      expect(resp.body).toEqual(jsonParseStringify(MOCK_UPDATED_START_PAGE))
    })

    it('should return 403 when the user does not have permission to update the start page', async () => {
      // Arrange
      // Create separate user
      const { user: formOwner } = await dbHandler.insertFormCollectionReqs({
        userId: new Types.ObjectId(),
        mailName: 'collab-user',
        shortName: 'collabUser',
      })
      const form = await EmailFormModel.create({
        emails: [formOwner.email],
        title: 'email me',
        admin: formOwner._id,
        startPage: MOCK_START_PAGE,
      })
      const expectedResponse = {
        message: `User ${defaultUser.email} not authorized to perform write operation on Form ${form._id}.`,
      }
      // Act
      const resp = await request
        .put(`/admin/forms/${form._id}/start-page`)
        .send(MOCK_UPDATED_START_PAGE)

      // Assert
      expect(resp.status).toBe(403)
      expect(resp.body).toEqual(jsonParseStringify(expectedResponse))
    })

    it('should  return 404 when the form cannot be found', async () => {
      // Act
      const resp = await request
        .put(`/admin/forms/${new Types.ObjectId().toHexString()}/start-page`)
        .send(MOCK_UPDATED_START_PAGE)
      const expectedResponse = { message: 'Form not found' }

      // Assert
      expect(resp.status).toBe(404)
      expect(resp.body).toEqual(jsonParseStringify(expectedResponse))
    })

    it('should return 410 when updating the start page for a form that has been archived', async () => {
      // Arrange
      const form = await EmailFormModel.create({
        emails: [defaultUser.email],
        title: 'email me',
        admin: defaultUser._id,
        startPage: MOCK_START_PAGE,
        status: FormStatus.Archived,
      })
      const expectedResponse = { message: 'Form has been archived' }

      // Act
      const resp = await request
        .put(`/admin/forms/${form._id}/start-page`)
        .send(MOCK_UPDATED_START_PAGE)

      // Assert
      expect(resp.status).toBe(410)
      expect(resp.body).toEqual(expectedResponse)
    })

    it('should return 422 when the user cannot be retrieved from the database', async () => {
      // Arrange
      const form = await EmailFormModel.create({
        emails: [defaultUser.email],
        title: 'email me',
        admin: defaultUser._id,
        startPage: MOCK_START_PAGE,
      })
      // Remove all users so that user will not be found
      await dbHandler.clearCollection(UserModel.collection.name)
      const expectedResponse = { message: 'User not found' }

      // Act
      const resp = await request
        .put(`/admin/forms/${form._id}/start-page`)
        .send(MOCK_UPDATED_START_PAGE)

      // Assert
      expect(resp.status).toBe(422)
      expect(resp.body).toEqual(expectedResponse)
    })

    it('should return 500 when a database error occurs', async () => {
      // Arrange
      const form = await EmailFormModel.create({
        emails: [defaultUser.email],
        title: 'email me',
        admin: defaultUser._id,
        startPage: MOCK_START_PAGE,
      })
      jest
        .spyOn(AdminFormService, 'updateStartPage')
        .mockReturnValueOnce(errAsync(new DatabaseError('whoops')))
      const expectedResponse = { message: 'whoops' }

      // Act
      const resp = await request
        .put(`/admin/forms/${form._id}/start-page`)
        .send(MOCK_UPDATED_START_PAGE)

      // Assert
      expect(resp.status).toBe(500)
      expect(resp.body).toEqual(expectedResponse)
    })
  })

  describe('PUT /admin/forms/:formId/end-page', () => {
    const MOCK_END_PAGE: Partial<FormEndPage> = {
      title: 'end page title',
      buttonText: 'end page button',
    }

    it('should return 200 when button link is updated with a valid HTTPS URI scheme', async () => {
      //Arrange
      const form = await EmailFormModel.create({
        emails: [defaultUser.email],
        title: 'email me',
        admin: defaultUser._id,
        endpage: MOCK_END_PAGE,
      })

      //Act
      const validUriScheme = 'https://valid.scheme'
      const response = await request
        .put(`/admin/forms/${form._id}/end-page`)
        .send({
          buttonLink: validUriScheme,
        })

      //Assert
      expect(response.status).toBe(200)
      expect(response.body).toEqual(
        expect.objectContaining({ buttonLink: validUriScheme }),
      )
    })

    it('should return 200 when button link is updated with a valid HTTP URI scheme', async () => {
      //Arrange
      const form = await EmailFormModel.create({
        emails: [defaultUser.email],
        title: 'email me',
        admin: defaultUser._id,
        endpage: MOCK_END_PAGE,
      })

      //Act
      const validUriScheme = 'http://valid.scheme'
      const response = await request
        .put(`/admin/forms/${form._id}/end-page`)
        .send({
          buttonLink: validUriScheme,
        })

      //Assert
      expect(response.status).toBe(200)
      expect(response.body).toEqual(
        expect.objectContaining({ buttonLink: validUriScheme }),
      )
    })

    it('should return 400 when button link is updated with an invalid URI scheme', async () => {
      //Arrange
      const form = await EmailFormModel.create({
        emails: [defaultUser.email],
        title: 'email me',
        admin: defaultUser._id,
        endpage: MOCK_END_PAGE,
      })

      //Act
      const response = await request
        .put(`/admin/forms/${form._id}/end-page`)
        .send({
          buttonLink: 'scheme://invalid.scheme',
        })

      //Assert
      expect(response.status).toBe(400)
      expect(response.body).toEqual({
        ...buildCelebrateError(
          {
            body: {
              key: 'buttonLink',
              message: 'Please enter a valid HTTP or HTTPS URI',
            },
          },
          { message: 'Please enter a valid HTTP or HTTPS URI' },
        ),
        messageKey: 'features.adminForm.backendErrors.endPage.invalidUrl',
      })
    })
  })

  describe('POST /admin/forms/feedback', () => {
    const MOCK_COMMENT = 'mock comment'
    const MOCK_CSAT = 3

    it.each([
      ['easeOfUse', 'csat'],
      ['csat', 'easeOfUse'],
    ])(
      'adds and edits both paired scores when %s arrives first',
      async (first, second) => {
        const displayId = '524ab19d-6171-419b-870d-e18fc5723cd2'
        const metric = jest.spyOn(statsdClient, 'distribution')
        const created = await request.post('/admin/forms/feedback').send({
          [first]: 2,
          formId: new Types.ObjectId().toHexString(),
          displayId,
          surveyVersion: 'paired',
          triggerSource: 'publish',
        })
        expect(created.status).toBe(200)
        expect(created.body.feedback[second]).toBeUndefined()
        const path = '/admin/forms/feedback/' + created.body.feedback._id
        expect((await request.patch(path).send({ [second]: 3 })).status).toBe(
          200,
        )
        expect((await request.patch(path).send({ [first]: 5 })).status).toBe(
          200,
        )
        expect(
          (await request.patch(path).send({ comment: 'Shared comment' }))
            .status,
        ).toBe(200)
        expect((await request.patch(path).send({ rating: 1 })).status).toBe(404)
        expect(
          await AdminFeedbackModel.findById(created.body.feedback._id),
        ).toMatchObject({
          [first]: 5,
          [second]: 3,
          displayId,
          surveyVersion: 'paired',
          triggerSource: 'publish',
          comment: 'Shared comment',
        })
        const csatCalls = metric.mock.calls.filter(
          ([name]) => name === 'formsg.users.feedback.csat',
        )
        expect(csatCalls).toEqual([
          [
            'formsg.users.feedback.csat',
            first === 'csat' ? 2 : 3,
            1,
            {
              triggerSource: 'publish',
              csat: first === 'csat' ? '2' : '3',
            },
          ],
        ])
        metric.mockRestore()
      },
    )

    it('keeps task ease separate through creation and subsequent edits', async () => {
      const resp = await request
        .post('/admin/forms/feedback')
        .send({ easeOfUse: 3, triggerSource: 'workflow' })
      expect(resp.status).toBe(200)
      const path = '/admin/forms/feedback/' + resp.body.feedback._id
      expect(
        (await request.patch(path).send({ easeOfUse: 4, comment: 'Easy' }))
          .status,
      ).toBe(200)
      expect((await request.patch(path).send({ csat: 5 })).status).toBe(404)
      const saved = await AdminFeedbackModel.findById(resp.body.feedback._id)
      expect(saved?.easeOfUse).toBe(4)
      expect(saved?.triggerSource).toBe('workflow')
      expect(saved?.csat).toBeUndefined()
      expect(saved?.rating).toBeUndefined()
    })

    it.each([
      { easeOfUse: 4 },
      { surveyVersion: 'paired', csat: 3 },
      { surveyVersion: 'paired', rating: 1, triggerSource: 'publish' },
      { surveyVersion: 'other', csat: 3, triggerSource: 'publish' },
      { easeOfUse: 6, triggerSource: 'publish' },
      { easeOfUse: 4, csat: 4, triggerSource: 'publish' },
    ])('rejects invalid ease feedback %o', async (body) => {
      expect(
        (await request.post('/admin/forms/feedback').send(body)).status,
      ).toBe(400)
    })

    it('should return 200 when the request is successful', async () => {
      // Arrange
      const distributionSpy = jest.spyOn(statsdClient, 'distribution')

      // Act
      const resp = await request
        .post(`/admin/forms/feedback`)
        .send({ csat: MOCK_CSAT, comment: MOCK_COMMENT })

      // Assert
      expect(resp.status).toBe(200)
      expect(resp.body.message).toContain(
        'Successfully submitted admin feedback',
      )
      expect(resp.body.feedback.csat).toEqual(MOCK_CSAT)
      // The legacy key is never written by a CSAT submission.
      expect(resp.body.feedback.rating).toBeUndefined()
      expect(resp.body.feedback.comment).toEqual(MOCK_COMMENT)
      expect(distributionSpy).toHaveBeenCalledWith(
        'formsg.users.feedback.csat',
        MOCK_CSAT,
        1,
        expect.objectContaining({ csat: `${MOCK_CSAT}` }),
      )
      // A CSAT submission must never touch the legacy thumbs metric.
      expect(distributionSpy).not.toHaveBeenCalledWith(
        'formsg.users.feedback.rating',
        expect.anything(),
        expect.anything(),
        expect.anything(),
      )
    })

    it('should return 200 when the request is successful without comments', async () => {
      // Act
      const resp = await request
        .post(`/admin/forms/feedback`)
        .send({ csat: MOCK_CSAT })

      // Assert
      expect(resp.status).toBe(200)
      expect(resp.body.message).toContain(
        'Successfully submitted admin feedback',
      )
      expect(resp.body.feedback.csat).toEqual(MOCK_CSAT)
      expect(resp.body.feedback.comment).toBeUndefined()
    })

    it('should store legacy thumbs under `rating` and emit the legacy metric', async () => {
      // Arrange
      const distributionSpy = jest.spyOn(statsdClient, 'distribution')

      // Act
      const resp = await request
        .post(`/admin/forms/feedback`)
        .send({ rating: 1 })

      // Assert
      expect(resp.status).toBe(200)
      expect(resp.body.feedback.rating).toEqual(1)
      // The legacy scale is never translated into the CSAT key.
      expect(resp.body.feedback.csat).toBeUndefined()
      expect(distributionSpy).toHaveBeenCalledWith(
        'formsg.users.feedback.rating',
        1,
        1,
        expect.objectContaining({ rating: '1' }),
      )
      expect(distributionSpy).not.toHaveBeenCalledWith(
        'formsg.users.feedback.csat',
        expect.anything(),
        expect.anything(),
        expect.anything(),
      )
    })

    it('should return 400 when neither rating nor csat is provided', async () => {
      // Act
      const resp = await request
        .post(`/admin/forms/feedback`)
        .send({ comment: MOCK_COMMENT })

      // Assert
      expect(resp.status).toBe(400)
      expect(resp.body.message).toEqual('Validation failed')
    })

    it('should return 400 when both rating and csat are provided', async () => {
      // Act
      const resp = await request
        .post(`/admin/forms/feedback`)
        .send({ rating: 1, csat: MOCK_CSAT })

      // Assert
      expect(resp.status).toBe(400)
      expect(resp.body.message).toEqual('Validation failed')
    })

    it('should return 400 when a star value is sent under the legacy rating key', async () => {
      // Guards the inverted-score trap: a 1-5 value must not be accepted as thumbs.
      // Act
      const resp = await request
        .post(`/admin/forms/feedback`)
        .send({ rating: 2 })

      // Assert
      expect(resp.status).toBe(400)
      expect(resp.body.message).toEqual('Validation failed')
    })

    it('should return 400 when csat is out of 1-5 range', async () => {
      // Act
      const resp = await request.post(`/admin/forms/feedback`).send({ csat: 6 })

      // Assert
      expect(resp.status).toBe(400)
      expect(resp.body.message).toEqual('Validation failed')
    })

    it.each(['download-v1', 'download-v2'])(
      'should store and tag a %s triggerSource',
      async (triggerSource) => {
        // Arrange
        const distributionSpy = jest.spyOn(statsdClient, 'distribution')

        // Act
        const resp = await request
          .post(`/admin/forms/feedback`)
          .send({ csat: MOCK_CSAT, triggerSource })

        // Assert
        expect(resp.status).toBe(200)
        expect(resp.body.feedback.triggerSource).toEqual(triggerSource)
        expect(distributionSpy).toHaveBeenCalledWith(
          'formsg.users.feedback.csat',
          MOCK_CSAT,
          1,
          expect.objectContaining({ triggerSource }),
        )
      },
    )

    it('should return 400 for an unknown triggerSource', async () => {
      // Act
      const resp = await request
        .post(`/admin/forms/feedback`)
        .send({ csat: MOCK_CSAT, triggerSource: 'download' })

      // Assert
      expect(resp.status).toBe(400)
      expect(resp.body.message).toEqual('Validation failed')
    })

    it('should return 400 when rating is out of 0-1 range', async () => {
      // Act
      const resp = await request
        .post(`/admin/forms/feedback`)
        .send({ rating: -1 })

      // Assert
      expect(resp.status).toBe(400)
      expect(resp.body.message).toEqual('Validation failed')
    })

    it('should return 401 when user is not logged in', async () => {
      // Arrange
      await logoutSession(request)

      // Act
      const resp = await request
        .post(`/admin/forms/feedback`)
        .send({ csat: MOCK_CSAT })

      // Assert
      expect(resp.status).toEqual(401)
      expect(resp.body).toEqual({
        message: 'User is unauthorized.',
        messageKey: 'features.login.backendErrors.unauthorized',
      })
    })

    it('should return 500 when db error occurs', async () => {
      // Arrange
      // Mock db error during create
      jest
        .spyOn(AdminFeedbackModel, 'create')
        .mockRejectedValueOnce(new DatabaseError() as unknown as never)

      // Act
      const resp = await request
        .post(`/admin/forms/feedback`)
        .send({ csat: MOCK_CSAT })

      // Assert
      expect(resp.status).toEqual(500)
      expect(resp.body).toEqual({
        message: 'Sorry, something went wrong. Please refresh and try again.',
      })
    })
  })
  describe('PATCH /admin/forms/feedback/:feedbackId', () => {
    const MOCK_COMMENT = 'mock comment'
    const MOCK_CSAT = 3
    const MOCK_NEW_COMMENT = 'new comment'
    const MOCK_NEW_CSAT = 5

    let MOCK_ADMIN_FEEDBACK: IAdminFeedbackSchema

    beforeEach(async () => {
      MOCK_ADMIN_FEEDBACK = await AdminFeedbackModel.create({
        userId: defaultUser.id.toString(),
        csat: MOCK_CSAT,
        comment: MOCK_COMMENT,
      })
    })

    it('should return 200 when request is successful', async () => {
      // Act
      const resp = await request
        .patch(`/admin/forms/feedback/${MOCK_ADMIN_FEEDBACK.id.toString()}`)
        .send({ csat: MOCK_NEW_CSAT, comment: MOCK_NEW_COMMENT })

      const updatedFeedback = await AdminFeedbackModel.findById(
        MOCK_ADMIN_FEEDBACK.id.toString(),
      )

      // Assert
      expect(resp.status).toEqual(200)
      expect(resp.body.message).toEqual('Successfully updated admin feedback')
      expect(updatedFeedback?.comment).toEqual(MOCK_NEW_COMMENT)
      expect(updatedFeedback?.csat).toEqual(MOCK_NEW_CSAT)
      expect(updatedFeedback?.feedbackChanged).toEqual(true)
    })

    it('should return 400 when both rating and csat are provided', async () => {
      // A single row must never carry both scales.
      // Act
      const resp = await request
        .patch(`/admin/forms/feedback/${MOCK_ADMIN_FEEDBACK.id.toString()}`)
        .send({ rating: 1, csat: MOCK_NEW_CSAT })

      // Assert
      expect(resp.status).toEqual(400)
      expect(resp.body.message).toEqual('Validation failed')
    })

    it('should return 200 without changes if request is successful without a body', async () => {
      // Act
      const resp = await request.patch(
        `/admin/forms/feedback/${MOCK_ADMIN_FEEDBACK.id.toString()}`,
      )

      const updatedFeedback = pick(
        await AdminFeedbackModel.findById(MOCK_ADMIN_FEEDBACK.id.toString()),
        ['comment', 'rating', 'userId', '__id'],
      )

      // Assert
      expect(resp.status).toEqual(200)
      expect(resp.body.message).toEqual('Successfully updated admin feedback')
      expect(updatedFeedback).toEqual(
        pick(MOCK_ADMIN_FEEDBACK, ['comment', 'rating', 'userId', '__id']),
      )
    })

    it('should return 400 if validation fails because rating is out of range', async () => {
      // Act
      const resp = await request
        .patch(`/admin/forms/feedback/${MOCK_ADMIN_FEEDBACK.id.toString()}`)
        .send({ rating: -1 })

      // Assert
      expect(resp.status).toEqual(400)
      expect(resp.body.message).toEqual('Validation failed')
    })

    it('should return 401 when user is not logged in', async () => {
      // Arrange
      await logoutSession(request)

      // Act
      const resp = await request
        .patch(`/admin/forms/feedback/${MOCK_ADMIN_FEEDBACK.id.toString()}`)
        .send({ rating: 1, comment: 'new comment' })

      // Assert
      expect(resp.status).toEqual(401)
      expect(resp.body).toEqual({
        message: 'User is unauthorized.',
        messageKey: 'features.login.backendErrors.unauthorized',
      })
    })

    it('should return 404 when feedbackId cannot be found in database', async () => {
      // Act
      const resp = await request
        .patch(`/admin/forms/feedback/${new Types.ObjectId().toString()}`)
        .send({ csat: MOCK_NEW_CSAT, comment: MOCK_NEW_COMMENT })

      // Assert
      expect(resp.status).toEqual(404)
      expect(resp.body.message).toEqual('Admin feedback not found')
    })

    it('should return 404 when userId and feedbackId pair cannot be found in database', async () => {
      // create new admin feedback with different userId from defaultuser
      const newFeedback = await AdminFeedbackModel.create({
        userId: new Types.ObjectId().toHexString(),
        csat: MOCK_CSAT,
        comment: MOCK_COMMENT,
      })

      // Act
      const resp = await request
        .patch(`/admin/forms/feedback/${newFeedback.id.toString()}`)
        .send({ csat: MOCK_NEW_CSAT, comment: MOCK_NEW_COMMENT })

      // Assert
      expect(resp.status).toEqual(404)
      expect(resp.body.message).toEqual('Admin feedback not found')
    })

    it('should return 500 when db error occurs', async () => {
      // Arrange
      jest
        .spyOn(AdminFeedbackModel, 'findOneAndUpdate')
        .mockRejectedValueOnce(new DatabaseError() as unknown as never)

      // Act
      const resp = await request
        .patch(`/admin/forms/feedback/${MOCK_ADMIN_FEEDBACK.id.toString()}`)
        .send({ comment: MOCK_NEW_COMMENT })

      // Assert
      expect(resp.status).toEqual(500)
      expect(resp.body).toEqual({
        message: 'Sorry, something went wrong. Please refresh and try again.',
      })
    })
  })
})
