import replSetDbHandler from '__tests__/unit/backend/helpers/jest-replset-db'
import { ObjectId } from 'bson'
import { SubmissionType } from 'formsg-shared/types'
import mongoose from 'mongoose'

import {
  getEmailSubmissionModel,
  getEncryptSubmissionModel,
} from 'src/app/models/submission.server.model'

const EncryptSubmission = getEncryptSubmissionModel(mongoose)
const EmailSubmission = getEmailSubmissionModel(mongoose)

const SUBMITTER_ID = 'hashed-submitter-id'
const LEGACY_SUBMITTER_ID = 'legacy-hashed-submitter-id'

const MODELS = [
  {
    name: 'EncryptSubmission',
    model: EncryptSubmission,
    buildContent: (form: ObjectId) => ({
      form,
      submissionType: SubmissionType.Encrypt,
      encryptedContent: 'content',
      version: 1,
      submitterId: SUBMITTER_ID,
    }),
  },
  {
    name: 'EmailSubmission',
    model: EmailSubmission,
    buildContent: (form: ObjectId) => ({
      form,
      submissionType: SubmissionType.Email,
      recipientEmails: ['admin@example.com'],
      responseHash: 'hash',
      responseSalt: 'salt',
      submitterId: SUBMITTER_ID,
    }),
  },
] as const

describe.each(MODELS)(
  '$name.saveIfSubmitterIdIsUnique',
  ({ model, buildContent }) => {
    const save = (
      formId: ObjectId,
      submitterId: string = SUBMITTER_ID,
      legacySubmitterId?: string,
    ) =>
      (
        model.saveIfSubmitterIdIsUnique as (
          formId: string,
          submitterId: string,
          content: unknown,
          legacySubmitterId?: string,
        ) => Promise<unknown>
      )(
        String(formId),
        submitterId,
        { ...buildContent(formId), submitterId },
        legacySubmitterId,
      )

    beforeAll(() =>
      replSetDbHandler.connect([EncryptSubmission, EmailSubmission]),
    )
    afterEach(() => replSetDbHandler.clearDatabase())
    afterAll(() => replSetDbHandler.closeDatabase())

    it('saves the first submission for a submitter', async () => {
      const formId = new ObjectId()

      await expect(save(formId)).resolves.not.toBeNull()
      await expect(model.countDocuments({ form: formId })).resolves.toBe(1)
    })

    it('refuses a second submission from the same submitter', async () => {
      const formId = new ObjectId()
      await save(formId)

      await expect(save(formId)).resolves.toBeNull()
      await expect(model.countDocuments({ form: formId })).resolves.toBe(1)
    })

    it('saves a submission from the same submitter on another form', async () => {
      const formId = new ObjectId()
      await save(new ObjectId())

      await expect(save(formId)).resolves.not.toBeNull()
      await expect(model.countDocuments({ form: formId })).resolves.toBe(1)
    })

    it('refuses a submission when the submitter responded under the legacy hash', async () => {
      const formId = new ObjectId()
      await save(formId, LEGACY_SUBMITTER_ID)

      await expect(
        save(formId, SUBMITTER_ID, LEGACY_SUBMITTER_ID),
      ).resolves.toBeNull()
      await expect(model.countDocuments({ form: formId })).resolves.toBe(1)
    })

    it('saves a submission when the submitter responded under the legacy hash on another form', async () => {
      const formId = new ObjectId()
      await save(new ObjectId(), LEGACY_SUBMITTER_ID)

      await expect(
        save(formId, SUBMITTER_ID, LEGACY_SUBMITTER_ID),
      ).resolves.not.toBeNull()
      await expect(model.countDocuments({ form: formId })).resolves.toBe(1)
    })
  },
)
