import dbHandler from '__tests__/unit/backend/helpers/jest-db'
import { ObjectId } from 'bson'
import { SubmissionType } from 'formsg-shared/types'
import mongoose from 'mongoose'

import { createLoggerWithLabel } from 'src/app/config/logger'
import getSubmissionModel from 'src/app/models/submission.server.model'

import { logPreviousFormatSubmitterIdMatch } from '../submission.service'

jest.mock('src/app/config/logger', () => {
  const logger = {
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
  }
  return { createLoggerWithLabel: () => logger }
})

const mockLogger = createLoggerWithLabel(module) as unknown as {
  warn: jest.Mock
  error: jest.Mock
}

const Submission = getSubmissionModel(mongoose)

const LEGACY_SUBMITTER_ID = 'legacy-hashed-submitter-id'
const LOG_META = { action: 'test' }

const insertStorageSubmission = (form: ObjectId, submitterId: string) =>
  Submission.create({
    form,
    submissionType: SubmissionType.Encrypt,
    encryptedContent: 'content',
    version: 1,
    submitterId,
  })

describe('submission.service.logPreviousFormatSubmitterIdMatch', () => {
  beforeAll(() => dbHandler.connect())
  afterEach(async () => {
    await dbHandler.clearDatabase()
    jest.clearAllMocks()
  })
  afterAll(() => dbHandler.closeDatabase())

  it('logs the form id and matched submission id', async () => {
    const formId = new ObjectId()
    const matched = await insertStorageSubmission(formId, LEGACY_SUBMITTER_ID)

    await logPreviousFormatSubmitterIdMatch({
      formId: String(formId),
      legacySubmitterId: LEGACY_SUBMITTER_ID,
      logMeta: LOG_META,
    })

    expect(mockLogger.warn).toHaveBeenCalledTimes(1)
    expect(mockLogger.warn.mock.calls[0][0].meta).toEqual({
      action: 'test',
      formId: String(formId),
      submissionId: String(matched._id),
    })
  })

  it('does not log when the submitter matched on the current hash', async () => {
    const formId = new ObjectId()
    await insertStorageSubmission(formId, 'hashed-submitter-id')

    await logPreviousFormatSubmitterIdMatch({
      formId: String(formId),
      legacySubmitterId: LEGACY_SUBMITTER_ID,
      logMeta: LOG_META,
    })

    expect(mockLogger.warn).not.toHaveBeenCalled()
  })

  it('does not log a previous-format response on another form', async () => {
    await insertStorageSubmission(new ObjectId(), LEGACY_SUBMITTER_ID)

    await logPreviousFormatSubmitterIdMatch({
      formId: String(new ObjectId()),
      legacySubmitterId: LEGACY_SUBMITTER_ID,
      logMeta: LOG_META,
    })

    expect(mockLogger.warn).not.toHaveBeenCalled()
  })

  it('does not query when no previous-format id is given', async () => {
    const findOneSpy = jest.spyOn(Submission, 'findOne')

    await logPreviousFormatSubmitterIdMatch({
      formId: String(new ObjectId()),
      logMeta: LOG_META,
    })

    expect(findOneSpy).not.toHaveBeenCalled()
    findOneSpy.mockRestore()
  })

  it('logs an error instead of throwing when the lookup fails', async () => {
    const findOneSpy = jest
      .spyOn(Submission, 'findOne')
      .mockImplementationOnce(() => {
        throw new Error('db down')
      })

    await expect(
      logPreviousFormatSubmitterIdMatch({
        formId: String(new ObjectId()),
        legacySubmitterId: LEGACY_SUBMITTER_ID,
        logMeta: LOG_META,
      }),
    ).resolves.toBeUndefined()
    expect(mockLogger.error).toHaveBeenCalledTimes(1)

    findOneSpy.mockRestore()
  })
})
