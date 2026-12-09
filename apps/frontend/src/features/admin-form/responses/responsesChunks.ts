import type { FormField } from '@opengovsg/formsg-sdk/dist/types'

import { SubmissionMetadata } from 'formsg-shared/types/submission'

export interface ResponsesChunk {
  count: number
  metadata: SubmissionMetadata[]
  responses: Map<string, FormField[]>
  nextCursor?: string
}

export const flattenResponsesChunks = (
  chunks: ResponsesChunk[] = [],
): {
  metadata: SubmissionMetadata[]
  responses: Map<string, FormField[]>
} => {
  const seen = new Set<string>()
  const metadata: SubmissionMetadata[] = []
  const responses = new Map<string, FormField[]>()
  for (const chunk of chunks) {
    for (const row of chunk.metadata) {
      if (seen.has(row.refNo)) continue
      seen.add(row.refNo)
      metadata.push(row)
    }
    for (const [submissionId, answers] of chunk.responses) {
      if (!responses.has(submissionId)) responses.set(submissionId, answers)
    }
  }
  return { metadata, responses }
}
