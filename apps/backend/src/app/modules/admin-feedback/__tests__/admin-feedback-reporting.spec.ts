import dbHandler from '__tests__/unit/backend/helpers/jest-db'
import { EJSON, ObjectId } from 'bson'
import {
  AdminFeedbackDisplayedContent,
  AnalyticsEventType,
} from 'formsg-shared/types'
import { readFileSync } from 'fs'
import mongoose from 'mongoose'
import { resolve } from 'path'

import { createAnalyticsEvent } from '../../analytics-event/analytics-event.service'
import {
  insertAdminFeedback,
  updateAdminFeedback,
} from '../admin-feedback.service'

const reports = resolve(
  __dirname,
  '../../../../../../../docs/admin-feedback-reporting',
)

async function runReport(name: string, collection = 'adminFeedback') {
  const query = readFileSync(resolve(reports, name + '.json'), 'utf8')
  return mongoose.connection.db
    .collection(collection)
    .aggregate(EJSON.parse(query))
    .toArray()
}

const creationTime = (timestamp: string) =>
  jest.spyOn(mongoose, 'now').mockReturnValue(new Date(timestamp))

const q4 = new Date('2026-10-01T00:00:00+08:00')
const q1 = new Date('2027-01-01T00:00:00+08:00')

describe('admin feedback reporting on local MongoDB', () => {
  beforeAll(async () => {
    await dbHandler.connect()
  })
  beforeEach(async () => {
    await dbHandler.clearDatabase()
  })
  afterEach(() => jest.restoreAllMocks())
  afterAll(async () => {
    await dbHandler.closeDatabase()
  })

  async function fixture() {
    const { form, user } = await dbHandler.insertEncryptForm()
    const formId = form._id.toString()
    const populated = await dbHandler.getFullFormById(formId)
    if (!populated) throw new Error('Missing fixture form')
    const firstAdmin = user._id.toString()
    const secondAdmin = new ObjectId().toHexString()
    async function display(
      adminId: string,
      content: AdminFeedbackDisplayedContent,
    ) {
      return (
        await createAnalyticsEvent({
          form: populated!,
          adminId,
          event: { type: AnalyticsEventType.AdminFeedbackDisplayed, content },
        })
      )._unsafeUnwrap()
    }
    return { formId, firstAdmin, secondAdmin, display }
  }

  it('separates CSAT, task ease, legacy comments and displays, including a later edit', async () => {
    const { formId, firstAdmin, secondAdmin, display } = await fixture()
    creationTime('2026-06-14T00:00:00+08:00')
    ;(
      await insertAdminFeedback({
        userId: firstAdmin,
        rating: 1,
        comment: 'Historical thumbs comment',
      })
    )._unsafeUnwrap()

    const october = '2026-10-10T09:00:00+08:00'
    creationTime(october)
    await display(firstAdmin, {
      questionType: 'csat',
      triggerSource: 'field-edit',
      displayedAt: october,
      promptPosition: 'first',
    })
    ;(
      await insertAdminFeedback({
        userId: firstAdmin,
        formId,
        csat: 5,
        triggerSource: 'field-edit',
      })
    )._unsafeUnwrap()
    await display(secondAdmin, {
      questionType: 'easeOfUse',
      triggerSource: 'publish',
      displayedAt: october,
      promptPosition: 'first',
    })
    const comment = 'Publishing was hard to find.'
    const answer = (
      await insertAdminFeedback({
        userId: secondAdmin,
        formId,
        easeOfUse: 2,
        triggerSource: 'publish',
      })
    )._unsafeUnwrap()
    const edit = {
      userId: secondAdmin,
      feedbackId: answer._id.toString(),
      comment,
    }
    ;(await updateAdminFeedback({ ...edit, easeOfUse: 2 }))._unsafeUnwrap()

    const november = '2026-11-10T09:00:00+08:00'
    creationTime(november)
    await display(secondAdmin, {
      questionType: 'easeOfUse',
      triggerSource: 'workflow',
      displayedAt: november,
      promptPosition: 'later',
    })

    expect(
      await mongoose.connection.db
        .collection('analyticsEvents')
        .countDocuments({ type: 'admin.feedback.displayed' }),
    ).toBe(3)
    expect(
      await mongoose.connection.db
        .collection('adminFeedback')
        .countDocuments({ created: { $gte: q4 } }),
    ).toBe(2)
    expect(await runReport('overall-csat')).toEqual([
      { overallCsat: 5, responses: 1 },
    ])
    expect(await runReport('quarterly-csat')).toEqual([
      { quarter: q4, overallCsat: 5, responses: 1 },
    ])
    const week = new Date('2026-10-04T00:00:00+08:00')
    expect(await runReport('weekly-csat')).toEqual([
      { week, avgCsat: 5, responses: 1 },
    ])
    expect(await runReport('csat-by-trigger')).toEqual([
      { touchpoint: 'field-edit', overallCsat: 5, responses: 1 },
      { touchpoint: 'All', overallCsat: 5, responses: 1 },
    ])
    expect(await runReport('weekly-csat-by-trigger')).toEqual([
      { week, touchpoint: 'field-edit', avgCsat: 5, responses: 1 },
    ])
    expect(
      (await runReport('satisfaction-comments')).map((r) => r.comment),
    ).toEqual(['Historical thumbs comment'])
    expect(await runReport('ease-comments')).toMatchObject([
      { quarter: q4, task: 'Publishing', easeOfUse: 2, comment },
    ])

    async function easeTasks() {
      return (await runReport('quarterly-by-task')).filter(
        (r) =>
          r.quarter.getTime() === q4.getTime() &&
          r.questionType === 'easeOfUse',
      )
    }
    const zero = {
      ratingsReceived: 0,
      average: null,
      status: 'No ratings this quarter',
    }
    expect(await easeTasks()).toMatchObject([
      { task: 'Accessing responses', promptsDisplayed: 0, ...zero },
      { task: 'Form building', promptsDisplayed: 0, ...zero },
      {
        task: 'Publishing',
        promptsDisplayed: 1,
        ratingsReceived: 1,
        average: 2,
        firstPrompts: 1,
        laterPrompts: 0,
      },
      {
        task: 'Workflow creation',
        promptsDisplayed: 1,
        firstPrompts: 0,
        laterPrompts: 1,
        ...zero,
      },
    ])
    expect(
      (await runReport('quarterly-by-task')).filter(
        (r) => r.questionType === 'csat' && r.promptsDisplayed > 0,
      ),
    ).toMatchObject([
      {
        quarter: q4,
        task: 'Form building',
        promptsDisplayed: 1,
        ratingsReceived: 1,
        average: 5,
      },
    ])
    expect(await runReport('first-prompt-split', 'analyticsEvents')).toEqual([
      {
        quarter: q4,
        firstPrompts: 2,
        satisfactionDisplays: 1,
        easeDisplays: 1,
        satisfactionShare: 0.5,
      },
    ])

    creationTime('2027-01-02T00:00:00+08:00')
    ;(await updateAdminFeedback({ ...edit, easeOfUse: 4 }))._unsafeUnwrap()
    expect(
      (await easeTasks()).find((r) => r.task === 'Publishing'),
    ).toMatchObject({ ratingsReceived: 1, average: 4 })
    expect(await runReport('ease-comments')).toMatchObject([
      { quarter: q4, task: 'Publishing', easeOfUse: 4, comment },
    ])
    expect(await runReport('overall-csat')).toEqual([
      { overallCsat: 5, responses: 1 },
    ])
  })

  it('keeps rollout CSAT at 5 from one answer when workflow ease is 2', async () => {
    const { formId, firstAdmin, secondAdmin } = await fixture()
    creationTime('2026-10-08T12:00:00+08:00')
    const satisfaction = await insertAdminFeedback({
      userId: firstAdmin,
      formId,
      triggerSource: 'publish',
      csat: 5,
    })
    const ease = await insertAdminFeedback({
      userId: secondAdmin,
      formId,
      triggerSource: 'workflow',
      easeOfUse: 2,
    })
    expect(satisfaction.isOk()).toBe(true)
    expect(ease.isOk()).toBe(true)
    expect(await runReport('overall-csat')).toEqual([
      { overallCsat: 5, responses: 1 },
    ])
    const rows = await runReport('quarterly-by-task')
    expect(rows.filter((row) => row.ratingsReceived > 0)).toMatchObject([
      {
        questionType: 'csat',
        task: 'Publishing',
        ratingsReceived: 1,
        average: 5,
        promptsDisplayed: 0,
      },
      {
        questionType: 'easeOfUse',
        task: 'Workflow creation',
        ratingsReceived: 1,
        average: 2,
        promptsDisplayed: 0,
      },
    ])
  })

  it('combines both download sources and separates event time, first save and the first-prompt denominator', async () => {
    const { formId, firstAdmin, secondAdmin, display } = await fixture()
    const shown = '2026-12-31T23:59:59+08:00'
    const saved = '2027-01-01T00:00:01+08:00'
    creationTime(saved)
    for (const [admin, source] of [
      [firstAdmin, 'download-v1'],
      [secondAdmin, 'download-v2'],
    ] as const) {
      await display(admin, {
        questionType: 'easeOfUse',
        triggerSource: source,
        displayedAt: shown,
        promptPosition: 'first',
      })
      ;(
        await insertAdminFeedback({
          userId: admin,
          formId,
          triggerSource: source,
          easeOfUse: 3,
        })
      )._unsafeUnwrap()
    }
    await display(firstAdmin, {
      questionType: 'csat',
      triggerSource: 'workflow',
      displayedAt: '2026-10-05T12:00:00+08:00',
    })
    const rows = (await runReport('quarterly-by-task')).filter(
      (r) =>
        r.task === 'Accessing responses' &&
        r.questionType === 'easeOfUse' &&
        (r.ratingsReceived || r.promptsDisplayed),
    )
    expect(rows).toMatchObject([
      { quarter: q4, promptsDisplayed: 2, ratingsReceived: 0, firstPrompts: 2 },
      { quarter: q1, promptsDisplayed: 0, ratingsReceived: 2, average: 3 },
    ])
    expect(await runReport('first-prompt-split', 'analyticsEvents')).toEqual([
      {
        quarter: q4,
        firstPrompts: 2,
        satisfactionDisplays: 0,
        easeDisplays: 2,
        satisfactionShare: 0,
      },
    ])
    expect(
      (await runReport('quarterly-by-task')).find(
        (r) => r.promptsDisplayed && r.questionType === 'csat',
      ),
    ).toMatchObject({
      quarter: q4,
      task: 'Workflow creation',
      promptsDisplayed: 1,
      firstPrompts: 0,
      laterPrompts: 0,
    })
  })
})
