import {
  createAuthedSession,
  logoutSession,
} from '__tests__/integration/helpers/express-auth'
import { setupApp } from '__tests__/integration/helpers/express-setup'
import dbHandler from '__tests__/unit/backend/helpers/jest-db'
import { ObjectId } from 'bson'
import { AnalyticsEventType } from 'formsg-shared/types'
import mongoose, { Types } from 'mongoose'
import supertest, { Session } from 'supertest-session'

import getAnalyticsEventModel from 'src/app/models/analytics_event.server.model'
import { getEncryptedFormModel } from 'src/app/models/form.server.model'
import { IFormDocument, IUserSchema } from 'src/types'

import { AdminFormsRouter } from '../admin-forms.routes'

jest.mock('src/app/utils/limit-rate')
jest.mock('src/app/modules/spcp/spcp.oidc.client.ts')

const EncryptFormModel = getEncryptedFormModel(mongoose)
const AnalyticsEventModel = getAnalyticsEventModel(mongoose)

const app = setupApp('/admin/forms', AdminFormsRouter, {
  setupWithAuth: true,
})

const VERSION_TOGGLE = {
  type: AnalyticsEventType.ResultsVersionToggled,
  content: { from: 'v2', to: 'v1' },
}

describe('admin-forms.analytics-events.routes', () => {
  let request: Session
  let defaultUser: IUserSchema
  let form: IFormDocument

  beforeAll(async () => await dbHandler.connect())
  beforeEach(async () => {
    request = supertest(app)
    const { user } = await dbHandler.insertFormCollectionReqs()
    request = await createAuthedSession(user.email, request)
    defaultUser = user
    form = (await EncryptFormModel.create({
      title: 'analytics events form',
      admin: defaultUser._id,
      publicKey: 'does not matter',
    })) as IFormDocument
  })
  afterEach(async () => {
    await dbHandler.clearDatabase()
    jest.restoreAllMocks()
  })
  afterAll(async () => await dbHandler.closeDatabase())

  describe('POST /admin/forms/:formId/analytics-events', () => {
    const post = (formId: string, body: object) =>
      request.post(`/admin/forms/${formId}/analytics-events`).send(body)

    it.each([
      ['paired', undefined],
      ['csat', undefined],
      ['csat', 'first'],
      ['easeOfUse', 'later'],
    ])(
      'stores a %s feedback display with position %s',
      async (questionType, promptPosition) => {
        const content = {
          questionType,
          triggerSource: 'publish',
          displayedAt: '2026-12-01T00:00:00.000Z',
          ...(promptPosition ? { promptPosition } : {}),
        }
        const response = await post(form._id, {
          type: AnalyticsEventType.AdminFeedbackDisplayed,
          content,
        })
        expect(response.status).toBe(204)
        const [event] = await AnalyticsEventModel.find().lean()
        expect(event.content).toEqual(content)
      },
    )

    it('rejects a feedback display with an unknown trigger', async () => {
      const response = await post(form._id, {
        type: AnalyticsEventType.AdminFeedbackDisplayed,
        content: {
          questionType: 'csat',
          triggerSource: 'view',
          displayedAt: new Date().toISOString(),
        },
      })
      expect(response.status).toBe(400)
      expect(await AnalyticsEventModel.countDocuments()).toBe(0)
    })

    it('should return 204 and store a download event with its content', async () => {
      const content = {
        dashboardVersion: 'v2',
        formats: ['csv', 'pdf'],
        scope: 'bulk',
        savedViewId: new Types.ObjectId().toHexString(),
        isSavedViewModified: true,
        responsesCount: 42,
        dateRange: { startDate: '2026-01-01', endDate: '2026-01-31' },
        columnFilters: [{ columnId: 'a', type: 'values' }],
        downloadVersion: 'v1',
      }

      const response = await post(form._id, {
        type: AnalyticsEventType.ResultsDownload,
        content,
      })

      expect(response.status).toEqual(204)
      const events = await AnalyticsEventModel.find().lean()
      expect(events).toEqual([
        expect.objectContaining({
          type: AnalyticsEventType.ResultsDownload,
          form: form._id,
          admin: defaultUser._id,
          content,
          created: expect.any(Date),
        }),
      ])
    })

    it('should return 204 and store a download finished event', async () => {
      const content = {
        downloadVersion: 'v2',
        formats: ['attachments'],
        outcome: 'partial',
        durationMs: 1200,
        expectedCount: 3,
        successCount: 2,
        errorCount: 1,
        failedDownloadCount: 1,
        zipBytes: 4096,
      }

      const response = await post(form._id, {
        type: AnalyticsEventType.ResultsDownloadFinished,
        content,
      })

      expect(response.status).toEqual(204)
      const events = await AnalyticsEventModel.find().lean()
      expect(events).toEqual([
        expect.objectContaining({
          type: AnalyticsEventType.ResultsDownloadFinished,
          content,
        }),
      ])
    })

    it('should return 204 and store a version toggle event', async () => {
      const response = await post(form._id, VERSION_TOGGLE)

      expect(response.status).toEqual(204)
      const events = await AnalyticsEventModel.find().lean()
      expect(events).toEqual([
        expect.objectContaining({
          type: AnalyticsEventType.ResultsVersionToggled,
          content: { from: 'v2', to: 'v1' },
        }),
      ])
    })

    it('should add the saved view age when a saved view is applied', async () => {
      const twoDaysMs = 2 * 24 * 60 * 60 * 1000
      const savedViewId = ObjectId.createFromTime(
        Math.floor((Date.now() - twoDaysMs) / 1000),
      ).toHexString()

      const response = await post(form._id, {
        type: AnalyticsEventType.ResultsSavedViewApplied,
        content: { savedViewId },
      })

      expect(response.status).toEqual(204)
      const [event] = await AnalyticsEventModel.find().lean()
      expect(event.content.savedViewId).toEqual(savedViewId)
      expect(event.content.savedViewAgeMs).toBeGreaterThanOrEqual(
        twoDaysMs - 1000,
      )
    })

    it('should reject a client-supplied saved view age', async () => {
      const response = await post(form._id, {
        type: AnalyticsEventType.ResultsSavedViewApplied,
        content: {
          savedViewId: new Types.ObjectId().toHexString(),
          savedViewAgeMs: 999999999,
        },
      })

      expect(response.status).toEqual(400)
      expect(await AnalyticsEventModel.countDocuments()).toEqual(0)
    })

    it.each([
      [AnalyticsEventType.ResultsFilterApplied, { filter: 'date_range' }],
      [
        AnalyticsEventType.ResultsFilterApplied,
        { filter: 'column', columnId: 'submissionTime' },
      ],
      [
        AnalyticsEventType.ResultsSortApplied,
        { direction: 'asc', columnId: 'submissionTime' },
      ],
      [
        AnalyticsEventType.ResultsColumnToggled,
        { visible: false, columnId: 'submissionTime' },
      ],
    ])(
      'should return 204 and store a %s event with %j',
      async (type, content) => {
        const response = await post(form._id, { type, content })

        expect(response.status).toEqual(204)
        const events = await AnalyticsEventModel.find().lean()
        expect(events).toEqual([expect.objectContaining({ type, content })])
      },
    )

    it.each([
      [AnalyticsEventType.ResultsFilterApplied, { filter: 'column' }],
      [
        AnalyticsEventType.ResultsFilterApplied,
        { filter: 'date_range', columnId: 'submissionTime' },
      ],
      [
        AnalyticsEventType.ResultsSortApplied,
        { direction: 'dsc', columnId: 'submissionTime' },
      ],
      [AnalyticsEventType.ResultsColumnToggled, { visible: true }],
      [
        AnalyticsEventType.ResultsDownload,
        {
          dashboardVersion: 'v2',
          formats: ['csv'],
          scope: 'bulk',
          columnFilters: [{ columnId: 'a', type: 'text', text: 'S1234567D' }],
        },
      ],
      [
        AnalyticsEventType.ResultsDownload,
        {
          dashboardVersion: 'v2',
          formats: ['csv'],
          scope: 'bulk',
          dateRange: { startDate: '01/01/2026', endDate: '2026-01-31' },
        },
      ],
    ])('should return 400 for a %s event with %j', async (type, content) => {
      const response = await post(form._id, { type, content })

      expect(response.status).toEqual(400)
      expect(await AnalyticsEventModel.countDocuments()).toEqual(0)
    })

    it('should return 400 when content does not match the event type', async () => {
      const response = await post(form._id, {
        type: AnalyticsEventType.ResultsDownload,
        content: { from: 'v2', to: 'v1' },
      })

      expect(response.status).toEqual(400)
      expect(await AnalyticsEventModel.countDocuments()).toEqual(0)
    })

    it('should return 400 when content is missing', async () => {
      const response = await post(form._id, {
        type: AnalyticsEventType.ResultsVersionToggled,
      })

      expect(response.status).toEqual(400)
    })

    it('should return 400 for an unknown event type', async () => {
      const response = await post(form._id, {
        type: 'results.unknown',
        content: {},
      })

      expect(response.status).toEqual(400)
    })

    it('should return 401 when user is not logged in', async () => {
      await logoutSession(request)

      const response = await post(form._id, VERSION_TOGGLE)

      expect(response.status).toEqual(401)
    })

    it('should return 403 when user does not have read permissions for form', async () => {
      const anotherUser = (
        await dbHandler.insertFormCollectionReqs({
          userId: new Types.ObjectId(),
          mailName: 'some-user',
          shortName: 'someUser',
        })
      ).user
      const inaccessibleForm = await EncryptFormModel.create({
        title: 'Collab form',
        publicKey: 'some public key',
        admin: anotherUser._id,
        permissionList: [],
      })

      const response = await post(inaccessibleForm._id, VERSION_TOGGLE)

      expect(response.status).toEqual(403)
      expect(await AnalyticsEventModel.countDocuments()).toEqual(0)
    })

    it('should return 404 when form does not exist', async () => {
      const response = await post(
        new Types.ObjectId().toHexString(),
        VERSION_TOGGLE,
      )

      expect(response.status).toEqual(404)
    })
  })
})
