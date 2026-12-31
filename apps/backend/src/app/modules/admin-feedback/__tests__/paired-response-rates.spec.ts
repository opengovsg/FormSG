import dbHandler from '__tests__/unit/backend/helpers/jest-db'
import { ObjectId } from 'bson'
import { readFileSync } from 'fs'
import mongoose from 'mongoose'
import { resolve } from 'path'

describe('quarterly paired survey response rates', () => {
  beforeAll(async () => dbHandler.connect())
  afterAll(async () => dbHandler.closeDatabase())
  afterEach(async () => dbHandler.clearDatabase())

  it('counts linked answers once in the display quarter, including dismissals in the denominator', async () => {
    const db = mongoose.connection.db
    const form = new ObjectId()
    const admin = new ObjectId()
    const december = new Date('2026-12-31T15:59:59Z')
    const january = new Date('2026-12-31T16:00:01Z')
    const display = (displayId: string) => ({
      type: 'admin.feedback.paired.displayed',
      created: december,
      admin,
      form,
      content: { displayId, triggerSource: 'publish' },
    })
    await db
      .collection('analyticsEvents')
      .insertMany([
        display('both'),
        display('both'),
        display('ease-only'),
        display('dismissed'),
      ])
    const answer = {
      formId: form,
      userId: admin,
      triggerSource: 'publish',
      surveyVersion: 'paired',
      created: january,
    }
    await db.collection('adminFeedback').insertMany([
      { ...answer, displayId: 'both', csat: 4, easeOfUse: 5 },
      { ...answer, displayId: 'both', csat: 3 },
      { ...answer, displayId: 'ease-only', easeOfUse: 2 },
      { ...answer, displayId: 'dismissed', userId: new ObjectId(), csat: 5 },
      { ...answer, displayId: 'dismissed', formId: new ObjectId(), csat: 5 },
      {
        ...answer,
        displayId: 'dismissed',
        triggerSource: 'field-edit',
        csat: 5,
      },
      { ...answer, displayId: 'unmatched', csat: 1 },
      { ...answer, easeOfUse: 4 },
    ])
    const query = readFileSync(
      resolve(
        __dirname,
        '../../../../../../../docs/admin-feedback-reporting/quarterly-response-rates.json',
      ),
      'utf8',
    )
    const rows = await db
      .collection('analyticsEvents')
      .aggregate(JSON.parse(query))
      .toArray()
    expect(rows).toEqual([
      {
        quarter: new Date('2026-10-01T00:00:00+08:00'),
        task: 'Publishing',
        displays: 3,
        easeAnswers: 2,
        satisfactionAnswers: 1,
        easeResponseRate: 2 / 3,
        satisfactionResponseRate: 1 / 3,
      },
    ])
  })
})
