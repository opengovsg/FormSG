import dbHandler from '__tests__/unit/backend/helpers/jest-db'
import { ObjectId } from 'bson'
import {
  SubmissionType,
  WorkflowEventType,
  WorkflowStatus,
} from 'formsg-shared/types'
import mongoose from 'mongoose'

import { getMultirespondentSubmissionModel } from 'src/app/models/submission.server.model'

import * as WorkflowEventService from '../workflow-event.service'

const MultirespondentSubmission = getMultirespondentSubmissionModel(mongoose)

const actor = { _id: new ObjectId(), email: 'admin@example.com' }

const createSubmission = () =>
  MultirespondentSubmission.create({
    form: new ObjectId(),
    submissionType: SubmissionType.Multirespondent,
    submissionPublicKey: 'public key',
    encryptedSubmissionSecretKey: 'encrypted secret key',
    encryptedContent: 'encrypted content',
    version: 3,
    workflowStep: 0,
  })

describe('workflow-event.service', () => {
  beforeAll(() => dbHandler.connect())
  beforeEach(() =>
    dbHandler.clearCollection(MultirespondentSubmission.collection.name),
  )
  afterAll(() => dbHandler.closeDatabase())

  describe('recordWorkflowEvent', () => {
    it('appends an event to the submission', async () => {
      const submission = await createSubmission()

      const result = await WorkflowEventService.recordWorkflowEvent({
        submission,
        type: WorkflowEventType.ReminderSent,
        actor,
        stepNumber: 2,
        emails: ['approver@example.com'],
      })

      expect(result.isOk()).toBe(true)
      const saved = await MultirespondentSubmission.findById(submission._id)
      expect(saved?.workflowEvents).toEqual([
        expect.objectContaining({
          type: WorkflowEventType.ReminderSent,
          actorEmail: actor.email,
          stepNumber: 2,
          emails: ['approver@example.com'],
        }),
      ])
    })

    it('keeps the event when a respondent saves a copy loaded before it', async () => {
      const submission = await createSubmission()
      const respondentCopy = await MultirespondentSubmission.findById(
        submission._id,
      )

      await WorkflowEventService.recordWorkflowEvent({
        submission,
        type: WorkflowEventType.ReminderSent,
        actor,
        stepNumber: 2,
        emails: ['approver@example.com'],
      })
      respondentCopy!.submittedSteps = [
        { isApproval: false, submittedAt: new Date().toISOString() },
      ]
      await respondentCopy!.save()

      const saved = await MultirespondentSubmission.findById(submission._id)
      expect(saved?.submittedSteps).toHaveLength(1)
      expect(saved?.workflowEvents).toHaveLength(1)
    })
  })

  describe('toWorkflowEventDtos', () => {
    it('returns the events oldest first', () => {
      const event = {
        actorId: actor._id,
        actorEmail: actor.email,
        stepNumber: 2,
        emails: [],
      }

      const result = WorkflowEventService.toWorkflowEventDtos([
        {
          ...event,
          type: WorkflowEventType.Stopped,
          created: new Date('2026-10-09T00:00:00.000Z'),
        },
        {
          ...event,
          type: WorkflowEventType.ReminderSent,
          created: new Date('2026-10-08T00:00:00.000Z'),
        },
      ])

      expect(result.map(({ type }) => type)).toEqual([
        WorkflowEventType.ReminderSent,
        WorkflowEventType.Stopped,
      ])
    })

    it('sends step submitted events oldest first, without their snapshot links', () => {
      const result = WorkflowEventService.toWorkflowEventDtos([
        {
          type: WorkflowEventType.Stopped,
          actorId: actor._id,
          actorEmail: actor.email,
          stepNumber: 2,
          emails: [],
          created: new Date('2026-10-09T00:00:00.000Z'),
        },
        {
          type: WorkflowEventType.StepSubmitted,
          stepNumber: 1,
          outcome: WorkflowStatus.COMPLETED,
          emails: ['next@example.com'],
          created: new Date('2026-10-08T00:00:00.000Z'),
          snapshotKey: 'form/submission/0/token.json',
        },
      ])

      expect(result).toEqual([
        {
          type: WorkflowEventType.StepSubmitted,
          stepNumber: 1,
          outcome: WorkflowStatus.COMPLETED,
          emails: ['next@example.com'],
          created: '2026-10-08T00:00:00.000Z',
        },
        expect.objectContaining({ type: WorkflowEventType.Stopped }),
      ])
      expect(JSON.stringify(result)).not.toContain('snapshotKey')
    })
  })

  describe('sent back events', () => {
    const sentBack = {
      type: WorkflowEventType.SentBack,
      actorId: actor._id,
      actorEmail: actor.email,
      stepNumber: 2,
      fromStepNumber: 4,
      remarks: 'Please fix the dates',
      emails: ['lead@example.com'],
      created: new Date('2026-10-09T00:00:00.000Z'),
    }
    const reminder = (created: string) => ({
      type: WorkflowEventType.ReminderSent,
      actorId: actor._id,
      actorEmail: actor.email,
      stepNumber: 2,
      emails: ['lead@example.com'],
      created: new Date(created),
    })

    it('sends where the workflow came from and the remarks to admins', () => {
      expect(WorkflowEventService.toWorkflowEventDtos([sentBack])).toEqual([
        expect.objectContaining({
          type: WorkflowEventType.SentBack,
          stepNumber: 2,
          fromStepNumber: 4,
          remarks: 'Please fix the dates',
        }),
      ])
    })

    it('sends the remarks on other admin actions too', () => {
      expect(
        WorkflowEventService.toWorkflowEventDtos([
          {
            ...reminder('2026-10-10T00:00:00.000Z'),
            remarks: 'Chasing before Friday',
          },
        ]),
      ).toEqual([
        expect.objectContaining({
          type: WorkflowEventType.ReminderSent,
          remarks: 'Chasing before Friday',
        }),
      ])
    })

    it('counts only events after the latest send back', () => {
      const before = reminder('2026-10-08T00:00:00.000Z')
      const after = reminder('2026-10-10T00:00:00.000Z')

      expect(
        WorkflowEventService.getEventsSinceLastSendBack([
          before,
          sentBack,
          after,
        ]),
      ).toEqual([after])
      expect(WorkflowEventService.getEventsSinceLastSendBack([before])).toEqual(
        [before],
      )
    })
  })
})
