import {
  SubmissionSnapshotV1,
  SubmissionSnapshotV4,
} from './submission-snapshot.schema'

export const buildV4Snapshot = (input: {
  formId: string
  submissionId: string
  submissionIndex: number
  workflowStep: number
  encryptedContent: string
  encryptedSubmissionSecretKey: string
  formFields: NonNullable<SubmissionSnapshotV4['formFields']>
  verifiedContent?: string
  attachmentMetadata?: Record<string, string>
  createdAt: string
}): SubmissionSnapshotV4 => {
  const snapshot: SubmissionSnapshotV4 = {
    _v: 1,
    contentFormat: 'v4',
    formId: input.formId,
    submissionId: input.submissionId,
    submissionIndex: input.submissionIndex,
    workflowStep: input.workflowStep,
    encryptedContent: input.encryptedContent,
    encryptedSubmissionSecretKey: input.encryptedSubmissionSecretKey,
    createdAt: input.createdAt,
    // fieldType is read from the submission row on replay, not stored here.
    formFields: Object.fromEntries(
      Object.entries(input.formFields).map(
        ([fieldId, { question, subFields }]) => [
          fieldId,
          subFields === undefined ? { question } : { question, subFields },
        ],
      ),
    ),
  }

  if (input.verifiedContent !== undefined) {
    snapshot.verifiedContent = input.verifiedContent
  }
  if (input.attachmentMetadata !== undefined) {
    snapshot.attachmentMetadata = input.attachmentMetadata
  }

  return snapshot
}

export const buildV1Snapshot = (input: {
  formId: string
  submissionId: string
  submissionIndex: number
  workflowStep: number
  encryptedContent: string
  verifiedContent?: string
  attachmentMetadata?: Record<string, string>
  createdAt: string
}): SubmissionSnapshotV1 => {
  const snapshot: SubmissionSnapshotV1 = {
    _v: 1,
    contentFormat: 'v1',
    formId: input.formId,
    submissionId: input.submissionId,
    submissionIndex: input.submissionIndex,
    workflowStep: input.workflowStep,
    encryptedContent: input.encryptedContent,
    createdAt: input.createdAt,
  }

  if (input.verifiedContent !== undefined) {
    snapshot.verifiedContent = input.verifiedContent
  }
  if (input.attachmentMetadata !== undefined) {
    snapshot.attachmentMetadata = input.attachmentMetadata
  }

  return snapshot
}
