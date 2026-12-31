import dbHandler from '__tests__/unit/backend/helpers/jest-db'
import { readFileSync } from 'fs'
import mongoose from 'mongoose'
import { resolve } from 'path'

const pipeline = JSON.parse(
  readFileSync(
    resolve(
      __dirname,
      '../../../../../../../docs/admin-feedback-reporting/ease-by-task.json',
    ),
    'utf8',
  ),
)

describe('ease ratings by task', () => {
  beforeAll(() => dbHandler.connect())
  afterAll(() => dbHandler.closeDatabase())

  it('counts only ease answers and combines both download versions', async () => {
    const feedback = mongoose.connection.db.collection('adminFeedback')
    await feedback.insertMany([
      { triggerSource: 'publish', easeOfUse: 4, csat: 2 },
      { triggerSource: 'publish', csat: 5 },
      { triggerSource: 'field-edit', rating: 1 },
      { triggerSource: 'download-v1', easeOfUse: 2 },
      { triggerSource: 'download-v2', easeOfUse: 4 },
    ])

    expect(await feedback.aggregate(pipeline).toArray()).toEqual([
      { task: 'Accessing responses', ratings: 2, averageEase: 3 },
      { task: 'Publishing', ratings: 1, averageEase: 4 },
    ])
  })
})
