import { SubmittedStep, WorkflowStatus } from 'formsg-shared/types'
import { omit } from 'lodash'

import { projectSubmittedStepForWebhook } from 'src/app/modules/submission/submitted-step-visibility'
import { WorkflowWebhookEventObject } from 'src/app/modules/webhook/webhook.types'
import { WebhookData } from 'src/types/submission'

import { SnapshotDataIntegrityError } from '../submission-snapshot.errors'
import { WebhookPayloadPolicy } from '../webhook-payload-policy'
import { reconstructMrfWebhookData } from '../webhook-reconstruction'

/**
 * The real step-subdocument shape with EVERY field populated, including the
 * internal ones.
 *
 * RATIONALE: Allows internal field leak to be detected by tests.
 */
const makeStoredStep = (index: number): SubmittedStep => ({
  isApproval: true,
  submittedAt: `2026-07-2${index}T00:00:00.000Z`,
  status: WorkflowStatus.APPROVED,
  nextStepRecipientEmails: [`step-${index}@example.com`],
  submitterId: `SUBMITTER_ID_HASH_${index}`,
  snapshotTokens: { v4: `SNAPSHOT_TOKEN_LEAF_${index}` },
})

const makeLiveData = (overrides: Partial<WebhookData> = {}): WebhookData => ({
  formId: 'form-1',
  submissionId: 'sub-1',
  encryptedContent: 'LIVE_ROW_ENCRYPTED_CONTENT',
  verifiedContent: 'LIVE_ROW_VERIFIED_CONTENT',
  version: 1,
  created: new Date('2026-07-22T00:00:00.000Z'),
  attachmentDownloadUrls: { 'field-9': 'https://example.com/attachment' },
  workflowContent: {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    workflow: [{ _id: 'step-def' }] as any,
    workflowStep: 2,
    submittedSteps: [0, 1, 2].map((index) =>
      projectSubmittedStepForWebhook(makeStoredStep(index)),
    ),
  },
  encryptedSubmissionSecretKey: 'LIVE_ROW_KEY',
  ...overrides,
})

const makeV4Snapshot = () =>
  ({
    _v: 1 as const,
    contentFormat: 'v4' as const,
    formId: 'form-1',
    submissionId: 'sub-1',
    submissionIndex: 1,
    workflowStep: 1,
    encryptedContent: 'FROZEN_ENCRYPTED_CONTENT',
    encryptedSubmissionSecretKey: 'FROZEN_KEY',
    verifiedContent: 'FROZEN_VERIFIED_CONTENT',
    attachmentMetadata: { 'field-1': 'form-1/FROZEN_ATTACHMENT_OBJECT_KEY' },
    createdAt: '2026-07-22T00:00:00.000Z',
  }) as const

const PLUMBER_LATEST: WebhookPayloadPolicy = {
  contentFormat: 'v4',
  includeEncryptedSubmissionSecretKey: true,
}

describe('reconstructMrfWebhookData', () => {
  describe('without submissionIndex (legacy / no-snapshot path)', () => {
    it('returns liveData unchanged and does not mutate it', () => {
      const liveData = makeLiveData()
      const frozen = JSON.parse(JSON.stringify(liveData))

      const output = reconstructMrfWebhookData({
        liveData,
        snapshot: undefined,
        submissionIndex: undefined,
        policy: PLUMBER_LATEST,
      })._unsafeUnwrap()

      expect(output).toEqual(liveData)
      // liveData itself was not mutated.
      expect(JSON.parse(JSON.stringify(liveData))).toEqual(frozen)
    })

    it('refuses to emit the V4 live row when the resolved format is not v4', () => {
      const result = reconstructMrfWebhookData({
        liveData: makeLiveData(),
        snapshot: undefined,
        submissionIndex: undefined,
        policy: {
          contentFormat: 'v1',
          includeEncryptedSubmissionSecretKey: false,
        },
      })

      expect(result._unsafeUnwrapErr()).toBeInstanceOf(
        SnapshotDataIntegrityError,
      )
    })
  })

  describe('with submissionIndex (snapshot path)', () => {
    it('derives version from the FROZEN snapshot content shape (v4 => 4), overriding liveData.version', () => {
      const output = reconstructMrfWebhookData({
        liveData: makeLiveData({ version: 1 }),
        snapshot: makeV4Snapshot(),
        submissionIndex: 1,
        policy: PLUMBER_LATEST,
      })._unsafeUnwrap()

      expect(output.version).toBe(4)
    })

    it('sources encryptedSubmissionSecretKey from the FROZEN snapshot, not the live row', () => {
      const output = reconstructMrfWebhookData({
        liveData: makeLiveData({
          encryptedSubmissionSecretKey: 'LIVE_ROW_KEY',
        }),
        snapshot: makeV4Snapshot(),
        submissionIndex: 1,
        policy: {
          ...PLUMBER_LATEST,
          includeEncryptedSubmissionSecretKey: true,
        },
      })._unsafeUnwrap()

      expect(output.encryptedSubmissionSecretKey).toBe('FROZEN_KEY')
    })

    it('omits encryptedSubmissionSecretKey entirely when the policy excludes it', () => {
      const output = reconstructMrfWebhookData({
        liveData: makeLiveData(),
        snapshot: makeV4Snapshot(),
        submissionIndex: 1,
        policy: {
          ...PLUMBER_LATEST,
          includeEncryptedSubmissionSecretKey: false,
        },
      })._unsafeUnwrap()

      expect('encryptedSubmissionSecretKey' in output).toBe(false)
    })

    it('refuses to build a payload when the policy and the snapshot disagree', () => {
      const result = reconstructMrfWebhookData({
        liveData: makeLiveData(),
        snapshot: makeV4Snapshot(),
        submissionIndex: 1,
        policy: {
          contentFormat: 'v1',
          includeEncryptedSubmissionSecretKey: false,
        },
      })

      expect(result._unsafeUnwrapErr()).toBeInstanceOf(
        SnapshotDataIntegrityError,
      )
    })

    it('builds the payload when the policy and the snapshot agree', () => {
      const result = reconstructMrfWebhookData({
        liveData: makeLiveData(),
        snapshot: makeV4Snapshot(),
        submissionIndex: 1,
        policy: PLUMBER_LATEST,
      })

      expect(result.isOk()).toBe(true)
    })

    it('freezes encryptedContent and verifiedContent from the snapshot', () => {
      const output = reconstructMrfWebhookData({
        liveData: makeLiveData(),
        snapshot: makeV4Snapshot(),
        submissionIndex: 1,
        policy: PLUMBER_LATEST,
      })._unsafeUnwrap()

      expect(output.encryptedContent).toBe('FROZEN_ENCRYPTED_CONTENT')
      expect(output.verifiedContent).toBe('FROZEN_VERIFIED_CONTENT')
    })

    it('sources attachmentDownloadUrls from the FROZEN snapshot, not the live row', () => {
      const output = reconstructMrfWebhookData({
        liveData: makeLiveData({
          attachmentDownloadUrls: {
            'field-9': 'form-1/LIVE_ROW_ATTACHMENT_OBJECT_KEY',
          },
        }),
        snapshot: makeV4Snapshot(),
        submissionIndex: 1,
        policy: PLUMBER_LATEST,
      })._unsafeUnwrap()

      expect(output.attachmentDownloadUrls).toEqual({
        'field-1': 'form-1/FROZEN_ATTACHMENT_OBJECT_KEY',
      })
    })

    it('emits no attachment urls when the snapshot froze none, even if the live row has some', () => {
      const snapshotWithoutAttachments = omit(
        makeV4Snapshot(),
        'attachmentMetadata',
      )

      const output = reconstructMrfWebhookData({
        liveData: makeLiveData({
          attachmentDownloadUrls: {
            'field-9': 'form-1/LIVE_ROW_ATTACHMENT_OBJECT_KEY',
          },
        }),
        snapshot: snapshotWithoutAttachments,
        submissionIndex: 1,
        policy: PLUMBER_LATEST,
      })._unsafeUnwrap()

      expect(output.attachmentDownloadUrls).toEqual({})
    })

    it('reconstructs submittedSteps as the prefix up to and including this step', () => {
      const output = reconstructMrfWebhookData({
        liveData: makeLiveData(), // 3 submittedSteps
        snapshot: makeV4Snapshot(),
        submissionIndex: 1,
        policy: PLUMBER_LATEST,
      })._unsafeUnwrap()

      const workflowContent =
        output.workflowContent as WorkflowWebhookEventObject
      expect(workflowContent.submittedSteps).toHaveLength(2)
      // workflow definition preserved from the live row.
      expect(workflowContent.workflow).toEqual([{ _id: 'step-def' }])
      // workflowStep taken from the snapshot.
      expect(workflowContent.workflowStep).toBe(1)
    })
  })

  describe('byte-identity (initial send vs retry)', () => {
    it('produces deep-equal output across repeated calls and a store round-trip', () => {
      const liveData = makeLiveData()
      const snapshot = makeV4Snapshot()

      const first = reconstructMrfWebhookData({
        liveData,
        snapshot,
        submissionIndex: 1,
        policy: PLUMBER_LATEST,
      })._unsafeUnwrap()

      // Simulate a store write/read round-trip of the snapshot (JSON bytes).
      const roundTrippedSnapshot = JSON.parse(JSON.stringify(snapshot))
      const second = reconstructMrfWebhookData({
        liveData,
        snapshot: roundTrippedSnapshot,
        submissionIndex: 1,
        policy: PLUMBER_LATEST,
      })._unsafeUnwrap()

      expect(second).toEqual(first)
    })
  })

  describe('internal step fields', () => {
    it.each([
      'stepTokenHash',
      'encryptedStepToken',
      'submitterId',
      'SUBMITTER_ID_HASH_',
      'snapshotTokens',
      'SNAPSHOT_TOKEN_LEAF_0',
      'SNAPSHOT_TOKEN_LEAF_1',
      'SNAPSHOT_TOKEN_LEAF_2',
    ])('never emits %s on the snapshot path or the live path', (forbidden) => {
      const snapshotPath = JSON.stringify(
        reconstructMrfWebhookData({
          liveData: makeLiveData(),
          snapshot: makeV4Snapshot(),
          submissionIndex: 1,
          policy: PLUMBER_LATEST,
        })._unsafeUnwrap(),
      )
      const livePath = JSON.stringify(
        reconstructMrfWebhookData({
          liveData: makeLiveData(),
          snapshot: undefined,
          submissionIndex: undefined,
          policy: PLUMBER_LATEST,
        })._unsafeUnwrap(),
      )

      expect(snapshotPath).not.toContain(forbidden)
      expect(livePath).not.toContain(forbidden)
    })
  })
})
